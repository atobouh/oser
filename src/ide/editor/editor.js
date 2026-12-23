import CM from "codemirror";
import "codemirror/mode/clike/clike.js";
import "codemirror/addon/edit/matchbrackets.js";
import "codemirror/addon/edit/closebrackets.js";
import "codemirror/addon/selection/active-line.js";
import "codemirror/addon/comment/comment.js";
import "codemirror/addon/dialog/dialog.js";
import "codemirror/addon/search/searchcursor.js";
import "codemirror/addon/search/search.js";
import "codemirror/addon/hint/show-hint.js";
import "codemirror/addon/fold/foldcode.js";
import "codemirror/addon/fold/brace-fold.js";
import "codemirror/addon/fold/foldgutter.js";
import "codemirror/addon/mode/simple.js";
import "codemirror/mode/rust/rust.js";
import "codemirror/keymap/vim.js";
import { rustCompiler } from "../../../lab/rust/client.js";
import { rustLanguage } from "../../../lab/rust/language.js";
import { starters } from "../../../lab/workspaces.js";
import {
  samples,
  examples,
  exampleGroups,
  safetySections,
} from "./examples.js";
import { attachManual } from "./manual.js";

export async function startEditor({
  editorPrefs,
  workspaces,
  lessonApp,
  render,
}) {
  const bridgeURL = "/playground.js";
  const $ = (id) => document.getElementById(id);
  function input(id) {
    const element = $(id);
    if (!(element instanceof HTMLTextAreaElement))
      throw new Error("Missing editor input " + id);
    return element;
  }
  const {
    Playground,
    C_STANDARDS,
    DEFAULT_C_STANDARD,
    CPP_STANDARDS,
    DEFAULT_CPP_STANDARD,
    DEFAULT_INLAY_HINTS,
  } = await import(/* @vite-ignore */ bridgeURL);
  const playground = new Playground({
    wasmURL: new URL("/playground.wasm", location.href),
    sessionKey: undefined,
  });
  const interactive = playground.supportsThreads();
  const stdin = input("stdin");
  const build = {
    tab: $("buildTab"),
    log: $("build"),
    badge: $("buildStatus"),
  };
  const output = { tab: $("outputTab"), log: $("output"), badge: $("status") };
  let activeConsole = build;
  const programArgs = input("programArgs");
  function standardMenu(id, choices, initial) {
    const menu = $(id);
    for (const value of choices)
      menu.add(
        new Option(value === "c2y" ? "C2y" : value.toUpperCase(), value),
      );
    menu.value = initial;
    return menu;
  }
  const standards = {
    c: standardMenu("cStandard", C_STANDARDS, DEFAULT_C_STANDARD),
    cpp: standardMenu("cppStandard", CPP_STANDARDS, DEFAULT_CPP_STANDARD),
  };
  const runButton = $("run");
  let compilerTask,
    loadFailed = false;
  function preloadCompiler() {
    if (compilerTask) return compilerTask;
    const retry = loadFailed;
    loadFailed = false;
    runButton.disabled = $("check").disabled = true;
    const progress = $("loadProgress"),
      label = $("loadLabel");
    progress.removeAttribute("value");
    label.textContent = "Loading…";
    status(build, "Loading compiler…", "busy");
    const task = playground
      .preload({
        onEvent({ loaded, total }) {
          if (task !== compilerTask) return;
          if (total) {
            const percent = Math.min(100, Math.floor((100 * loaded) / total));
            if (progress.position >= 0 && progress.value === percent) return;
            progress.value = percent;
            label.textContent = percent + "%";
            if (percent === 100) status(build, "Preparing compiler…", "busy");
          } else {
            const text = (loaded / 1048576).toFixed(1) + " MiB";
            if (label.textContent !== text) label.textContent = text;
          }
        },
      })
      .then(
        () => {
          if (task !== compilerTask) return false;
          status(build, "Ready");
          if (retry) scheduleInlays(true);
          return true;
        },
        (error) => {
          if (task !== compilerTask) return false;
          loadFailed = true;
          status(build, "Load failed", "bad");
          selectConsole(build);
          notify("Compiler download failed. " + error.message);
          return false;
        },
      )
      .finally(() => {
        if (task !== compilerTask) return;
        compilerTask = null;
        runButton.disabled = false;
        $("runLabel").textContent = loadFailed ? "Retry" : "Run";
        runButton.title = loadFailed
          ? "Retry compiler download"
          : shortcutTitle("Compile and run", "run");
        $("check").disabled = loadFailed;
      });
    compilerTask = task;
    return task;
  }
  preloadCompiler();

  // Rust uses the same file API without selecting an unsupported CORE
  // language. This in-memory tree never starts a compiler or a worker.
  const rustFiles = new Playground();
  const rust = rustCompiler(rustFiles);
  let fileStore;
  const compiler = () => (language === "rs" ? rust : playground);
  const tests = { tab: $("testsTab"), log: $("tests") };
  tests.tab.onclick = () => {
    if (activeConsole !== tests) bridge.showTests();
  };
  $("exampleToggle").onclick = () => {
    const open = $("sidebar").classList.toggle("showExamples");
    $("exampleToggle").setAttribute("aria-expanded", String(open));
  };

  const mains = new Map();
  let language,
    example = null,
    busy = false,
    waitingForInput = false;
  let sourceDoc,
    filePath = "",
    previewPath = "",
    binary = false,
    library = null;
  const workspace = $("workspace");
  if (!workspace) throw new Error("Missing editor workspace");
  const mobile = matchMedia("(max-width:880px)");
  const stackedIO = matchMedia("(max-width:640px)");

  function words(list) {
    return Object.fromEntries(list.split(/\s+/).map((w) => [w, true]));
  }
  const zigKeywords =
    "addrspace align allowzero and anyframe anytype asm async await break callconv catch comptime const continue defer else enum errdefer error export extern fn for if inline linksection noalias noinline nosuspend opaque or orelse packed pub resume return struct suspend switch test threadlocal try union unreachable usingnamespace var volatile while";
  const zigTypes =
    "anyerror anyopaque bool comptime_float comptime_int f16 f32 f64 f80 f128 i8 i16 i32 i64 i128 isize noreturn type u8 u16 u32 u64 u128 usize void";
  const zigMode = {
    name: "clike",
    keywords: words(zigKeywords),
    types: words(zigTypes),
    atoms: words("true false null undefined"),
    defKeywords: words("fn"),
    indentStatements: false,
    number:
      /^(?:0x[\da-f_]+|0b[01_]+|0o[0-7_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:e[-+]?\d+)?)/i,
    hooks: {
      "@": (stream) => {
        stream.eatWhile(/\w/);
        return "builtin";
      },
      "\\": (stream) => {
        if (!stream.eat("\\")) return false;
        stream.skipToEnd();
        return "string";
      },
      token(stream, state, style) {
        if (style !== "variable") return;
        if (/^[iu]\d+$/.test(stream.current())) return "type";
        if (stream.match(/^\s*\(/, false)) return "function";
        if (stream.current() === "std") return "variable-2";
      },
    },
  };
  // Keep depth in the tokenizer's per-document state. Brackets inside strings,
  // comments and preprocessor directives are already accounted for by clike.
  CM.defineMode("source", (config, spec) => {
    const mode = CM.getMode(config, spec.base);
    const tokenize = mode.token;
    mode.token = (stream, state) => {
      const style = tokenize(stream, state);
      if (style) return style;
      const text = stream.current();
      if (text.length !== 1) return style;
      if ("([{".includes(text)) {
        state.depth = (state.depth || 0) + 1;
        return "nest" + ((state.depth - 1) % 3);
      }
      if (")]}".includes(text)) {
        state.depth = Math.max(0, (state.depth || 0) - 1);
        return "nest" + (state.depth % 3);
      }
      return style;
    };
    return mode;
  });
  const sourceMode = (base) => ({ name: "source", base });
  const modes = {
    zig: sourceMode(zigMode),
    c: sourceMode("text/x-csrc"),
    cpp: sourceMode("text/x-c++src"),
  };
  modes.h = modes.c;
  modes.hpp = modes.cpp;
  const cWords =
    "printf fprintf sprintf snprintf puts putchar getchar scanf fscanf sscanf fgets getline fflush stdin stdout stderr FILE EOF fopen fread fwrite fclose fseek ftell rewind fputs perror remove rename size_t int32_t uint32_t int64_t uint64_t malloc calloc realloc free exit abort atoi strtol strlen strcpy strncpy strcmp strstr memcpy memset memcmp assert abs sqrt pow sin cos time rand srand pthread_create pthread_join pthread_mutex_t pthread_mutex_lock pthread_mutex_unlock pthread_t atomic_int atomic_load atomic_store atomic_fetch_add true false nullptr constexpr bool typeof";
  modes.rs = "text/x-rust";
  const cppWords =
    "cout cin cerr endl string string_view vector array map unordered_map set pair tuple optional variant unique_ptr shared_ptr make_unique make_shared move swap forward sort find min max size begin end thread jthread mutex lock_guard atomic filesystem ifstream ofstream getline format runtime_error exception chrono";
  const builtins = {
    zig: (
      zigKeywords +
      " " +
      zigTypes +
      " true false null undefined std @import @as @intCast @floatCast @bitCast @ptrCast @panic @sizeOf @TypeOf @This @memcpy @memset @divTrunc @mod @splat @min @max @truncate @intFromFloat"
    ).split(" "),
    c: cWords.split(" "),
    cpp: ("std " + cppWords + " " + cWords).split(" "),
  };
  for (const lang of ["c", "cpp"]) {
    const mode = CM.resolveMode(modes[lang].base);
    builtins[lang].push(
      ...Object.keys(mode.keywords),
      ...Object.keys(mode.types || {}),
    );
  }
  const members = {
    "std.":
      "debug mem fmt math heap io Io process Thread atomic ArrayList testing ascii time fs sort",
    "std.debug.": "print assert panic",
    "std.mem.": "eql splitScalar tokenizeScalar indexOf Allocator zeroes",
    "std.math.": "maxInt minInt sqrt pow pi inf nan",
    "std.Thread.": "spawn Mutex Condition",
    "std::": cppWords,
  };
  function localHints(cm) {
    const to = cm.getCursor(),
      line = cm.getLine(to.line).slice(0, to.ch);
    const prefix = line.match(/@?\w*$/)[0],
      from = CM.Pos(to.line, to.ch - prefix.length);
    const access = line
      .slice(0, from.ch)
      .match(/std(?:::\s*|(?:\.\w+)*\.)$/)?.[0];
    const local = new Set();
    for (
      let i = Math.max(0, to.line - 120);
      i <= Math.min(cm.lastLine(), to.line + 60);
      ++i
    ) {
      for (const word of cm.getLine(i).match(/[a-zA-Z_]\w*/g) || [])
        local.add(word);
    }
    const lang = filePath ? filePath.split(".").pop().toLowerCase() : language;
    const list = [
      ...new Set(
        members[access]
          ? members[access].split(" ")
          : [
              ...local,
              ...(Object.hasOwn(builtins, lang)
                ? builtins[lang]
                : lang === "h"
                  ? builtins.c
                  : lang === "hpp"
                    ? builtins.cpp
                    : []),
            ],
      ),
    ];
    return {
      from,
      to,
      list: list.filter((w) => w.startsWith(prefix) && w !== prefix),
    };
  }
  // CodeMirror indexes its list items directly for keyboard navigation and
  // picking. Keep all labels, and build the richer rows near the viewport.
  function showHintDetails(menu, list) {
    const height = menu.firstElementChild.offsetHeight || 27;
    const draw = () => {
      const first = Math.floor(menu.scrollTop / height);
      const end = Math.min(
        list.length,
        first + Math.ceil(menu.clientHeight / height) + 10,
      );
      for (let i = Math.max(0, first - 10); i < end; i++) {
        const row = menu.children[i];
        if (!row.firstElementChild) list[i].draw(row);
      }
    };
    menu.addEventListener("scroll", draw, { passive: true });
    draw();
  }
  // CodeMirror and language queries use zero-based UTF-16 offsets. Compiler messages
  // have a separate, one-based byte-column conversion in sourcePosition().
  const cmPosition = (pos) => CM.Pos(pos.line, pos.character);
  const projectSource = (path) =>
    language === "zig"
      ? /\.zig$/i.test(path)
      : /\.(?:[ch](?:pp|xx|[ch])?|inc|inl|tpp)$/i.test(path);
  const canQuery = () =>
    library
      ? language === "zig" && !library.page && !library.book && !library.trace
      : !filePath || (language !== "rs" && !binary && projectSource(filePath));
  // Treat the prefix and both colons of std::vector as part of the same
  // hover target. Clang needs the identifier's position to resolve the type.
  function cppSymbolColumn(line, ch) {
    const start = line.lastIndexOf("std::", ch);
    if (
      start < 0 ||
      ch >= start + 5 ||
      (start && /[\p{ID_Continue}$]/u.test(line[start - 1]))
    )
      return ch;
    const path = line.slice(start).match(/^std::(?:\w+::)*[a-zA-Z_]\w*/)?.[0];
    return path ? start + path.lastIndexOf("::") + 2 : ch;
  }
  let latestQuery = 0;
  async function languageQuery(method, pos) {
    const id = ++latestQuery,
      doc = editor.getDoc();
    if (language === "cpp" && (method === "hover" || method === "definition"))
      pos = CM.Pos(pos.line, cppSymbolColumn(doc.getLine(pos.line), pos.ch));
    // The first parse of a large C++ header can take several seconds.
    const timer = setTimeout(() => {
      if (id === latestQuery && doc === editor.getDoc())
        $("toolchain").setAttribute("aria-busy", "true");
    }, 400);
    try {
      if (language === "rs")
        return await rustLanguage(method, sourceDoc.getValue(), {
          line: pos.line,
          character: pos.ch,
        });
      saveFile();
      const uri = filePath
        ? "file:///project/" +
          filePath.split("/").map(encodeURIComponent).join("/")
        : library?.uri;
      return await playground.lsp({
        ...buildOptions(),
        method,
        source: sourceDoc.getValue(),
        uri,
        snippets: method === "completion" && completionOptions().snippets,
        position: { line: pos.line, character: pos.ch },
      });
    } finally {
      clearTimeout(timer);
      if (id === latestQuery) $("toolchain").removeAttribute("aria-busy");
    }
  }
  // ZLS and Clang emit numbered tab stops, optional defaults and escaped
  // literals. Keep positions in the same UTF-16 units as CodeMirror.
  function parseSnippet(source, indent) {
    const fields = new Map();
    let text = "",
      last = 0;
    source = source.replaceAll("\n", "\n" + indent);
    for (const match of source.matchAll(
      /\\([\\$}])|\$(?:(\d+)|\{(\d+)(?::((?:\\.|[^\\}])*))?\})/g,
    )) {
      text += source.slice(last, match.index);
      last = match.index + match[0].length;
      if (match[1]) {
        text += match[1];
        continue;
      }
      const id = Number(match[2] ?? match[3]);
      const start = text.length;
      const field = fields.get(id) ?? [];
      text += field.length
        ? text.slice(...field[0])
        : (match[4] ?? "").replace(/\\([\\$}])/g, "$1");
      field.push([start, text.length]);
      fields.set(id, field);
    }
    text += source.slice(last);
    const end = fields.get(0) ?? [[text.length, text.length]];
    fields.delete(0);
    const stops = Array.from(fields.keys())
      .sort((a, b) => a - b)
      .map((id) => fields.get(id));
    stops.push(end);
    const lines = text.split("\n");
    const middle = lines.some((line) => line.trim() === "} else {")
      ? " … } else { … "
      : " … ";
    const preview =
      lines.length === 1 ? text : lines[0] + middle + lines.at(-1).trim();
    return { text, stops, preview };
  }

  let activeSnippet;
  function finishSnippet() {
    if (!activeSnippet) return;
    const { fields } = activeSnippet;
    activeSnippet = null;
    for (const group of fields) for (const mark of group) mark.clear();
  }
  function moveField(step) {
    if (!activeSnippet) return false;
    const { fields, index } = activeSnippet;
    const next = Math.max(0, index + step);
    const ranges = fields[next].map((mark) => mark.find());
    if (ranges.some((r) => !r)) {
      finishSnippet();
      return false;
    }
    activeSnippet.index = next;
    const { from } = ranges[0];
    activeSnippet.body = !editor.getLine(from.line).slice(0, from.ch).trim();
    // Repeated tab stops (such as i in a counted loop) edit together.
    editor.setSelections(
      ranges.map(({ from, to }) => ({ anchor: from, head: to })),
      0,
    );
    if (next === fields.length - 1) finishSnippet();
    return true;
  }
  function insertSnippet(cm, { text, stops }, from, to) {
    finishSnippet();
    const base = cm.indexFromPos(from);
    cm.replaceRange(text, from, to, "complete");
    const pos = (i) => cm.posFromIndex(base + i);
    const fields = stops.map((group) =>
      group.map(([a, b]) =>
        cm.markText(pos(a), pos(b), {
          inclusiveLeft: true,
          inclusiveRight: true,
          clearWhenEmpty: false,
          className: "snippetField",
        }),
      ),
    );
    activeSnippet = { fields, index: 0 };
    moveField(0);
  }

  // A Tab preview is a decoration. It never writes an include, changes the
  // draft sent to the compiler or adds an undo step.
  function completionMenu(cm, data) {
    if (!completionOptions().cycle) return data;
    let active,
      mark,
      cycling = false;
    const clear = () => {
      mark?.clear();
      mark = null;
    };
    function preview() {
      clear();
      const from = active.from ?? data.from,
        to = active.to ?? data.to;
      const text = active.preview ?? active.text ?? active;
      const typed = cm.getRange(from, to);
      if (text.startsWith(typed)) {
        const widget = el(
          "span",
          text.slice(typed.length),
          "completionPreview",
        );
        if (widget.textContent)
          mark = cm.setBookmark(to, { widget, insertLeft: true });
      } else {
        mark = cm.markText(from, to, {
          replacedWith: el("span", text, "completionPreview"),
        });
      }
    }
    CM.on(data, "select", (entry) => {
      active = entry;
      if (cycling) preview();
    });
    for (const event of ["close", "update", "pick"]) CM.on(data, event, clear);
    data.cycle = (menu, step) => {
      if (cycling) return menu.moveFocus(step);
      if (step < 0) menu.moveFocus(step);
      cycling = true;
      preview();
    };
    return data;
  }

  let completion;
  async function hints(cm) {
    if (library || cm.getOption("readOnly")) return;
    if (!canQuery() || compilerTask || loadFailed)
      return completionMenu(cm, localHints(cm));
    const doc = cm.getDoc(),
      version = revision,
      to = cm.getCursor();
    const typed = cm
      .getLine(to.line)
      .slice(0, to.ch)
      .match(/[\p{ID_Continue}$]*$/u)[0];
    const prefix = typed.toLowerCase(),
      from = CM.Pos(to.line, to.ch - typed.length);
    const current = () =>
      doc === cm.getDoc() &&
      version === revision &&
      CM.cmpPos(to, cm.getCursor()) === 0;
    // Avoid queuing a full Clang parse for every keystroke during a cold load.
    if (language !== "zig" && completion) {
      await completion.catch(() => {});
      if (!current()) return;
    }
    const task = (completion = languageQuery("completion", to));
    try {
      const items = await task;
      if (!current()) return;
      const seen = new Set(),
        indent = cm.getLine(to.line).match(/^\s*/)[0];
      const inText = /string|comment/.test(cm.getTokenTypeAt(to));
      const matches = items
        .filter((item) => {
          if (!(item.filterText || item.label).toLowerCase().startsWith(prefix))
            return false;
          if (item.insertTextFormat !== 2) return true;
          if (inText) return false;
          const text = item.textEdit?.newText ?? item.insertText;
          if (seen.has(text)) return false;
          seen.add(text);
          return true;
        })
        .sort(
          (a, b) =>
            Number(b.label === typed) - Number(a.label === typed) ||
            (a.sortText || a.label).localeCompare(b.sortText || b.label),
        );
      const large = matches.length > 150;
      let menu;
      const list = matches.map((item) => {
        const edit = item.textEdit;
        const range = edit?.replace ?? edit?.range;
        const include = language !== "zig" && item.additionalTextEdits?.[0];
        const text = edit?.newText ?? item.insertText ?? item.label;
        const snippet =
          item.insertTextFormat === 2 ? parseSnippet(text, indent) : null;
        return {
          text: snippet?.text ?? text,
          preview: snippet?.preview,
          from: range ? cmPosition(range.start) : from,
          to: range ? cmPosition(range.end) : to,
          displayText: item.label,
          className: snippet ? "languageHint snippetHint" : "languageHint",
          // CodeMirror groups the pick into a single undo step. Apply the
          // later edit first so the include cannot shift the token's range.
          hint: snippet
            ? (cm, data, entry) => {
                if (current()) insertSnippet(cm, snippet, entry.from, entry.to);
              }
            : include
              ? (cm, data, entry) => {
                  if (!current()) return;
                  cm.replaceRange(entry.text, entry.from, entry.to, "complete");
                  cm.replaceRange(
                    include.newText,
                    cmPosition(include.range.start),
                    cmPosition(include.range.end),
                    "complete",
                  );
                }
              : undefined,
          render(node) {
            if (!large) return this.draw(node);
            if (!menu) {
              menu = node.parentElement;
              menu.classList.add("largeMenu");
            }
            node.textContent = item.label;
          },
          draw(node) {
            node.replaceChildren(el("span", snippet?.preview ?? item.label));
            if (include)
              node.append(
                el("span", "+ " + include.newText.trim(), "includeHint"),
              );
            if (snippet) node.append(el("small", "Snippet"));
            else if (item.detail) node.append(el("small", item.detail));
            if (item.documentation?.value)
              node.title =
                language === "zig"
                  ? zigSummary(item.documentation.value)
                  : item.documentation.value;
            else if (snippet) node.title = snippet.text;
          },
        };
      });
      const result = { from, to, list };
      // Completion can finish after the enclosing call's parameter help.
      CM.on(result, "shown", () => {
        if (menu) showHintDetails(menu, list);
        positionSignature();
      });
      return completionMenu(cm, result);
    } catch {
      if (current()) return completionMenu(cm, localHints(cm));
    } finally {
      if (completion === task) completion = null;
    }
  }
  // The overview handles vertical scrolling. Keep CodeMirror's horizontal bar.
  CM.scrollbarModel.overview = class extends CM.scrollbarModel.native {
    update(measure) {
      return super.update({ ...measure, scrollHeight: 0 });
    }
  };
  const editor = CM($("editor"), {
    scrollbarStyle: "overview",
    theme: "workbench",
    lineNumbers: true,
    indentUnit: 4,
    tabSize: 4,
    matchBrackets: true,
    selectionsMayTouch: true,
    gutters: ["CodeMirror-linenumbers", "CodeMirror-foldgutter"],
    foldGutter: { foldOnChangeTimeSpan: 180 },
    foldOptions: {
      widget: "…",
      rangeFinder: (cm, pos) =>
        cm.getMode().name === "source" && CM.fold.brace(cm, pos),
    },
    autoCloseBrackets: true,
    styleActiveLine: true,
    dragDrop: false,
    screenReaderLabel: "Source code",
    hintOptions: {
      hint: hints,
      completeSingle: false,
      extraKeys: {
        Tab: (cm, menu) =>
          menu.data.cycle ? menu.data.cycle(menu, 1) : menu.pick(),
        "Shift-Tab": (cm, menu) =>
          menu.data.cycle ? menu.data.cycle(menu, -1) : CM.Pass,
      },
    },
    extraKeys: {
      // Prevent built-in fallbacks from resurrecting an unassigned command.
      "Ctrl-F": false,
      "Cmd-F": false,
      "Ctrl-G": false,
      "Cmd-G": false,
      "Shift-Ctrl-G": false,
      "Shift-Cmd-G": false,
      "Ctrl-D": false,
      "Cmd-D": false,
      "Ctrl-S": false,
      "Cmd-S": false,
      "Shift-Ctrl-F": false,
      "Shift-Cmd-F": false,
      "Shift-Ctrl-R": false,
      "Ctrl-Enter": false,
      "Cmd-Enter": false,
      F3: false,
      "Shift-F3": false,
      Tab: (cm) => {
        if (moveField(1)) return;
        if (cm.somethingSelected()) cm.indentSelection("add");
        else cm.execCommand("insertSoftTab");
      },
      "Shift-Tab": (cm) => {
        if (!moveField(-1)) cm.execCommand("indentLess");
      },
    },
  });
  editor.getInputField().id = "editorInput";
  editor.on("swapDoc", finishSnippet);
  editor.on("changes", (cm, changes) => {
    if (
      activeSnippet &&
      changes.some((c) => ["undo", "redo", "setValue"].includes(c.origin))
    )
      finishSnippet();
  });
  editor.on("cursorActivity", (cm) => {
    if (!activeSnippet) return;
    const marks = activeSnippet.fields[activeSnippet.index];
    const selections = cm.listSelections();
    if (
      selections.length !== marks.length ||
      selections.some((selection, i) => {
        const range = marks[i].find();
        return (
          !range ||
          CM.cmpPos(selection.from(), range.from) < 0 ||
          CM.cmpPos(selection.to(), range.to) > 0
        );
      })
    )
      finishSnippet();
  });

  const baseKeys = editor.getOption("extraKeys");
  const settings = $("settingsForm").elements;
  let vimEnabled = false;
  function updateBrackets() {
    // The bracket addon would consume Normal-mode motions such as { and }.
    const typing = !vimEnabled || editor.getOption("keyMap") === "vim-insert";
    editor.setOption(
      "autoCloseBrackets",
      typing && editor.getMode().name !== "null",
    );
  }
  editor.on("vim-mode-change", ({ mode, subMode }) => {
    const badge = $("vimMode");
    badge.dataset.mode = mode;
    badge.textContent =
      subMode === "linewise"
        ? "VISUAL LINE"
        : subMode === "blockwise"
          ? "VISUAL BLOCK"
          : mode.toUpperCase();
    if (mode !== "insert") {
      editor.closeHint();
      finishSnippet();
    }
    updateBrackets();
  });
  function normalMode() {
    if (vimEnabled) CM.Vim.handleKey(editor, "<Esc>");
  }
  function setBindings(vim) {
    if (vim === vimEnabled) return;
    finishSnippet();
    editor.closeHint();
    normalMode();
    lessonApp.vim = vimEnabled = vim;
    editor.setOption("keyMap", vim ? "vim" : "default");
    $("vimMode").hidden = !vim;
    updateBrackets();
    library?.web?.selection(false);
  }
  // Playground actions have one entry for the keyboard, command palette and guide.
  // A missing Vim default follows Standard unless the user opts out. An explicit
  // Vim list always takes precedence, including an empty list for native keys.
  const actions = [];
  const actionById = new Map();
  const modesForKeys = ["standard", "vim"];
  const modeName = (mode) => (mode === "vim" ? "Vim" : "Standard");
  const keyList = (keys) => (keys ? keys.split("|") : []);
  function command(
    group,
    id,
    label,
    invoke,
    standard = "",
    vim,
    scope = "global",
    unavailable = () => "",
    note = "",
  ) {
    const action = {
      group,
      id,
      label,
      invoke,
      standard: keyList(standard),
      vim: vim === undefined ? null : keyList(vim),
      scope,
      unavailable,
      note,
    };
    actions.push(action);
    actionById.set(id, action);
  }
  const click = (id) => () => $(id).click();
  const idle = () => (busy ? "Stop the current run first" : "");
  const writable = () =>
    editor.getOption("readOnly") ? "Read-only document" : "";
  const assistance = () =>
    !canQuery()
      ? "Open the main source"
      : loadFailed
        ? "Compiler unavailable"
        : "";
  const hasOverloads = () =>
    !signatureView || overloads.hidden
      ? "Show a call with multiple overloads"
      : "";
  const project = "Build and run",
    code = "Code assistance",
    edit = "Editing",
    nav = "Navigation",
    filesGroup = "Files",
    issues = "Problems",
    docs = "Library reference",
    view = "Panels and focus",
    app = "Playground";
  command(
    project,
    "run",
    "Run",
    run,
    "Ctrl+Enter",
    undefined,
    "global",
    () => idle() || (runButton.disabled ? "Compiler loading" : ""),
  );
  command(
    project,
    "check",
    "Check",
    () => checkSource(true),
    "Ctrl+Shift+Enter",
    undefined,
    "global",
    () => idle() || (loadFailed ? "Compiler unavailable" : ""),
  );
  command(
    project,
    "stop",
    "Stop or interrupt",
    () => (busy ? stopProgram() : cancelCheck()),
    "Alt+Enter",
    undefined,
    "global",
    () => (busy || checkTask ? "" : "Nothing running"),
    "Press again to force kill after interrupt",
  );
  command(
    project,
    "kill",
    "Force kill",
    () => (executing ? sendSignal("SIGKILL") : stopProgram()),
    "",
    undefined,
    "global",
    () => (busy ? "" : "Nothing running"),
  );
  command(
    project,
    "signals",
    "Send a signal",
    () => pick("signals"),
    "",
    undefined,
    "global",
    () => (executing && interactive ? "" : "Needs a threaded run"),
  );
  command(
    code,
    "complete",
    "Autocomplete",
    () => editor.execCommand("autocomplete"),
    "Ctrl+Space",
    "Ctrl+Space",
    "typing",
    () =>
      writable() ||
      assistance() ||
      (vimEnabled && editor.getOption("keyMap") !== "vim-insert"
        ? "Enter Insert mode"
        : ""),
    "Suggest names and code snippets",
  );
  command(
    code,
    "hover",
    "Show symbol information",
    () => keyboardHover(editor.getCursor()),
    "Ctrl+I",
    "K",
    "editor",
    assistance,
  );
  command(
    code,
    "definition",
    "Go to definition",
    () => definitionAt(editor.getCursor()),
    "F12",
    "gd|F12",
    "editor",
    assistance,
  );
  command(
    code,
    "signature",
    "Show parameter hints",
    scheduleSignature,
    "Ctrl+Shift+Space",
    undefined,
    "editor",
    () => writable() || assistance(),
  );
  command(
    code,
    "toggleInlays",
    "Toggle inlay hints",
    toggleInlays,
    "Alt+I",
    "Leader i|Alt+I",
    "global",
    undefined,
    "Show or hide all inlay hints without changing individual settings",
  );
  command(
    code,
    "formatSource",
    "Format source",
    formatSource,
    "Alt+Shift+F",
    "Leader =|Alt+Shift+F",
    "editor",
    () =>
      editor.getDoc() !== sourceDoc
        ? "Open the main source"
        : idle() || assistance(),
    "Also formats before Run and manual Check",
  );
  command(
    code,
    "prevOverload",
    "Previous overload",
    () => cycleOverload(-1),
    "Alt+Up",
    undefined,
    "overload",
    hasOverloads,
  );
  command(
    code,
    "nextOverload",
    "Next overload",
    () => cycleOverload(1),
    "Alt+Down",
    undefined,
    "overload",
    hasOverloads,
  );
  command(
    nav,
    "back",
    "Go back",
    () => navigate(-1),
    "Alt+Left",
    undefined,
    "editor",
    () => (canNavigate(-1) ? "" : "No earlier location"),
  );
  command(
    nav,
    "forward",
    "Go forward",
    () => navigate(1),
    "Alt+Right",
    undefined,
    "editor",
    () => (canNavigate(1) ? "" : "No later location"),
  );
  command(
    nav,
    "line",
    "Go to line",
    () => pick("line"),
    "Ctrl+G",
    "Leader g",
    "editor",
    undefined,
    "Enter line or line:column",
  );
  command(
    nav,
    "find",
    "Find and replace",
    toggleFind,
    "Ctrl+F",
    "Ctrl+Shift+F",
  );
  for (const [prev, word] of [
    [false, "Next"],
    [true, "Previous"],
  ]) {
    const side = prev ? "prev" : "next",
      bracket = prev ? "[" : "]",
      shift = prev ? "Shift+" : "";
    command(
      nav,
      side + "Match",
      word + " match",
      () => (findPanel.hidden ? openFind() : findOne(prev)),
      shift + "F3",
      undefined,
      "find",
    );
    for (const errors of [false, true]) {
      const what = errors ? "error" : "problem";
      command(
        issues,
        side + (errors ? "Error" : "Problem"),
        word + " " + what,
        () => visitProblem(prev, errors),
        errors ? "" : shift + "F8",
        bracket + (errors ? "e" : "d") + (errors ? "" : "|" + shift + "F8"),
        "editor",
        () =>
          diagnostics.some((d) => !errors || !d.warning)
            ? ""
            : "No " + what + "s",
      );
    }
  }
  command(
    issues,
    "lineIssues",
    "Problems on this line",
    () => pick("lineIssues"),
    "Ctrl+.",
    "Leader ld|Ctrl+.",
    "editor",
    () => (library || binary ? "Open a project source file" : ""),
  );
  command(
    issues,
    "problems",
    "Show all problems",
    () => pick("problems"),
    "Ctrl+Shift+M",
    "Leader lq|Ctrl+Shift+M",
  );
  command(
    docs,
    "manual",
    "Reference under cursor",
    () => manual(),
    "Shift+F1",
    "Leader m|Shift+F1",
    "editor",
  );
  command(
    docs,
    "referenceButton",
    "Search library reference",
    () => openReference(),
    "Ctrl+Shift+K",
    undefined,
    "global",
  );
  command(
    docs,
    "refBack",
    "Previous article",
    () => navigate(-1),
    "Alt+Left",
    undefined,
    "reader",
    () => ($("refBack").disabled ? "No earlier article" : ""),
  );
  command(
    docs,
    "refForward",
    "Next article",
    () => navigate(1),
    "Alt+Right",
    undefined,
    "reader",
    () => ($("refForward").disabled ? "No later article" : ""),
  );
  command(
    edit,
    "comment",
    "Toggle comment",
    () => editor.execCommand("toggleComment"),
    "Ctrl+/",
    "Leader /|Ctrl+/",
    "editor",
    writable,
  );
  for (const [id, label, keys, vim] of [
    ["toggleFold", "Toggle fold", "Ctrl+Q|Ctrl+Alt+[", "za"],
    ["fold", "Fold block", "", "zc"],
    ["unfold", "Unfold block", "", "zo"],
    ["foldAll", "Fold all", "", "zM"],
    ["unfoldAll", "Unfold all", "", "zR"],
  ])
    command(edit, id, label, () => editor.execCommand(id), keys, vim, "editor");
  command(
    edit,
    "deleteLine",
    "Delete line",
    () => editor.execCommand("deleteLine"),
    "Ctrl+D",
    "",
    "editor",
    writable,
  );
  command(
    edit,
    "duplicate",
    "Duplicate line or selection",
    () => editLines(0),
    "Alt+Shift+Down",
    undefined,
    "editor",
    writable,
  );
  for (const dir of [-1, 1]) {
    const up = dir < 0;
    command(
      edit,
      up ? "moveUp" : "moveDown",
      up ? "Move lines up" : "Move lines down",
      () => editLines(dir),
      up ? "Alt+Up" : "Alt+Down",
      undefined,
      "line",
      writable,
      "Outside overload hints",
    );
  }
  command(
    filesGroup,
    "quick",
    "Quick open",
    () => pick("quick"),
    "Ctrl+P",
    "Leader f",
  );
  command(
    filesGroup,
    "explorer",
    "Focus file explorer or editor",
    focusTree,
    "Ctrl+Shift+E",
    "Leader e|Ctrl+Shift+E",
  );
  command(
    filesGroup,
    "main",
    "Return to main source",
    () => goToFile(""),
    "",
    "Leader h",
  );
  command(
    filesGroup,
    "prevFile",
    "Previous file",
    () => visitBuffer(-1),
    "Alt+[",
    "[b|Alt+[",
  );
  command(
    filesGroup,
    "nextFile",
    "Next file",
    () => visitBuffer(1),
    "Alt+]",
    "]b|Alt+]",
  );
  command(
    filesGroup,
    "alternate",
    "Alternate file",
    alternateFile,
    "",
    "Ctrl+6|Ctrl+Shift+6",
    "editor",
  );
  command(filesGroup, "save", "Save in workspace", saveCurrentFile, "Ctrl+S");
  command(
    filesGroup,
    "download",
    "Download file",
    () => download(filePath),
    "",
    undefined,
    "global",
    () => (library ? "Read-only header" : ""),
  );
  command(
    filesGroup,
    "addFile",
    "New file",
    click("addFile"),
    "",
    "Leader n",
    "global",
    idle,
  );
  command(
    filesGroup,
    "addFolder",
    "New folder",
    click("addFolder"),
    "",
    undefined,
    "global",
    idle,
  );
  command(filesGroup, "copy", "Copy source", click("copy"));
  command(view, "toggle", "Toggle sidebar", click("toggle"), "", "Leader b");
  command(
    view,
    "panels",
    "Toggle bottom panels",
    () => showPanels(workspace.classList.contains("panelsHidden")),
    "",
    "Leader p",
  );
  const panelTargets = [
    ["editor", "Editor"],
    ["programArgs", "Arguments"],
    ["stdin", "Standard input"],
    ["build", "Build"],
    ["output", "Output"],
  ];
  for (const [index, [id, label]] of panelTargets.entries()) {
    command(
      view,
      "focus" + id,
      "Focus " + label,
      () => focusPanel(id),
      "",
      "Leader " + (index + 1),
    );
  }
  command(
    view,
    "clear",
    "Clear active console",
    click("clear"),
    "",
    "Leader c",
  );
  command(view, "copyOutput", "Copy active console", click("copyOutput"));
  command(
    view,
    "eof",
    "Close standard input (EOF)",
    click("eof"),
    "",
    undefined,
    "global",
    () => ($("eof").disabled ? "Input closed" : ""),
  );
  command(
    app,
    "commands",
    "Command palette",
    () => pick("commands"),
    "Ctrl+Shift+P",
    "Leader :|Ctrl+Shift+P",
  );
  command(
    app,
    "language",
    "Switch language",
    () => pick("language"),
    "",
    undefined,
    "global",
    idle,
  );
  command(
    app,
    "standard",
    "Switch language standard",
    () => pick("standard"),
    "",
    undefined,
    "global",
    () => idle() || (!standards[language] ? "Available in C and C++" : ""),
  );
  command(
    app,
    "example",
    "Choose example",
    () => pick("example"),
    "",
    undefined,
    "global",
    idle,
  );
  command(app, "theme", "Switch theme", click("theme"));
  command(
    app,
    "openSettings",
    "Editor settings and shortcuts",
    click("openSettings"),
  );
  command(app, "info", "About the playground", click("info"));

  function invoke(action) {
    const reason = action.unavailable();
    if (reason) return notify(reason);
    if (
      !["global", "reader"].includes(action.scope) &&
      !editor.hasFocus() &&
      action.scope !== "find"
    )
      editor.focus();
    action.invoke();
  }

  // Protected entries are documentation and reservations, never editable actions.
  // Keep native Vim commands as sequences so K and k remain distinguishable.
  const lessons = [];
  function teach(group, context, rows, mode = "both") {
    for (const [label, keys, note, when] of rows)
      lessons.push({
        group,
        context,
        label,
        keys: keyList(keys),
        note,
        when,
        mode,
        locked: true,
      });
  }
  teach(
    "Text editing",
    "Editor",
    [
      ["Copy, cut and paste", "Ctrl+C|Ctrl+X|Ctrl+V"],
      ["Select all", "Ctrl+A"],
      ["Undo", "Ctrl+Z"],
      ["Redo", "Ctrl+Y|Ctrl+Shift+Z"],
      ["Indent or unindent", "Tab|Shift+Tab"],
      ["Move by word", "Ctrl+Left|Ctrl+Right"],
      ["Delete a word", "Ctrl+Backspace|Ctrl+Delete"],
      ["Move to line start or end", "Home|End"],
      ["Move to document start or end", "Ctrl+Home|Ctrl+End"],
      ["Indent less or more", "Ctrl+[|Ctrl+]"],
      ["Undo or redo selection", "Ctrl+U|Ctrl+Shift+U|Alt+U"],
      ["Insert newline and indent", "Enter"],
      ["Toggle overwrite", "Insert"],
      ["Keep a single selection", "Esc"],
      ["Extend selection", "Shift+Left|Shift+Right|Shift+Up|Shift+Down"],
      ["Scroll by page", "PageUp|PageDown"],
    ],
    "standard",
  );
  teach("Context controls", "Suggestions", [
    ["Select suggestion", "Up|Down"],
    ["Accept suggestion", "Enter|Tab", "", (options) => !options.cycle],
    ["Accept suggestion", "Enter", "", (options) => options.cycle],
    [
      "Preview next or previous suggestion",
      "Tab|Shift+Tab",
      "",
      (options) => options.cycle,
    ],
    ["Dismiss suggestions or hints", "Esc"],
  ]);
  teach("Context controls", "Snippet fields", [
    ["Next or previous field", "Tab|Shift+Tab"],
    ["Finish editing fields", "Esc"],
  ]);
  teach("Context controls", "Find and replace", [
    ["Find next or previous", "Enter|Shift+Enter"],
    ["Switch fields", "Tab|Shift+Tab"],
    ["Close Find", "Esc"],
  ]);
  teach("Context controls", "Standard input", [
    ["Submit draft during a run", "Enter"],
    ["Add a newline", "Shift+Enter"],
  ]);
  teach("Context controls", "Library reader", [
    ["Move through symbols", "Up|Down"],
    ["Read selected symbol", "Enter"],
    ["Return to the document", "Esc"],
    ["Focus the alphabet at the top of an index", "Tab"],
    ["Jump to the focused letter", "Enter"],
  ]);
  teach("Context controls", "Command palette and Quick open", [
    ["Move through results", "Up|Down"],
    ["Choose result", "Enter"],
    ["Dismiss", "Esc"],
  ]);
  teach("Context controls", "Problems", [
    ["Move through diagnostics", "Up|Down"],
    ["Go to diagnostic", "Enter"],
    ["Close list", "Esc"],
  ]);
  teach("File explorer", "Files", [
    ["Previous or next item", "Up|Down"],
    ["Collapse or expand folder", "Left|Right"],
    ["First or last item", "Home|End"],
    ["Open file or toggle folder", "Enter"],
    ["Return to editor", "Esc"],
    ["Rename file or folder", "F2"],
    ["Open file actions", "Shift+F10"],
  ]);
  teach(
    "File explorer",
    "Files",
    [
      ["Move through files", "j|k"],
      ["Collapse or expand folder", "h|l"],
      ["First or last item", "gg|G"],
    ],
    "vim",
  );
  teach(
    "Vim basics",
    "Normal",
    [
      ["Insert before or after cursor", "i|a"],
      ["Insert at start or end of line", "I|A"],
      ["Open line below or above", "o|O"],
      ["Enter Visual, line or block mode", "v|V|Ctrl+V|Ctrl+Q"],
      ["Reselect last selection", "gv"],
      ["Replace character or enter Replace mode", "r|R"],
      ["Return to Normal", "Esc|Ctrl+[|Ctrl+C", "Insert or Visual"],
      ["Undo or redo", "u|Ctrl+R"],
      ["Repeat last change", "."],
      ["Increment or decrement number", "Ctrl+A|Ctrl+X"],
    ],
    "vim",
  );
  teach(
    "Vim motions",
    "Normal and Visual",
    [
      ["Left, down, up, right", "h|j|k|l"],
      ["Previous or next line", "Ctrl+P|Ctrl+N"],
      ["Move by screen line", "gj|gk"],
      ["Next word, previous word, word end", "w|b|e"],
      ["Move by whitespace-separated words", "W|B|E"],
      ["Line start, first nonblank, end", "0|^|$"],
      ["First or last line", "gg|G"],
      ["Go to line 42", "42G|:42"],
      ["Start, middle or bottom of screen", "H|M|L"],
      ["Page forward or back", "Ctrl+F|Ctrl+B"],
      ["Half page down or up", "Ctrl+D|Ctrl+U"],
      ["Scroll down or up one line", "Ctrl+E|Ctrl+Y"],
      ["Center, top or bottom of screen", "zz|zt|zb"],
      ["Previous or next paragraph", "{|}"],
      ["Matching bracket", "%"],
      ["Find character forward or backward", "f|F", "Follow with a character"],
      ["Move until a character", "t|T", "Follow with a character"],
      [
        "Repeat or reverse character search",
        ";|,",
        "Comma is overridden when used as Leader",
      ],
      ["Jump back or forward", "Ctrl+O|Ctrl+I", "Includes definition history"],
      ["Move right", "Space", "Overridden when used as Leader"],
    ],
    "vim",
  );
  teach(
    "Vim operators and text objects",
    "Normal",
    [
      [
        "Delete, change or yank",
        "d|c|y",
        "Follow with a motion or text object",
      ],
      ["Delete, change or yank a line", "dd|cc|yy"],
      ["Delete or change to end of line", "D|C"],
      ["Delete character under or before cursor", "x|X"],
      ["Paste after or before cursor", "p|P"],
      ["Join lines", "J|gJ"],
      ["Indent, unindent or reindent", ">>|<<|=="],
      ["Change case", "~|gu|gU"],
      ["Delete three words", "d3w", "Operator + count + motion"],
      ["Change inner word", "ciw", "Operator + inner + word"],
      ["Yank inside parentheses", "yi(", "Operator + inner + parentheses"],
      ["Delete a word including surrounding space", "daw"],
      ["Change inside double quotes", 'ci"'],
      ["Delete a block including braces", "da{"],
    ],
    "vim",
  );
  teach(
    "Vim search, marks and macros",
    "Normal",
    [
      ["Search forward or backward", "/|?"],
      ["Next or previous match", "n|N"],
      ["Search for word under cursor", "*|#"],
      ["Set mark a", "ma"],
      ["Jump to mark a or its line", "`a|'a"],
      ["Record a macro in register a", "qa", "Press q to finish"],
      ["Replay macro a or last macro", "@a|@@"],
      ["Yank into register a", '"ay'],
      ["Paste from register a", '"ap'],
    ],
    "vim",
  );
  teach(
    "Vim command line",
    "Ex",
    [
      ["Open command line", ":"],
      ["Replace in document", ":%s/old/new/g"],
      ["Clear search highlights", ":noh"],
      ["List files", ":ls"],
      ["Switch by number or path", ":b 1|:e notes.txt"],
      ["Next or previous file", ":bn|:bp"],
      ["Download current file", ":w"],
      ["Run or check main program", ":run|:check"],
      ["Stop or force kill", ":stop|:kill"],
      [
        "Look up symbol or POSIX call",
        ":Man|:Man printf|:Man 2 read",
        "Without a name, use the word under the cursor",
      ],
    ],
    "vim",
  );
  teach(
    "Vim insert",
    "Insert",
    [
      ["Indent or unindent", "Tab|Shift+Tab"],
      ["Delete previous word", "Ctrl+W"],
      ["Leave Insert", "Esc|Ctrl+["],
      ["Cut and paste", "Ctrl+X|Ctrl+V"],
      ["Select all", "Ctrl+A"],
      ["Undo and redo", "Ctrl+Z|Ctrl+Y|Ctrl+Shift+Z"],
    ],
    "vim",
  );
  teach("Context controls", "Problems", [["Move down or up", "j|k"]], "vim");

  const validChord =
    /^(?:(?:Ctrl\+(?:Alt\+)?|Alt\+)(?:Shift\+)?(?:[A-Z0-9]|Enter|Space|Left|Up|Right|Down|[.,/;'\[\]\\=`-]|F(?:[1-9]|1[0-2]))|(?:Shift\+)?F(?:[1-9]|1[0-2]))$/;
  const sequenceKey = /^Leader [!-~]{1,6}$/;
  const vimCommand = (key) =>
    key.length <= 2 && actions.some((a) => a.vim?.includes(key));
  const defaultVim = { leader: " ", timeout: 1000, hints: true, shared: true };
  const validLeader = (key) =>
    typeof key === "string" && /^[\\ ,;_\-!@#$&+=|~]$/.test(key);
  const originalPrefs = editorPrefs.shortcuts;
  const savedOptions = originalPrefs?.options;
  let vimOptions = { ...defaultVim };
  if (validLeader(savedOptions?.leader))
    vimOptions.leader = savedOptions.leader;
  if (
    Number.isInteger(savedOptions?.timeout) &&
    savedOptions.timeout >= 250 &&
    savedOptions.timeout <= 5000
  )
    vimOptions.timeout = savedOptions.timeout;
  for (const name of ["hints", "shared"])
    if (typeof savedOptions?.[name] === "boolean")
      vimOptions[name] = savedOptions[name];
  function defaults(action, mode) {
    if (mode === "standard") return action.standard;
    const keys = action.vim ?? action.standard;
    return vimOptions.shared || action.scope === "typing"
      ? keys
      : keys.filter((k) => !action.standard.includes(k));
  }
  // Browser reservations prevent reassignment but aren't part of the editor guide.
  const browserKeys = new Map([
    ["Ctrl+R", "reload the page"],
    ["Ctrl+Shift+R", "reload without using the cache"],
    ["F5", "reload the page"],
    ["Ctrl+L", "focus the address bar"],
    ["Ctrl+T", "open a new tab"],
    ["Ctrl+N", "open a new window"],
    ["Ctrl+Shift+T", "reopen a closed tab"],
    ["Ctrl+W", "close the tab"],
    ["Alt+F4", "close the window"],
  ]);
  function browserReservation(mode, key) {
    // Vim uses these keys for redo, next line and deleting the previous word.
    if (mode === "vim" && ["Ctrl+R", "Ctrl+N", "Ctrl+W"].includes(key))
      return "";
    const purpose = browserKeys.get(key);
    return purpose
      ? key + " is reserved by the browser to " + purpose + "."
      : "";
  }
  function reservation(mode, key, action) {
    if (
      mode === "vim" &&
      !["reader", "typing"].includes(action.scope) &&
      (sequenceKey.test(key) || vimCommand(key))
    )
      return "";
    if (!validChord.test(key))
      return (
        "Use Ctrl, Alt or a function key" +
        (mode === "vim" ? ", a Vim command or Leader." : ".")
      );
    const entry = lessons.find(
      (l) =>
        (l.mode === "both" || l.mode === mode) &&
        l.keys.includes(key) &&
        (l.group === "Text editing" ||
          l.group.startsWith("Vim") ||
          (action.scope === "global" && l.context === "Files")),
    );
    return entry ? "Protected • " + entry.label : browserReservation(mode, key);
  }
  // Old cookies contained every binding as a string, including unchanged defaults.
  // Keep actual changes and write only differences in the same preference cookie.
  const overrides = {
    standard: {},
    vim: {},
    completion: { standard: {}, vim: {} },
  };
  const completionDefaults = (mode) => ({
    snippets: true,
    cycle: mode === "vim",
  });
  const completionOptions = () => ({
    ...completionDefaults(editorPrefs.mode),
    ...overrides.completion[editorPrefs.mode],
  });
  for (const mode of modesForKeys) {
    for (const [name, value] of Object.entries(completionDefaults(mode))) {
      const saved = originalPrefs?.completion?.[mode]?.[name];
      if (typeof saved === "boolean" && saved !== value)
        overrides.completion[mode][name] = saved;
    }
    for (const a of actions) {
      let saved = originalPrefs?.[mode]?.[a.id];
      if (a.id === "formatSource") saved ??= originalPrefs?.[mode]?.formatZig;
      if (typeof saved === "string") saved = keyList(saved);
      if (
        !Array.isArray(saved) ||
        !saved.every((k) => typeof k === "string" && !reservation(mode, k, a))
      )
        continue;
      if (saved.join("|") !== defaults(a, mode).join("|"))
        overrides[mode][a.id] = [...new Set(saved)];
    }
  }
  editorPrefs.shortcuts = overrides;
  function bindings(action, mode = editorPrefs.mode) {
    return overrides[mode][action.id] ?? defaults(action, mode);
  }
  function displayKey(key) {
    return key.replace(
      /^Leader /,
      (vimOptions.leader === " " ? "Space" : vimOptions.leader) + " ",
    );
  }
  function overlapping(a, b) {
    if (a.scope === "reader" || b.scope === "reader")
      return a.scope === b.scope;
    return !(
      (a.scope === "overload" && b.scope === "line") ||
      (b.scope === "overload" && a.scope === "line")
    );
  }
  function collides(a, b) {
    return (
      a === b ||
      (sequenceKey.test(a) &&
        sequenceKey.test(b) &&
        (a.startsWith(b) || b.startsWith(a)))
    );
  }
  function conflicts(mode, action, key) {
    return actions.filter(
      (a) =>
        a !== action &&
        overlapping(a, action) &&
        bindings(a, mode).some((k) => collides(k, key)),
    );
  }
  function isDefaultBinding(action, mode, keys) {
    const expected = defaults(action, mode);
    return (
      keys.length === expected.length &&
      keys.every((key, i) => key === expected[i])
    );
  }
  function assign(mode, action, keys) {
    if (isDefaultBinding(action, mode, keys)) delete overrides[mode][action.id];
    else overrides[mode][action.id] = keys;
  }
  function shortcutTitle(label, id) {
    const keys = bindings(actionById.get(id)).map(displayKey);
    return keys.length ? label + " (" + keys.join(", ") + ")" : label;
  }

  function keyName(e) {
    if (
      e.isComposing ||
      e.keyCode === 229 ||
      e.getModifierState("AltGraph") ||
      [
        "Control",
        "Meta",
        "Shift",
        "Alt",
        "AltGraph",
        "Dead",
        "Process",
        "Unidentified",
      ].includes(e.key)
    )
      return "";
    const ctrl = e.ctrlKey || e.metaKey;
    if (!ctrl && !e.altKey && e.key.length === 1 && e.key !== " ") return e.key;
    let key =
      e.key === " "
        ? "Space"
        : e.key === "Escape"
          ? "Esc"
          : e.key.replace(/^Arrow/, "");
    if (/^Digit\d$/.test(e.code)) key = e.code.slice(-1);
    if (e.shiftKey && key.length === 1 && !/[a-z0-9]/i.test(key)) {
      key =
        {
          Comma: ",",
          Period: ".",
          Slash: "/",
          Semicolon: ";",
          Quote: "'",
          BracketLeft: "[",
          BracketRight: "]",
          Backslash: "\\",
          Minus: "-",
          Equal: "=",
          Backquote: "`",
        }[e.code] || key;
    }
    if (key.length === 1) key = key.toUpperCase();
    return (
      (ctrl ? "Ctrl+" : "") +
      (e.altKey ? "Alt+" : "") +
      (e.shiftKey ? "Shift+" : "") +
      key
    );
  }
  const chordMap = new Map(),
    vimMaps = [],
    leaderMaps = new Map();
  let prefix = null,
    prefixTimer;
  function cancelPrefix() {
    clearTimeout(prefixTimer);
    prefix = null;
    $("sequence").hidden = true;
  }
  function leaderInput(key) {
    const next = prefix === null ? "" : prefix + key;
    cancelPrefix();
    const matches = [...leaderMaps].filter(([sequence]) =>
      sequence.startsWith(next),
    );
    if (!matches.length) return;
    if (leaderMaps.has(next)) return invoke(leaderMaps.get(next));
    prefix = next;
    const panel = $("sequence");
    panel.replaceChildren(el("strong", displayKey("Leader " + prefix) + " …"));
    if (vimOptions.hints)
      for (const [sequence, a] of matches) {
        const row = el("div");
        row.append(el("kbd", sequence.slice(prefix.length)), a.label);
        panel.append(row);
      }
    panel.hidden = false;
    prefixTimer = setTimeout(cancelPrefix, vimOptions.timeout);
  }
  editor.on("blur", cancelPrefix);
  editor.on("vim-mode-change", cancelPrefix);
  window.addEventListener("blur", cancelPrefix);
  CM.Vim.defineAction("playgroundAction", (cm, { id }) =>
    invoke(actionById.get(id)),
  );
  function refreshKeymap() {
    cancelPrefix();
    chordMap.clear();
    leaderMaps.clear();
    for (const key of vimMaps) CM.Vim.unmap(key, "normal");
    vimMaps.length = 0;
    // A new default may collide with a shortcut saved by an earlier release.
    // Keep the user's choice active and expose both rows in the Conflicts filter.
    const customized = (a) => Object.hasOwn(overrides[editorPrefs.mode], a.id);
    const ordered = actions
      .slice()
      .sort((a, b) => Number(customized(b)) - Number(customized(a)));
    for (const a of ordered) {
      for (const key of bindings(a)) {
        if (sequenceKey.test(key)) {
          const sequence = key.slice(7);
          if (!leaderMaps.has(sequence)) leaderMaps.set(sequence, a);
        } else if (vimEnabled && vimCommand(key)) {
          // Let Vim parse motions, counts, operators and partial sequences itself.
          CM.Vim.mapCommand(
            key,
            "action",
            "playgroundAction",
            { id: a.id },
            { context: "normal" },
          );
          vimMaps.push(key);
        } else {
          if (!chordMap.has(key)) chordMap.set(key, []);
          chordMap.get(key).push(a);
        }
      }
    }
    const extra = { ...baseKeys };
    if (vimEnabled) {
      for (const key of ["Ctrl-F", "Ctrl-G", "Ctrl-D"]) delete extra[key];
    }
    editor.setOption("extraKeys", extra);
  }
  function updateShortcutHints() {
    const key = bindings(actionById.get("run"))[0],
      kbd = runButton.querySelector("kbd");
    kbd.hidden = !key;
    kbd.textContent = key ? displayKey(key).replace("+Enter", " ↵") : "";
    if (!busy && !loadFailed)
      runButton.title = shortcutTitle("Compile and run", "run");
    $("check").title = shortcutTitle(
      $("check").dataset.detail || "Check without running",
      "check",
    );
    $("inlayToggle").title = shortcutTitle(
      "Toggle inlay hints",
      "toggleInlays",
    );
    for (const id of [
      "find",
      "addFile",
      "addFolder",
      "copy",
      "toggle",
      "commands",
      "openSettings",
      "referenceButton",
      "refBack",
      "refForward",
      "eof",
    ]) {
      $(id).title = shortcutTitle(actionById.get(id).label, id);
    }
    for (const [index, id] of ["prevOverload", "nextOverload"].entries()) {
      const b = overloads.querySelectorAll("button")[index];
      b.title = shortcutTitle(actionById.get(id).label, id);
      b.setAttribute("aria-label", b.title);
    }
    updateConsoleActions();
    $("hideIO").title = shortcutTitle("Hide bottom panels", "panels");
    $("showIO").title = shortcutTitle("Show bottom panels", "panels");
  }
  function consume(e) {
    e.preventDefault();
    e.stopImmediatePropagation();
  }
  document.addEventListener(
    "keydown",
    (event) => {
      if (
        event.target.closest(
          "#sidePane, #tests, #reader, #walk, #bookView, #recentList",
        )
      )
        return;
      if (
        (event.ctrlKey || event.metaKey) &&
        !event.shiftKey &&
        !event.altKey &&
        event.key.toLowerCase() === "k" &&
        !document.querySelector("dialog[open]")
      ) {
        consume(event);
        lessonApp.openTool("palette");
        return;
      }
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.keyCode === 229 ||
        event.getModifierState("AltGraph")
      )
        return;
      const key = keyName(event),
        target = event.target;
      const dialog = document.querySelector("dialog[open]");
      if (
        !key ||
        dialog ||
        target.closest(".CodeMirror-dialog,#menu,#signalMenu")
      )
        return;
      const source = target === editor.getInputField();
      if (
        source &&
        key === "Tab" &&
        library?.page?.indexSections &&
        editor.getCursor().line < 2
      ) {
        const first = $("editor").querySelector(".indexLetters button:enabled");
        if (first) {
          first.focus();
          return consume(event);
        }
      }
      if (source && library?.web) {
        const web = library.web;
        if (key === "Enter" && web.followLink()) return consume(event);
        if (!vimEnabled) {
          const step = web.article.clientHeight * 0.85;
          const distance = {
            Up: -42,
            Down: 42,
            PageUp: -step,
            PageDown: step,
            Space: step,
            "Shift+Space": -step,
            Home: -web.article.scrollHeight,
            End: web.article.scrollHeight,
          };
          if (Object.hasOwn(distance, key)) {
            consume(event);
            web.article.scrollBy(0, distance[key]);
            return;
          }
        }
      }
      const normal =
        source &&
        vimEnabled &&
        editor.getOption("keyMap") === "vim" &&
        !editor.state.vim?.visualMode;
      if (normal) {
        if (library?.manual && key === "Ctrl+O") return;
        if (prefix === "" && event.key === " ") {
          cancelPrefix();
          consume(event);
          lessonApp.openTool("palette");
          return;
        }
        const state = editor.state.vim.inputState;
        if (
          prefix !== null ||
          (leaderMaps.size &&
            event.key === vimOptions.leader &&
            !event.ctrlKey &&
            !event.altKey &&
            !event.metaKey &&
            !state.keyBuffer.length &&
            !state.operator &&
            !state.registerName)
        ) {
          consume(event);
          if (!event.repeat) leaderInput(key);
          return;
        }
        if (key === "Ctrl+O" || key === "Ctrl+I") {
          const dir = key === "Ctrl+O" ? -1 : 1;
          if (canNavigate(dir)) {
            consume(event);
            navigate(dir);
          }
          return;
        }
      }
      const matches = chordMap.get(key);
      if (!matches) return;
      if (event.metaKey && ["Ctrl+Q", "Ctrl+H"].includes(key)) return; // Preserve macOS Quit and Hide.
      const action = matches.find((a) => {
        if (a.scope === "reader") return reader.contains(target);
        if (a.scope === "global") return true;
        if (a.scope === "find") return source || findPanel.contains(target);
        if (!source) return false;
        if (a.scope === "overload") return !hasOverloads();
        if (a.scope === "line") return !!hasOverloads();
        if (a.scope === "typing")
          return !vimEnabled || editor.getOption("keyMap") === "vim-insert";
        return true;
      });
      if (!action) return;
      consume(event);
      if (!event.repeat) invoke(action);
    },
    true,
  );
  $("commands").onclick = () => pick("commands");
  for (const name of ["run", "check", "stop", "kill"])
    CM.Vim.defineEx(name, name, () => invoke(actionById.get(name)));
  CM.Vim.defineEx("write", "w", (cm, params) => {
    if (params.argString || params.line !== undefined)
      return notify("Use :w to save the whole current file.");
    if (cm !== editor) return cm.state.saveNote?.();
    saveCurrentFile();
  });
  for (const name of ["Man", "man"])
    CM.Vim.defineEx(name, name, (cm, params) =>
      manual(params.argString?.trim(), true),
    );

  const collapsed = new Set();
  function contextLabel(a, mode) {
    if (a.locked) return a.context;
    const context = {
      editor: "Editor",
      typing: mode === "vim" ? "Insert" : "Editor",
      overload: "Overload hints",
      line: "Editor",
      global: "Playground",
      reader: "Library reader",
      find: "Editor or Find",
    }[a.scope];
    const normal =
      mode === "vim" &&
      bindings(a, mode).some((k) => vimCommand(k) || sequenceKey.test(k));
    return context + (normal ? " · Vim sequences in Normal" : "");
  }
  function shortcutNote(note) {
    $("settingsNote").textContent = editorPrefs.blocked
      ? "Could not save preferences. Changes last until reload."
      : note ||
        "Select a key to edit it. Locked keys are protected. On Mac, use ⌘ for Ctrl.";
    $("settingsNote").classList.toggle("problem", !!editorPrefs.blocked);
  }
  function textButton(text, label, handler, className) {
    const b = button(label, handler);
    b.className = className;
    b.textContent = text;
    return b;
  }
  function markModified(label, changed) {
    const current = label.querySelector(".modifiedStar");
    if (!changed) return current?.remove();
    if (current) return;
    const star = el("span", "★", "modifiedStar");
    star.title = "Modified from default";
    star.setAttribute("role", "img");
    star.setAttribute("aria-label", star.title);
    label.append(star);
  }
  function renderShortcuts() {
    const { mode } = editorPrefs;
    markModified($("bindingsLabel"), mode !== "standard");
    const options = completionOptions();
    for (const input of $("completionOptions").querySelectorAll("input")) {
      input.checked = options[input.name];
      markModified(
        input.nextElementSibling,
        input.checked !== completionDefaults(mode)[input.name],
      );
    }
    for (const label of $("vimOptions").querySelectorAll("[data-option]")) {
      const name = label.dataset.option;
      markModified(label, vimOptions[name] !== defaultVim[name]);
    }
    const rows = $("shortcuts"),
      top = rows.scrollTop,
      groups = new Map();
    const search = $("keySearch").value.trim(),
      filter = $("keyFilter").value;
    const items = [
      ...actions,
      ...lessons.filter(
        (l) =>
          (l.mode === "both" || l.mode === mode) &&
          (!l.when || l.when(options)),
      ),
    ];
    const matched = (text) => text.toLowerCase().includes(search.toLowerCase());
    for (const a of items) {
      const keys = a.locked ? a.keys : bindings(a, mode);
      const changed = !a.locked && !isDefaultBinding(a, mode, keys);
      const conflict =
        !a.locked && keys.some((k) => conflicts(mode, a, k).length);
      if (
        filter !== "All" &&
        !{
          Protected: a.locked,
          Customizable: !a.locked,
          Modified: changed,
          "No shortcut": !keys.length,
          Conflicts: conflict,
        }[filter]
      )
        continue;
      const context = contextLabel(a, mode);
      const displayed = keys.map(displayKey);
      const aliases = displayed.map((k) => k.replace(/^([^ ]+) /, "$1"));
      if (
        search &&
        !(search.startsWith("=")
          ? keys.includes(search.slice(1)) ||
            displayed.includes(search.slice(1))
          : [
              a.label,
              a.group,
              context,
              a.note || "",
              ...keys,
              ...displayed,
              ...aliases,
            ].some(matched))
      )
        continue;
      if (!groups.has(a.group)) {
        const group = el("details");
        group.open = !!search || filter !== "All" || !collapsed.has(a.group);
        const summary = el("summary", a.group);
        summary.onclick = () =>
          group.open ? collapsed.add(a.group) : collapsed.delete(a.group);
        group.append(summary);
        groups.set(a.group, group);
      }
      const row = el("div", undefined, "shortcutRow");
      row.dataset.action = a.id || "protected";
      const title = el("div", a.label),
        group = el("div", undefined, "keyGroup");
      if (changed) markModified(title, true);
      title.append(
        el(
          "small",
          [
            context,
            a.note,
            a.locked ? "Protected" : "",
            conflict ? "Shortcut conflict" : "",
          ]
            .filter(Boolean)
            .join(" · "),
          conflict ? "problem" : "",
        ),
      );
      if (a.locked) {
        for (const key of displayed) group.append(el("kbd", key));
        group.append(icon("lock"));
      } else {
        displayed.forEach((key, index) => {
          group.append(
            textButton(
              key,
              "Edit shortcut for " + a.label,
              () => record(a, index),
              "binding",
            ),
          );
        });
        const controls = el("span", undefined, "keyActions");
        if (changed && keys.length)
          controls.append(
            textButton(
              "Reset",
              "Reset " + a.label,
              () => resetAction(a),
              "resetKey",
            ),
          );
        controls.append(
          textButton(
            "+",
            "Add shortcut for " + a.label,
            () => record(a),
            "addKey",
          ),
        );
        group.append(controls);
      }
      row.append(title, group);
      groups.get(a.group).append(row);
    }
    rows.replaceChildren(...groups.values());
    if (!groups.size)
      rows.append(el("p", "No matches. Try another key or change the filter."));
    rows.scrollTop = top;
  }
  function showGuide() {
    const { mode } = editorPrefs;
    $("copyKeys").textContent =
      "Copy from " + modeName(mode === "vim" ? "standard" : "vim");
    $("vimOptions").hidden = mode !== "vim";
    const custom = !["\\", " ", ","].includes(vimOptions.leader);
    $("leader").value = custom ? "custom" : vimOptions.leader;
    $("leaderKey").hidden = !custom;
    $("leaderKey").value = custom ? vimOptions.leader : "";
    $("leaderTime").value = vimOptions.timeout;
    $("leaderHelp").checked = vimOptions.hints;
    $("sharedKeys").checked = vimOptions.shared;
    $("shortcuts").scrollTop = 0;
    renderShortcuts();
    shortcutNote();
  }
  function saveKeys(note) {
    overrides.options = vimOptions;
    editorPrefs.save();
    restoreEditorSettings();
    renderShortcuts();
    shortcutNote(note);
  }
  function confirmKeys(title, note, apply, done) {
    $("captureTitle").textContent = title;
    $("captureNote").textContent = note;
    $("captureNote").classList.remove("problem");
    $("retryKey").hidden = $("clearKey").hidden = $("recorded").hidden = true;
    $("applyKey").disabled = false;
    $("applyKey").textContent = apply;
    $("applyKey").onclick = () => {
      $("capture").close();
      done();
    };
    $("capture").onkeydown = null;
    $("capture").showModal();
  }
  function resetAction(a) {
    const { mode } = editorPrefs;
    const keys = defaults(a, mode);
    const other = keys.flatMap((k) => conflicts(mode, a, k));
    const reset = () => {
      for (const b of other)
        assign(
          mode,
          b,
          bindings(b, mode).filter((k) => !keys.some((v) => collides(v, k))),
        );
      delete overrides[mode][a.id];
      saveKeys();
    };
    if (other.length)
      confirmKeys(
        "Restore " + a.label + "?",
        "This will remove conflicting keys from " +
          other.map((b) => b.label).join(", ") +
          ".",
        "Reset",
        reset,
      );
    else reset();
  }
  function record(a, index) {
    const { mode } = editorPrefs;
    const lookup = !a,
      keys = lookup ? [] : bindings(a, mode),
      modal = $("capture");
    const apply = $("applyKey"),
      output = $("recorded"),
      note = $("captureNote");
    let value = "";
    $("captureTitle").textContent = lookup ? "Find a shortcut" : a.label;
    $("retryKey").hidden = output.hidden = false;
    const canRestore = !lookup && !keys.length && defaults(a, mode).length > 0;
    $("clearKey").hidden = index === undefined && !canRestore;
    $("clearKey").textContent = canRestore ? "Restore default" : "Remove";
    function finish(next) {
      modal.close();
      if (lookup) {
        $("keySearch").value = "=" + next;
        $("keyFilter").value = "All";
        renderShortcuts();
        shortcutNote(
          browserReservation(mode, next) ||
            "Exact key lookup. Clear the search to see all shortcuts.",
        );
        return;
      }
      const remaining = keys.filter((k, i) => i !== index);
      if (next) {
        for (const b of conflicts(mode, a, next))
          assign(
            mode,
            b,
            bindings(b, mode).filter((k) => !collides(k, next)),
          );
        remaining.splice(index ?? remaining.length, 0, next);
      }
      assign(mode, a, remaining);
      saveKeys();
    }
    function preview() {
      output.textContent = value ? displayKey(value) : "Press keys…";
      let issue = "";
      if (value && !lookup) {
        issue = reservation(mode, value, a);
        if (keys.some((k, i) => i !== index && collides(k, value)))
          issue = "This action already uses that key or prefix.";
      }
      const other = !lookup && value && !issue ? conflicts(mode, a, value) : [];
      apply.disabled = !value || !!issue;
      apply.textContent = lookup ? "Find" : other.length ? "Reassign" : "Apply";
      note.classList.toggle("problem", !!issue || !!other.length);
      note.textContent =
        issue ||
        (other.length
          ? "Reassigning removes the conflicting shortcut from " +
            other.map((b) => b.label).join(", ") +
            "."
          : lookup
            ? "Record a key or sequence without running it. Esc cancels."
            : "Press a combination" +
              (mode === "vim" ? " or a Normal mode sequence" : "") +
              ". Backspace clears. Esc cancels.");
    }
    $("retryKey").onclick = () => {
      value = "";
      preview();
    };
    $("clearKey").onclick = canRestore
      ? () => {
          modal.close();
          resetAction(a);
        }
      : () => finish("");
    apply.onclick = () => finish(value);
    modal.onkeydown = (e) => {
      if (e.isComposing || e.key === "Tab" || e.key === "Escape") return;
      if (
        e.key === "Enter" &&
        !e.ctrlKey &&
        !e.altKey &&
        !e.metaKey &&
        !e.shiftKey
      ) {
        if (e.target.tagName === "BUTTON") return;
        if (value) {
          e.preventDefault();
          apply.click();
          return;
        }
      }
      const key = keyName(e);
      e.preventDefault();
      e.stopPropagation();
      if (e.repeat || !key) return;
      if (key === "Backspace" && !lookup) {
        if (index !== undefined) finish("");
        else {
          value = "";
          preview();
        }
        return;
      }
      if (
        mode === "vim" &&
        !value &&
        e.key === vimOptions.leader &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey
      )
        value = "Leader ";
      else if (
        key.length === 1 &&
        (value.startsWith("Leader ") || !validChord.test(value))
      )
        value += key;
      else if (value.startsWith(":") && key === "Space") value += " ";
      else value = key;
      preview();
    };
    preview();
    modal.showModal();
    output.focus();
  }
  $("cancelKey").onclick = () => $("capture").close();
  $("keyFilter").onchange = $("keySearch").oninput = () => {
    $("shortcuts").scrollTop = 0;
    renderShortcuts();
    shortcutNote();
  };
  $("lookupKey").onclick = () => record();
  $("resetKeys").onclick = () => {
    const { mode } = editorPrefs;
    confirmKeys(
      "Reset " + modeName(mode) + " shortcuts?",
      "Restore default keys and autocomplete" +
        (mode === "vim" ? " and Vim options" : "") +
        " for this mode.",
      "Reset",
      () => {
        overrides[mode] = {};
        overrides.completion[mode] = {};
        if (mode === "vim") vimOptions = { ...defaultVim };
        saveKeys();
        showGuide();
      },
    );
  };
  $("copyKeys").onclick = () => {
    const { mode } = editorPrefs;
    const from = mode === "vim" ? "standard" : "vim";
    confirmKeys(
      "Copy " + modeName(from) + " shortcuts?",
      "Replace compatible combinations in " +
        modeName(mode) +
        ". Vim sequences and protected keys stay in place. Conflicts are skipped.",
      "Copy",
      () => {
        let copied = 0,
          skipped = 0;
        for (const a of actions) {
          const keys = bindings(a, from).filter((k) => validChord.test(k));
          if (!keys.length) continue;
          const allowed = keys.filter(
            (k) => !reservation(mode, k, a) && !conflicts(mode, a, k).length,
          );
          skipped += keys.length - allowed.length;
          if (!allowed.length) continue;
          copied += allowed.length;
          assign(mode, a, [
            ...bindings(a, mode).filter((k) => !validChord.test(k)),
            ...allowed,
          ]);
        }
        saveKeys(copied + " combinations copied, " + skipped + " skipped.");
      },
    );
  };
  $("leader").onchange = (e) => {
    const custom = e.target.value === "custom";
    $("leaderKey").hidden = !custom;
    if (custom) return $("leaderKey").focus();
    vimOptions.leader = e.target.value;
    saveKeys();
  };
  $("leaderKey").onchange = (e) => {
    if (!validLeader(e.target.value)) {
      showGuide();
      return shortcutNote(
        "Choose a punctuation key such as minus, underscore or backslash.",
      );
    }
    vimOptions.leader = e.target.value;
    saveKeys();
  };
  $("leaderTime").onchange = (e) => {
    if (e.target.checkValidity() && e.target.value)
      vimOptions.timeout = Number(e.target.value);
    e.target.value = vimOptions.timeout;
    saveKeys();
  };
  $("leaderHelp").onchange = (e) => {
    vimOptions.hints = e.target.checked;
    saveKeys();
  };
  $("sharedKeys").onchange = (e) => {
    vimOptions.shared = e.target.checked;
    saveKeys();
  };
  $("completionOptions").onchange = ({ target: { name, checked } }) => {
    const { mode } = editorPrefs,
      options = overrides.completion[mode];
    if (checked === completionDefaults(mode)[name]) delete options[name];
    else options[name] = checked;
    saveKeys();
  };

  // A single set of document decorations serves both keymaps. Bookmarks have
  // zero source length, so edits, yanks, selections and compilation use plain text.
  const inlayDefaults = { enabled: true, ...DEFAULT_INLAY_HINTS };
  const inlayOptions = { ...inlayDefaults };
  for (const name of Object.keys(inlayOptions)) {
    if (typeof editorPrefs.inlays?.[name] === "boolean")
      inlayOptions[name] = editorPrefs.inlays[name];
  }
  const inlayControls = $("inlayOptions");
  function showInlayOptions() {
    for (const input of inlayControls.querySelectorAll("input")) {
      const name = input.name;
      input.checked = inlayOptions[name];
      input.disabled =
        (name !== "enabled" && !inlayOptions.enabled) ||
        ((name === "hideRedundant" || name === "hideSingle") &&
          !inlayOptions.parameters);
      markModified(
        input.nextElementSibling,
        input.checked !== inlayDefaults[name],
      );
    }
  }
  function setInlayOption(name, value) {
    inlayOptions[name] = value;
    // The visibility switch is independent of the chosen hint categories.
    editorPrefs.inlays = Object.fromEntries(
      Object.entries(inlayOptions).filter(([k, v]) => v !== inlayDefaults[k]),
    );
    editorPrefs.save();
    showInlayOptions();
    scheduleInlays(true);
  }
  function toggleInlays() {
    setInlayOption("enabled", !inlayOptions.enabled);
    notify(inlayOptions.enabled ? "Inlay hints on" : "Inlay hints off");
  }
  inlayControls.onchange = ({ target }) => {
    setInlayOption(target.name, target.checked);
    shortcutNote();
  };
  showInlayOptions();

  let inlayTimer,
    inlayRevision = 0,
    inlayTask,
    inlayMarks = [];
  function clearInlays() {
    for (const mark of inlayMarks) mark.clear();
    inlayMarks = [];
  }
  function renderInlays(doc, hints) {
    editor.operation(() => {
      clearInlays();
      for (const {
        position: { line, character: ch },
        label,
        kind,
        tooltip,
      } of hints) {
        if (!label || line >= doc.lineCount() || ch > doc.getLine(line).length)
          continue;
        const widget = el(
          "span",
          label,
          "inlayHint " + (kind === 1 ? "type" : "parameter"),
        );
        widget.title = tooltip?.value || tooltip || label;
        widget.setAttribute("aria-hidden", "true");
        // Keep the caret on the next source character, beyond the label.
        inlayMarks.push(
          doc.setBookmark({ line, ch }, { widget, handleMouseEvents: true }),
        );
      }
    });
  }
  function scheduleInlays(reset = false) {
    clearTimeout(inlayTimer);
    const id = ++inlayRevision,
      doc = editor.getDoc();
    if (reset) editor.operation(clearInlays);
    if (
      language === "rs" ||
      doc !== sourceDoc ||
      loadFailed ||
      !inlayOptions.enabled ||
      !(inlayOptions.types || inlayOptions.parameters || inlayOptions.fields)
    )
      return;
    inlayTimer = setTimeout(
      async () => {
        // Keep at most one background request in flight. Drop intervening edits
        // while a large C++ preamble or the compiler is loading.
        if (compilerTask) await compilerTask;
        if (inlayTask) await inlayTask;
        if (id !== inlayRevision || loadFailed || doc !== editor.getDoc())
          return;
        inlayTask = playground
          .lsp({
            ...buildOptions(),
            method: "inlayHint",
            source: doc.getValue(),
            hints: inlayOptions,
          })
          .catch(() => []);
        const hints = await inlayTask;
        inlayTask = null;
        if (id === inlayRevision && doc === editor.getDoc())
          renderInlays(doc, hints);
      },
      reset ? 100 : 450,
    );
  }
  // CodeMirror normally sticks a right-moving caret to the preceding glyph.
  // At an inlay that would put the cursor before the label instead of the code.
  editor.on("beforeSelectionChange", (cm, selection) => {
    if (!inlayMarks.length || selection.ranges.length !== 1) return;
    const range = selection.ranges[0],
      pos = range.head;
    if (
      pos.sticky !== "before" ||
      !range.empty() ||
      !cm.findMarksAt(pos).some((m) => inlayMarks.includes(m))
    )
      return;
    const caret = CM.Pos(pos.line, pos.ch, "after");
    selection.update([{ anchor: caret, head: caret }]);
  });
  editor.on("swapDoc", () => scheduleInlays(true));
  editor.on("changes", (cm, changes) => {
    if (cm.getDoc() !== sourceDoc) return;
    // Keep the rest of the page still while typing. CodeMirror moves the
    // unaffected bookmarks with their lines until the next complete result.
    cm.operation(() => {
      inlayMarks = inlayMarks.filter((mark) => {
        const at = mark.find();
        if (!at) return false;
        if (
          !changes.some(
            (c) =>
              at.line >= c.from.line &&
              at.line < c.from.line + c.text.length &&
              (at.line > c.from.line || at.ch >= c.from.ch),
          )
        )
          return true;
        mark.clear();
        return false;
      });
    });
    scheduleInlays();
  });

  function restoreEditorSettings() {
    settings.bindings.value = editorPrefs.mode;
    setBindings(editorPrefs.mode === "vim");
    refreshKeymap();
    updateShortcutHints();
    if (language) updateStatusBar();
  }
  $("settingsForm").onsubmit = (e) => {
    e.preventDefault();
    if (e.submitter && document.activeElement !== $("keySearch"))
      $("settings").close();
  };
  settings.bindings.forEach(
    (radio) =>
      (radio.onchange = () => {
        editorPrefs.mode = radio.value;
        editorPrefs.save();
        restoreEditorSettings();
        showGuide();
      }),
  );
  $("doneKeys").onclick = () => $("settings").close();
  $("openSettings").onclick = () => {
    editor.closeHint();
    hideSignature();
    hideHover();
    $("keySearch").value = "";
    $("keyFilter").value = "All";
    showGuide();
    $("settings").showModal();
    $("keySearch").focus();
  };
  $("settings").onclose = () => editor.focus();

  // Command palette, files and diagnostics share filtering and keyboard selection.
  const picker = $("picker"),
    pickerQuery = $("pickerQuery"),
    pickerList = $("pickerList");
  let pickerKind = "",
    choices = [],
    choiceIndex = 0;
  const pickerNames = {
    commands: "Command palette",
    quick: "Quick open",
    line: "Go to line",
    lineIssues: "Problems on this line",
    problems: "Problems",
    language: "Switch language",
    standard: "Switch standard",
    example: "Choose example",
    signals: "Send signal",
  };
  function showingProblems() {
    return pickerKind === "lineIssues" || pickerKind === "problems";
  }
  function problemList() {
    return diagnostics
      .slice()
      .sort(
        (a, b) =>
          a.path.localeCompare(b.path) ||
          a.line - b.line ||
          a.ch - b.ch ||
          a.warning - b.warning,
      );
  }
  function visitIssue(issue) {
    if (!diagnostics.includes(issue)) return;
    if (editor.getDoc() !== issue.doc) openFile(issue.path);
    jumpTo({ line: issue.line, ch: issue.ch });
    notify(issue.message);
  }
  function visitProblem(backwards, errors) {
    const pos = editor.getCursor(),
      issues = problemList().filter((d) => !errors || !d.warning);
    if (backwards) issues.reverse();
    const next = issues.find((d) => {
      const order = d.path.localeCompare(filePath || "") || CM.cmpPos(d, pos);
      return backwards ? order < 0 : order > 0;
    });
    visitIssue(next || issues[0]);
  }
  function pickerItems(query) {
    switch (pickerKind) {
      case "commands":
        return actions
          .filter((a) => a.scope !== "reader" && a.id !== "commands")
          .map((a) => ({
            label: a.label,
            detail: a.group,
            reason: a.unavailable(),
            keys: bindings(a).map(displayKey).join("  "),
            run: () => invoke(a),
          }));
      case "quick":
        return bufferPaths().map((path) => ({
          label: bufferName(path),
          detail: path === activeBuffer() ? "Current file" : "",
          run: () => goToFile(path),
        }));
      case "line": {
        const match = /^(\d+)(?::(\d+))?$/.exec(query);
        if (!match || +match[1] < 1 || +match[1] > editor.lineCount())
          return [];
        const line = Number(match[1]) - 1,
          ch = Math.min(
            editor.getLine(line).length,
            Math.max(0, Number(match[2] || 1) - 1),
          );
        return [
          {
            label: "Line " + (line + 1) + ", column " + (ch + 1),
            detail: editor.getLine(line),
            run: () => jumpTo({ line, ch }),
          },
        ];
      }
      case "problems":
      case "lineIssues": {
        const filter = $("severity").value;
        return problemList()
          .filter(
            (d) =>
              (pickerKind === "problems" ||
                (d.doc === editor.getDoc() &&
                  d.line === editor.getCursor().line)) &&
              (filter === "All" || d.warning === (filter === "Warnings")),
          )
          .map((d) => ({
            label: d.message,
            detail:
              (d.warning ? "Warning" : "Error") +
              " · " +
              (d.path || sourceName()) +
              ":" +
              (d.line + 1) +
              ":" +
              (d.ch + 1),
            run: () => visitIssue(d),
          }));
      }
      case "signals":
        return [...signalMenu.querySelectorAll("button")].map((b) => ({
          label: b.firstChild.textContent,
          detail: b.lastChild.textContent,
          run: () => sendSignal(b.lastChild.textContent),
        }));
      case "language":
        return Object.entries({
          c: "C",
          cpp: "C++",
          zig: "Zig",
          rs: "Rust",
        }).map(([lang, label]) => ({ label, run: () => select(lang) }));
      case "standard": {
        const menu = standards[language];
        return [...menu.options].map((opt) => ({
          label: opt.text,
          run: () => {
            menu.value = opt.value;
            menu.onchange();
          },
        }));
      }
      case "example":
        return Object.keys(samples[language]).map((label) => ({
          label,
          run: () => select(language, label),
        }));
      default:
        return [];
    }
  }
  function scoreMatch(item, query) {
    const label = item.label.toLowerCase(),
      text = [label, item.detail, item.keys].join(" ").toLowerCase();
    if (label.startsWith(query)) return 0;
    if (text.includes(query)) return 1;
    let index = 0,
      gaps = 0;
    for (const char of query) {
      const next = label.indexOf(char, index);
      if (next < 0) return Infinity;
      gaps += next - index;
      index = next + 1;
    }
    return 2 + gaps;
  }
  function choose(index) {
    if (!choices.length) return;
    pickerList.children[choiceIndex]?.setAttribute("aria-selected", "false");
    choiceIndex = (index + choices.length) % choices.length;
    const row = pickerList.children[choiceIndex];
    row.setAttribute("aria-selected", "true");
    pickerQuery.setAttribute("aria-activedescendant", row.id);
    row.scrollIntoView({ block: "nearest" });
  }
  function acceptChoice(index) {
    const item = choices[index];
    if (!item || item.reason) return;
    picker.close();
    item.run();
  }
  function renderPicker() {
    const query = pickerQuery.value.trim().toLowerCase();
    choices = pickerItems(query);
    if (query && pickerKind !== "line") {
      for (const item of choices) item.score = scoreMatch(item, query);
      choices = choices
        .filter((a) => Number.isFinite(a.score))
        .sort((a, b) => a.score - b.score);
    }
    pickerList.replaceChildren();
    pickerQuery.removeAttribute("aria-activedescendant");
    choices.forEach(({ label, detail, keys, reason }, i) => {
      const row = button(label, () => acceptChoice(i));
      row.id = "choice" + i;
      row.setAttribute("role", "option");
      row.setAttribute("aria-selected", "false");
      row.tabIndex = -1;
      row.disabled = !!reason;
      const name = el("span", label);
      if (detail || reason) name.append(el("small", reason || detail));
      row.append(name);
      if (keys) row.append(el("kbd", keys));
      pickerList.append(row);
    });
    if (!choices.length)
      pickerList.append(
        el(
          "p",
          pickerKind === "line"
            ? "Enter a line from 1 to " + editor.lineCount() + "."
            : showingProblems()
              ? "No matching problems."
              : "No results.",
        ),
      );
    choose(
      Math.max(
        0,
        choices.findIndex((a) => !a.reason),
      ),
    );
  }
  function pick(kind) {
    pickerKind = kind;
    editor.closeHint();
    hideHover();
    $("pickerTitle").textContent = pickerNames[kind];
    $("severity").hidden = !showingProblems();
    $("severity").value = "All";
    pickerQuery.hidden = showingProblems();
    pickerQuery.value = "";
    pickerQuery.placeholder =
      kind === "line"
        ? "Line or line:column"
        : kind === "quick"
          ? "Search by file name or path…"
          : "Type to filter…";
    $("pickerHelp").textContent =
      "↑ ↓" +
      (showingProblems() && vimEnabled ? " or j k" : "") +
      " to move  ·  Enter to choose  ·  Esc to close";
    pickerList.tabIndex = showingProblems() ? 0 : -1;
    picker.showModal();
    (showingProblems() ? pickerList : pickerQuery).focus();
    renderPicker();
  }
  function refreshProblems() {
    if (picker.open && showingProblems()) renderPicker();
  }
  $("closePicker").onclick = () => picker.close();
  $("severity").onchange = pickerQuery.oninput = renderPicker;
  picker.onkeydown = (e) => {
    if (
      e.isComposing ||
      e.target === $("severity") ||
      e.target === $("closePicker")
    )
      return;
    const vim = showingProblems() && vimEnabled;
    if (e.key === "ArrowDown" || (vim && e.key === "j"))
      choose(choiceIndex + 1);
    else if (e.key === "ArrowUp" || (vim && e.key === "k"))
      choose(choiceIndex - 1);
    else if (e.key === "Enter") acceptChoice(choiceIndex);
    else if (e.key === "Escape") picker.close();
    else return;
    e.preventDefault();
  };
  function focusPanel(id) {
    workspace.classList.remove("open");
    if (id === "editor") return editor.focus();
    showPanels(true);
    if (id === "build" || id === "output")
      selectConsole(id === "build" ? build : output);
    if (id === "programArgs" || id === "stdin") selectInput($(id));
    $(id).focus();
  }
  function focusTree() {
    if ($("tree").contains(document.activeElement)) {
      workspace.classList.remove("open");
      workspace.classList.add("closed");
      return editor.focus();
    }
    if (mobile.matches) workspace.classList.add("open");
    else workspace.classList.remove("closed");
    (fileRows.get(activeBuffer()) || fileRows.get("")).item.focus();
  }
  let treePrefix = 0;
  $("tree").addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
    const entries = [...fileRows],
      i = entries.findIndex(([, entry]) => entry.item === e.target);
    if (i < 0) return;
    const [path, { item, row, folder }] = entries[i];
    const focus = (index) => entries[index]?.[1].item.focus();
    let key = e.key;
    if (vimEnabled) {
      if (key === "g") {
        if (performance.now() > treePrefix) {
          treePrefix = performance.now() + vimOptions.timeout;
          return;
        }
        key = "Home";
      }
      treePrefix = 0;
      key =
        {
          h: "ArrowLeft",
          j: "ArrowDown",
          k: "ArrowUp",
          l: "ArrowRight",
          G: "End",
        }[key] || key;
    }
    switch (key) {
      case "ArrowUp":
        focus(i - 1);
        break;
      case "ArrowDown":
        focus(i + 1);
        break;
      case "Home":
        focus(0);
        break;
      case "End":
        focus(entries.length - 1);
        break;
      case "ArrowLeft":
        if (folder && expanded.has(path)) item.click();
        else if (parent(path)) fileRows.get(parent(path))?.item.focus();
        break;
      case "ArrowRight":
        if (folder && !expanded.has(path)) item.click();
        else if (folder && entries[i + 1] && parent(entries[i + 1][0]) === path)
          focus(i + 1);
        break;
      case "Enter":
        folder ? item.click() : goToFile(path);
        break;
      case "Escape":
        focusPanel("editor");
        break;
      case "F2":
        if (path && !busy) rename(path);
        break;
      case "F10":
        if (!e.shiftKey) return;
        showMenu(row.lastElementChild, path);
        break;
      default:
        return;
    }
    consume(e);
  });
  function editLines(direction) {
    if (editor.listSelections().length !== 1)
      return notify("Select a single range of lines.");
    const { anchor, head } = editor.listSelections()[0];
    const from = editor.getCursor("from"),
      to = editor.getCursor("to");
    const first = from.line,
      last = to.line - (to.line > first && !to.ch ? 1 : 0);
    const end = (line) => ({ line, ch: editor.getLine(line).length });
    editor.operation(() => {
      if (!direction && editor.somethingSelected()) {
        const text = editor.getSelection(),
          start = editor.indexFromPos(to);
        editor.replaceRange(text, to);
        editor.setSelection(to, editor.posFromIndex(start + text.length));
        return;
      }
      const start = first + Math.min(direction, 0),
        stop = last + Math.max(direction, 0);
      if (start < 0 || stop >= editor.lineCount()) return;
      const lines = editor
        .getRange({ line: start, ch: 0 }, end(stop))
        .split("\n");
      if (direction < 0) lines.push(lines.shift());
      else if (direction > 0) lines.unshift(lines.pop());
      else lines.push(lines[0]);
      editor.replaceRange(lines.join("\n"), { line: start, ch: 0 }, end(stop));
      const shift = (pos) =>
        pos.line + (direction || 1) >= editor.lineCount()
          ? end(editor.lastLine())
          : { line: pos.line + (direction || 1), ch: pos.ch };
      editor.setSelection(shift(anchor), shift(head));
    });
  }
  // Ex edits, including :substitute, can run outside CodeMirror's key handler.
  editor.on("beforeChange", (cm, change) => {
    if (cm.getOption("readOnly")) change.cancel();
  });

  editor.on("renderLine", (cm, line, pre) => {
    if (cm.getMode().name !== "source") return;
    const width = cm.getOption("tabSize"),
      indent = CM.countColumn(line.text, null, width);
    if (indent >= width) {
      pre.classList.add("guides");
      pre.style.setProperty(
        "--indent",
        Math.floor(indent / width) * width + "ch",
      );
    }
  });
  editor.on("inputRead", (cm, change) => {
    if (vimEnabled && cm.getOption("keyMap") !== "vim-insert") return;
    if (
      change.origin !== "+input" ||
      binary ||
      library ||
      (filePath && !projectSource(filePath))
    )
      return;
    const cur = cm.getCursor(),
      before = cm.getLine(cur.line).slice(0, cur.ch);
    if (/string|comment/.test(cm.getTokenTypeAt(cur))) return;
    if ((language === "zig" ? /[.@]$/ : /(?:\.|->|::)$/).test(before))
      cm.closeHint();
    // Keep Tab available for the next field when replacing an identifier.
    // Inside a statement body the usual suggestions are useful again.
    else if (
      (activeSnippet && !activeSnippet.body) ||
      cm.state.completionActive ||
      !/(?:\w{2}|@|std::|std(?:\.\w+)*\.)$/.test(before)
    )
      return;
    cm.showHint();
  });
  function position() {
    const { line, ch } = editor.getCursor();
    $("position").textContent = "Ln " + (line + 1) + ", Col " + (ch + 1);
  }
  editor.on("cursorActivity", position);
  new ResizeObserver(() => editor.refresh()).observe($("editor"));

  // Return to the exact editable file or read-only library view.
  const jumps = [],
    futureJumps = [];
  function currentLocation(pos = editor.getCursor()) {
    const { left, top } = library?.web?.position() ?? editor.getScrollInfo();
    return { library, path: filePath, pos, left, top };
  }
  function canNavigate(dir) {
    return (dir < 0 ? jumps : futureJumps).length > 0;
  }
  let navigationId = 0;
  async function definitionAt(pos, resolved) {
    if (!canQuery()) return;
    editor.closeHint();
    hideHover();
    const id = ++navigationId,
      version = revision;
    const current = () => id === navigationId && version === revision;
    try {
      const target = resolved ?? (await languageQuery("definition", pos));
      if (!current()) return;
      if (!target) return notify("No definition found.");
      futureJumps.length = 0;
      jumps.push(currentLocation(pos));
      if (jumps.length > 12) jumps.shift();
      if (target.source === undefined) {
        const path = target.path || "";
        if (path && !(lookup(path) instanceof Uint8Array))
          return notify("File no longer available.");
        if (filePath !== path) openFile(path);
      } else if (library?.uri !== target.uri) {
        const path = target.uri.replace(
          /^file:\/\/\/(?:lib|usr\/include)\//,
          "",
        );
        openFile("", false, {
          uri: target.uri,
          path: decodeURIComponent(path),
          doc: new CM.Doc(target.source, modes[language]),
        });
      }
      jumpTo(cmPosition(target.range.start));
    } catch (error) {
      if (current()) notify("Definition unavailable. " + error.message);
    }
  }
  function navigate(dir) {
    if (!canNavigate(dir)) return;
    const [from, to] = dir < 0 ? [jumps, futureJumps] : [futureJumps, jumps];
    to.push(currentLocation());
    const previous = from.pop();
    openFile(previous.path || "", false, previous.library);
    if (library?.web) {
      editor.setCursor(previous.pos);
      library.web.restore(previous);
      editor.focus();
      return;
    }
    jumpTo(previous.pos);
    editor.scrollTo(previous.left, previous.top);
  }

  const hoverPopup = $("symbolHover");
  function placePopup(popup, pos) {
    popup.hidden = false;
    const rect = editor.charCoords(pos, "window");
    const { offsetWidth: w, offsetHeight: h } = popup;
    let left = Math.max(6, Math.min(innerWidth - w - 6, rect.left - 12));
    let top = Math.max(
      6,
      rect.top >= h + 10
        ? rect.top - h - 4
        : Math.min(innerHeight - h - 6, rect.bottom + 4),
    );
    // Keep the completion list clickable when both panels need the same side.
    const menu =
      editor.state.completionActive?.widget?.hints?.getBoundingClientRect();
    if (
      menu &&
      top < menu.bottom &&
      top + h > menu.top &&
      left < menu.right &&
      left + w > menu.left
    ) {
      if (menu.right + w + 10 <= innerWidth) left = menu.right + 4;
      else if (menu.left >= w + 10) left = menu.left - w - 4;
      else if (menu.bottom + h + 10 <= innerHeight) top = menu.bottom + 4;
      else if (menu.top >= h + 10) top = menu.top - h - 4;
    }
    popup.style.left = left + "px";
    popup.style.top = top + "px";
  }

  const signaturePopup = $("signatureHelp"),
    signatureText = $("signatureText"),
    overloads = $("overloads");
  const signatureDocs = $("signatureDocs");
  // Library articles and manuals share the same read-only CodeMirror
  // documents. Searches use the active collection, independently of Find.
  const reader = $("manBar"),
    refQuery = $("refQuery"),
    refResults = $("refResults");
  const docTabs = new Map();
  let docRequest = 0,
    searchId = 0,
    searchTimer,
    results = [],
    highlight = 0;
  const editionName = () =>
    standards[language].value === "c2y"
      ? "C2y"
      : standards[language].value.toUpperCase();
  const contextId = () =>
    language === "rs"
      ? "rs"
      : language === "zig"
        ? "zig"
        : language + "/" + standards[language].value;
  const tabId = (collection, key) =>
    JSON.stringify([
      collection === "man" ? null : contextId(),
      collection,
      key,
    ]);
  const inContext = (tab) =>
    !!tab.book ||
    !!tab.manual ||
    (tab.context ? tab.context === contextId() : !!standards[language]);

  function updateArticleButtons() {
    $("refBack").disabled = !canNavigate(-1);
    $("refForward").disabled = !canNavigate(1);
  }
  $("refBack").onclick = () => navigate(-1);
  $("refForward").onclick = () => navigate(1);
  function zigDocName(pos) {
    const line = editor.getLine(pos.line);
    return (
      (line.slice(0, pos.ch).match(/[\w.]+$/)?.[0] ?? "") +
      (line.slice(pos.ch).match(/^\w+/)?.[0] ?? "")
    );
  }
  // ZLS has no declaration for language keywords. Use CodeMirror's token
  // classification so the same words inside comments and strings stay inert.
  const zigKeywordsWithDocs = {
    const: "Variables",
    var: "Variables",
    fn: "Functions",
    return: "Functions",
    pub: "Namespace",
    anytype: "Function-Parameter-Type-Inference",
    test: "Zig-Test",
    threadlocal: "Thread-Local-Variables",
    align: "Alignment",
    asm: "Assembly",
    error: "Errors",
    orelse: "Optionals",
    else: "if",
    packed: "packed-struct",
    inline: "inline-fn",
    extern: "C",
    export: "Exporting-a-C-Library",
  };
  function zigKeyword(pos) {
    const token = editor.getTokenAt(
      CM.Pos(pos.line, Math.min(editor.getLine(pos.line).length, pos.ch + 1)),
    );
    if (token.type !== "keyword") return;
    const name = token.string;
    const id =
      zigKeywordsWithDocs[name] ??
      (/^(try|catch|defer|errdefer|comptime|struct|union|enum|opaque|if|switch|for|while|volatile|unreachable|allowzero)$/.test(
        name,
      )
        ? name
        : null);
    if (id)
      return {
        contents: { value: name },
        languageRefs: [{ id, title: name }],
        keyword: true,
      };
  }
  async function manual(name = "", preferMan = false) {
    if (language === "rs") return openManual(name);
    if (language === "zig") {
      const term = name || zigDocName(editor.getCursor());
      if (!name && canQuery()) {
        const doc = editor.getDoc(),
          version = revision;
        let hover;
        const pos = editor.getCursor();
        try {
          hover = zigKeyword(pos) ?? (await languageQuery("hover", pos));
        } catch {}
        if (
          doc !== editor.getDoc() ||
          version !== revision ||
          document.querySelector("dialog[open]")
        )
          return;
        if (hover?.stdKey) return openReference({ key: hover.stdKey });
        if (hover?.languageRefs?.length)
          return openLanguageTopic(hover.languageRefs[0].id);
      }
      if (term === "std" || term.startsWith("std."))
        return openReference({ key: term });
      return openReference(undefined, term.split(".").at(-1));
    }
    const section = /^(\d\w*)\s+(\S+)$/.exec(name);
    if (section) return openDoc("man", section[2] + "(" + section[1] + ")");
    if (name)
      return openDoc(name.startsWith("std::") ? "library" : "man", name);
    const cursor = editor.getCursor(),
      doc = editor.getDoc(),
      version = revision;
    const word = editor.findWordAt(cursor);
    const fallback = editor.getRange(word.anchor, word.head).trim();
    let hover;
    if (canQuery()) {
      try {
        hover = await languageQuery("hover", cursor);
      } catch {}
    }
    if (
      doc !== editor.getDoc() ||
      version !== revision ||
      document.querySelector("dialog[open]")
    )
      return;
    const selected = hover?.reference,
      manual =
        selected?.manual || hover?.references?.find((r) => r.manual)?.manual;
    if (preferMan && (manual || fallback))
      return openDoc("man", manual || fallback);
    if (selected) return openReference(selected);
    if (manual) return openDoc("man", manual);
    openReference(undefined, fallback);
  }
  function editionNote(item) {
    const line = el("p", undefined, "editionNote");
    if (item.header && item.key !== "<" + item.header + ">")
      line.append(el("code", "<" + item.header + ">"));
    if (item.origin) line.append(el("span", item.origin, "apiOrigin"));
    const detail = item.origin
      ? item.note?.replace(item.origin + ".", "").trim()
      : item.note;
    if (detail) line.append(el("span", detail, "apiDetail"));
    return line;
  }

  function indexPage(collection, names) {
    const key =
      collection === "man" ? "Linux man pages" : editionName() + " reference";
    const lines = [
      key,
      "  " +
        names.length.toLocaleString("en") +
        " entries. Use Find to search this page or select a name to open it.",
    ];
    const styles = [[0, "heading"]],
      links = [],
      indexSections = [];
    const compare = new Intl.Collator("en", { sensitivity: "base" }).compare;
    // Keep the std:: namespace first and group it by the letter after std::.
    const qualified = new Map(),
      globals = new Map();
    for (const name of names) {
      const groups = name.startsWith("std::") ? qualified : globals;
      const letter = name[groups === qualified ? 5 : 0].toUpperCase();
      if (!groups.has(letter)) groups.set(letter, []);
      groups.get(letter).push(name);
    }
    for (const groups of [qualified, globals]) {
      if (!groups.size) continue;
      const prefix = groups === qualified ? "std::" : "",
        targets = new Map();
      indexSections.push({ prefix, targets });
      for (const letter of [...groups.keys()].sort()) {
        lines.push("");
        targets.set(letter, lines.length);
        styles.push([lines.length, "heading"]);
        lines.push(prefix + letter);
        let row = "";
        for (const name of groups.get(letter).sort(compare)) {
          // Four columns, with longer names spanning as many as they need.
          const column = 2 + Math.ceil(row.length / 21) * 21;
          if (row && column + name.length > 86) {
            lines.push(row);
            row = "";
          }
          row = row ? row.padEnd(column) : "  ";
          links.push([lines.length, row.length, name]);
          row += name;
        }
        lines.push(row);
      }
    }
    return {
      key,
      index: true,
      text: lines.join("\n"),
      styles,
      links,
      indexSections,
    };
  }
  function indexLetters(sections) {
    const nav = el("nav", undefined, "indexLetters");
    nav.setAttribute("aria-label", "Jump to index section");
    nav.onkeydown = (event) => {
      if (event.key === "Escape") {
        consume(event);
        editor.focus();
      }
    };
    for (const { prefix, targets } of sections) {
      if (sections.length > 1) nav.append(el("span", prefix || "Global"));
      const row = el("div");
      // Keep missing letters in place and include extra headings such as _.
      for (const letter of new Set([
        ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ",
        ...targets.keys(),
      ])) {
        const line = targets.get(letter),
          name = prefix + letter;
        const link = button(
          line === undefined ? "No entries for " + name : "Jump to " + name,
          () => {
            rememberArticle();
            jumpTo({ line, ch: 0 });
            editor.scrollTo(0, editor.heightAtLine(line, "local") - 12);
          },
        );
        link.textContent = letter;
        link.disabled = line === undefined;
        row.append(link);
      }
      nav.append(row);
    }
    return nav;
  }
  // The manual is the only visible document. Each paragraph, heading, table
  // cell and line of example code maps to a line of CodeMirror's Vim buffer.
  // Ranges preserve inline markup, including syntax-colored spans within code.
  function manualText(main) {
    const lines = [],
      runs = [],
      byNode = new WeakMap();
    let text = "",
      parts = [];
    function flush(force = false) {
      if (!force && !text.trim()) {
        text = "";
        parts = [];
        return;
      }
      lines.push(text.trimEnd());
      runs.push(parts);
      text = "";
      parts = [];
    }
    function visit(node, pre = false) {
      if (node.nodeType === Node.TEXT_NODE) {
        if (!pre) node.data = node.data.replace(/\s+/g, " ");
        let offset = 0;
        const records = [];
        for (let piece of node.data.split("\n")) {
          if (offset) flush(true);
          const skip =
            !pre && (!text || text.endsWith(" ")) && piece.startsWith(" ")
              ? 1
              : 0;
          const span = {
            node,
            line: lines.length,
            ch: text.length,
            start: offset + skip,
            end: offset + piece.length,
          };
          records.push(span);
          if (piece.length > skip || pre) parts.push(span);
          text += piece.slice(skip);
          offset += piece.length + 1;
        }
        byNode.set(node, records);
        return;
      }
      if (node.nodeType !== Node.ELEMENT_NODE || node.classList.contains("hdr"))
        return;
      const block =
        /^(H[1-6]|P|LI|UL|OL|DT|DD|PRE|FIGCAPTION|CAPTION|TH|TD|ASIDE|BR)$/.test(
          node.tagName,
        );
      if (block) flush();
      if (node.id) node.dataset.line = lines.length;
      for (const child of node.childNodes)
        visit(child, pre || node.tagName === "PRE");
      if (block) flush();
    }
    visit(main);
    flush();
    function point({ line, ch }, end = false) {
      const row = runs[line];
      const part =
        row.find((r) => ch < r.ch + r.end - r.start + (end ? 1 : 0)) ??
        row.at(-1);
      return [part.node, Math.min(part.end, part.start + ch - part.ch)];
    }
    function range(a, b) {
      const r = document.createRange();
      r.setStart(...point(a));
      r.setEnd(...point(b, true));
      return r;
    }
    function position(node, offset) {
      const part = byNode.get(node)?.find((r) => offset <= r.end);
      if (part)
        return CM.Pos(part.line, part.ch + Math.max(0, offset - part.start));
    }
    return { text: lines.join("\n"), point, position, range };
  }
  // Autodoc renders both local comments and standard library documentation.
  // Only copy formatting nodes. User-authored comments cannot create actions,
  // navigation targets, embedded media, or attributes in the editor.
  function zigMarkup(html) {
    const template = el("template");
    template.innerHTML = html;
    for (const node of template.content.querySelectorAll("*")) {
      if (
        !/^(P|PRE|CODE|STRONG|EM|UL|OL|LI|TABLE|THEAD|TBODY|TH|TR|TD|H[1-6]|HR|BR|BLOCKQUOTE)$/.test(
          node.tagName,
        )
      ) {
        node.replaceWith(document.createTextNode(node.textContent));
        continue;
      }
      for (const attr of Array.from(node.attributes)) {
        if (node.tagName !== "OL" || attr.name !== "start")
          node.removeAttribute(attr.name);
      }
    }
    return template.content;
  }
  function zigSummary(text) {
    if (!text) return "";
    const first = text
      .trim()
      .split(/\n\s*\n|\n\s*(?:[-*] |\x60{3})/, 1)[0]
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/\x60([^\x60]+)\x60|\*\*(.+?)\*\*/g, "$1$2")
      .replace(/\s+/g, " ");
    return first.length > 230
      ? first.slice(0, 227).replace(/\s+\S*$/, "") + "…"
      : first;
  }
  function referenceCode(text, spec, render) {
    const pre = el("pre", undefined, "prototype");
    const mode = CM.getMode(editor.options, spec),
      state = CM.startState(mode);
    for (const [i, line] of text.split("\n").entries()) {
      if (i) pre.append("\n");
      const stream = new CM.StringStream(line, 4);
      while (!stream.eol()) {
        stream.start = stream.pos;
        const style = mode.token(stream, state);
        if (stream.pos === stream.start) stream.next();
        pre.append(render(stream.current(), style));
      }
    }
    return pre;
  }
  function zigCode(text, popup = false, reference) {
    const tokens = {
      keyword: "kw",
      string: "str",
      def: "fn",
      function: "fn",
      atom: "null",
      number: "number",
      type: "type",
      comment: "comment",
      builtin: "builtin",
    };
    return referenceCode(text, zigMode, (word, style) => {
      const cls = popup
        ? style && "cm-" + style
        : tokens[style] && "tok-" + tokens[style];
      const node = cls ? el("span", word, cls) : word;
      const linked =
        reference &&
        (style === "builtin" ||
          style === "type" ||
          (style === "variable" && /^[A-Z]/.test(word))) &&
        reference(word, node);
      return linked || node;
    });
  }
  function outline(nav, main) {
    const toc = el("ul");
    nav.append(el("h2", "Contents"), toc);
    return function section(title, sub = false, label = title) {
      const heading = el(sub ? "h3" : "h2", title),
        item = el("li"),
        anchor = el("a", label);
      heading.id = "section-" + toc.childElementCount;
      anchor.href = "#" + heading.id;
      if (sub) item.className = "sub";
      item.append(anchor);
      toc.append(item);
      main.append(heading);
      return heading;
    };
  }
  function articleLink(key, path) {
    const link = el("a", key, "man-link");
    link.href = path ? "#library" : "#man";
    if (path) link.dataset.path = path;
    link.dataset.doc = key;
    link.title = "Open " + key;
    return link;
  }
  // All Linux content is data, including examples containing HTML or URLs.
  // Only names resolved against the offline index become links.
  function linuxPage(page, main, section) {
    function fill(node, { text, spans }) {
      let start = 0;
      for (const [from, to, style] of spans) {
        if (from > start) node.append(text.slice(start, from));
        const part = text.slice(from, to);
        node.append(
          style === "link"
            ? articleLink(part)
            : el(
                style === "bold" ? "b" : style === "italic" ? "i" : "code",
                part,
              ),
        );
        start = to;
      }
      if (start < text.length) node.append(text.slice(start));
      return node;
    }
    const { blocks } = page;
    let pre, marker, list;
    for (let i = 0; i < blocks.length; i++) {
      const block = blocks[i];
      const { kind, text } = block;
      if (kind !== "label") list = null;
      if (kind === "code") {
        if (!pre) {
          pre = el("pre");
          main.append(pre);
        } else pre.append("\n");
        fill(pre, block);
        continue;
      }
      pre = null;
      if (kind === "heading" || kind === "subheading") {
        const heading = section(text, kind === "subheading");
        if (/^(NAME|LIBRARY)$/i.test(text)) heading.className = "summary";
      } else if (kind === "label") {
        // Keep aliases and all the indented paragraphs of a definition together.
        const terms = el("dt"),
          description = el("dd");
        terms.append(fill(el("span", undefined, "term"), block));
        while (blocks[i + 1]?.continuation) {
          terms.append(" ", fill(el("span", undefined, "term"), blocks[++i]));
        }
        while (
          blocks[i + 1]?.kind === "paragraph" &&
          blocks[i + 1].indent &&
          blocks[i + 1].depth === block.depth
        ) {
          description.append(fill(el("p"), blocks[++i]));
        }
        if (!description.childElementCount) {
          // A label can also introduce a nested list or an example.
          const label = el("p", undefined, "lead");
          label.append(...terms.childNodes);
          main.append(label);
          list = null;
          continue;
        }
        if (!list) {
          list = el("dl", undefined, "definitions");
          main.append(list);
        }
        const row = el("div");
        if (terms.childElementCount === 1 && text.length > 24)
          row.className = "long";
        row.append(terms, description);
        list.append(row);
      } else if (kind === "table") {
        const wrap = el("div", undefined, "table-wrapper"),
          table = el("table");
        for (const [i, row] of block.rows.entries()) {
          const tr = el("tr");
          for (const cell of row)
            tr.append(fill(el(!i && block.header ? "th" : "td"), cell));
          table.append(tr);
        }
        wrap.append(table);
        main.append(wrap);
      } else if (kind === "marker") {
        marker = fill(el("span", undefined, "marker"), block);
        continue;
      } else {
        const p = el("p");
        if (marker) p.append(marker, " ");
        if (block.indent || block.depth) p.className = "indented";
        main.append(fill(p, block));
      }
      marker = null;
    }
  }
  function libraryPage(page, main, section) {
    const code = (text) =>
      referenceCode(text, modes[language], (word, style) =>
        style ? el("span", word, "cm-" + style) : word,
      );
    const markers = new Map();
    function numberLink(text, destination, n) {
      const link = el("a", text);
      link.href = "#" + destination + "-" + n;
      link.title = "Jump to " + destination + " " + n;
      link.setAttribute("aria-label", link.title);
      return link;
    }
    function declarationNumbers(label) {
      const numbers = [];
      for (const part of label.split(",")) {
        const [first, last = first] = part.split(/[-–]/).map(Number);
        if (first > last) return;
        for (let n = first; n <= last; n++) {
          if (!markers.has(n)) return;
          numbers.push(n);
        }
      }
      return numbers;
    }
    // Give every member of a group like 5–8) or 2,4) its own round trip.
    // Inline references such as "Same as (1)" only link to declarations.
    function description(p, line) {
      let offset = 0;
      for (const match of line.matchAll(
        /(?:^|(?<![\w:])\()(\d+(?:[-–]\d+)?(?:, *\d+(?:[-–]\d+)?)*) *\)/g,
      )) {
        const numbers = declarationNumbers(match[1]);
        if (!numbers) continue;
        const leading = match.index === 0,
          label = el(leading ? "b" : "span", undefined, "ordinal");
        if (match[0].startsWith("(")) label.append("(");
        for (const [i, n] of numbers.entries()) {
          if (i) label.append(", ");
          const link = numberLink(
            String(n) + (i === numbers.length - 1 ? ")" : ""),
            "declaration",
            n,
          );
          const rows = markers.get(n);
          if (leading && !rows[0].firstElementChild) {
            link.id = "description-" + n;
            for (const row of rows)
              row.replaceChildren(numberLink(n + ")", "description", n));
          }
          label.append(link);
        }
        p.append(line.slice(offset, match.index), label);
        offset = match.index + match[0].length;
      }
      if (offset) p.append(line.slice(offset));
    }
    function prose(text, parent = main, linkNumbers = false) {
      for (const line of text.split("\n")) {
        const p = el("p");
        if (linkNumbers) description(p, line);
        if (!p.hasChildNodes()) {
          const number = /^\d+(?:[-–, ]+\d+)*\) /.exec(line)?.[0];
          if (number)
            p.append(el("b", number, "ordinal"), line.slice(number.length));
          else p.textContent = line;
        }
        parent.append(p);
      }
    }
    if (page.header)
      main.append(el("p", "#include <" + page.header + ">", "include"));
    if (page.note)
      main.append(
        el("p", page.note, page.available ? "edition" : "unavailable"),
      );
    const groups = page.declarationGroups;
    const selected = new Set(page.decl.map((row) => row[0]));
    function declarations(title, rows) {
      if (!rows.length) return;
      section(title);
      const list = el("div", undefined, "declarations");
      const shared = groups && rows.some((row) => !selected.has(row[0]));
      for (const [decl, , , tags, , number] of rows) {
        const row = el("div");
        if (shared && selected.has(decl)) row.className = "selected";
        if (number) {
          const marker = el("p", number + ")", "ordinal");
          if (!markers.has(number)) {
            markers.set(number, []);
            marker.id = "declaration-" + number;
          }
          markers.get(number).push(marker);
          row.append(marker);
        }
        row.append(code(decl));
        if (tags) row.append(el("p", tags, "revision"));
        list.append(row);
      }
      main.append(list);
    }
    const current = groups?.current ?? (page.available ? page.decl : []);
    const other = groups?.other ?? (page.available ? [] : page.decl);
    declarations(
      page.posix
        ? "PLAYGROUND DECLARATION"
        : "DECLARATIONS IN " + page.standard,
      current,
    );
    declarations(
      current.length ? "OTHER EDITIONS" : "DECLARATIONS IN OTHER EDITIONS",
      other,
    );
    if (page.description) {
      section("DESCRIPTION");
      prose(page.description, main, markers.size > 0);
    }
    if (page.members?.length) {
      section("LIBRARY ENTRIES");
      const list = el("ul", undefined, "headerMembers");
      for (const { key, path } of page.members) {
        const item = el("li");
        item.append(articleLink(key, path));
        list.append(item);
      }
      main.append(list);
    }
    if (page.synopsis) {
      section("SYNOPSIS");
      prose(
        "This cppreference synopsis can include declarations from other editions.",
      );
      main.append(el("pre", page.synopsis));
    }
    if (page.params?.length) {
      section("PARAMETERS");
      const params = el("dl");
      for (const [key, note] of page.params) {
        const dd = el("dd");
        prose(note, dd);
        params.append(el("dt", key), dd);
      }
      main.append(params);
    }
    for (const name of [
      "return value",
      "complexity",
      "exceptions",
      "error handling",
      "notes",
    ]) {
      if (page[name]) {
        section(name.toUpperCase());
        prose(page[name]);
      }
    }
    section("REFERENCE");
    if (page.standard === "C2y")
      prose(
        "C2y uses the C23 reference until newer documentation is available.",
      );
    if (page.standard === "C++26")
      prose("Coverage of draft C++26 features is partial.");
    prose(
      "Availability in the playground depends on the WASI headers and runtime.",
    );
    if (page.posix) prose(page.credit);
    if (page.manual) {
      const related = el("p", "Linux manual ");
      related.append(articleLink(page.manual));
      main.append(related);
    }
  }
  function cPage(page, layout) {
    const nav = el("nav"),
      main = el("main");
    main.id = "contents";
    const add = outline(nav, main);
    function section(title, sub = false) {
      const label = title.startsWith("DECLARATIONS IN ")
        ? "Declarations"
        : sub
          ? title
          : title.charAt(0) + title.slice(1).toLowerCase();
      return add(title, sub, label);
    }
    main.append(el("h1", page.key));
    if (page.path === "man") linuxPage(page, main, section);
    else libraryPage(page, main, section);
    layout.append(nav, main);
  }
  function stdPage(page, layout) {
    const nav = el("nav"),
      main = el("main");
    main.id = "contents";
    const parts = page.key.split("."),
      leaf = parts.pop();
    function link(key, label) {
      const node = el("a", undefined, "man-link");
      node.append(label);
      node.href = "#std";
      node.dataset.doc = key;
      node.title = key;
      return node;
    }
    const targets = new Map(page.codeLinks);
    function reference(word, label) {
      const target = targets.get(word);
      if (!target) return;
      if (!target.startsWith("#")) return link(target, label);
      const node = el("a");
      node.href = target;
      node.dataset.topic = target.slice(1);
      node.title = "Zig language reference · " + word;
      node.append(label);
      return node;
    }
    const code = (text) => zigCode(text, false, reference);
    const section = outline(nav, main);
    if (page.index) {
      main.append(
        el("h1", "Zig Standard Library"),
        el(
          "p",
          "Zig " +
            page.version +
            " · " +
            page.count.toLocaleString("en") +
            " public names",
          "meta",
        ),
        el(
          "p",
          "Browse declarations by category or search by name. This reference includes APIs for all Zig targets.",
        ),
      );
    } else {
      const trail = el("p", undefined, "trail");
      for (const [i, part] of parts.entries()) {
        trail.append(link(parts.slice(0, i + 1).join("."), part), " / ");
      }
      trail.append(leaf);
      main.append(trail, el("h1", leaf), ...page.prototypes.map(code));
      if (page.documentationHtml)
        main.append(zigMarkup(page.documentationHtml));
      else if (page.description) main.append(el("p", page.description));
    }
    if (page.fields.length) {
      section("Fields");
      const list = el("dl", undefined, "fields");
      for (const field of page.fields) {
        const term = el("dt");
        term.append(code(field.label));
        list.append(term);
        if (field.html) {
          const description = el("dd");
          description.append(zigMarkup(field.html));
          list.append(description);
        }
      }
      main.append(list);
    }
    if (page.example) {
      section("Example");
      main.append(code(page.example));
    }
    for (const inline of main.querySelectorAll("code:not(pre > code)")) {
      const word = inline.textContent;
      const anchor = reference(word, word);
      if (anchor) inline.replaceChildren(anchor);
    }
    for (const { kind, names } of page.sections) {
      section(kind + "s");
      const group = el("ul", undefined, "members");
      for (const key of names) {
        const item = el("li");
        item.append(link(key, key.slice(page.key.length + 1)));
        group.append(item);
      }
      main.append(group);
    }
    if (page.siblings.length > 1) {
      nav.replaceChildren(el("h2", page.kind + "s in " + parts.at(-1)));
      const list = el("ul", undefined, "siblings");
      for (const key of page.siblings) {
        const item = el("li"),
          a = link(key, key.slice(key.lastIndexOf(".") + 1));
        if (key === page.key) a.setAttribute("aria-current", "page");
        item.append(a);
        list.append(item);
      }
      nav.append(list);
    } else if (!nav.querySelector("li")) nav.replaceChildren();
    layout.append(nav, main);
  }
  // host.py hashes the static styles in index.html. The Zig palettes arrive
  // from the bundled manual later. Share them between shadow roots without
  // inserting additional inline style elements or changing the site's CSP.
  let readerLayout, zigReaderSheets, cReaderSheets;
  function readerSheets(page, c) {
    function sheet(text) {
      const style = new CSSStyleSheet();
      style.replaceSync(text);
      return style;
    }
    const layout = (readerLayout ??= sheet(`
    :host{display:block;font-size:16px;user-select:text}
    :host([data-theme=light]){background:white;color:#222}
    :host([data-theme=dark]){background:#121212;color:#ccc}
    :host([data-theme=dark]) nav a{color:#98afff}
    .layout{display:flex;height:100%}
    nav,article{overflow:auto;min-width:0;overscroll-behavior:contain;scrollbar-width:thin}
    nav{flex:0 0 min(28%,22em);padding:0 12px;border-right:1px solid var(--line);font-size:14px}
    nav h2{font-size:18px}
    nav ul{padding-left:1.2em}
    nav a{overflow-wrap:anywhere}
    article{flex:1}
    #contents{padding:0 clamp(16px,3cqw,42px) 50vh}
    h1{font-size:1.8em;padding-right:60px;line-height:1.23}
    article p,article li,dd{overflow-wrap:anywhere}
    pre{font-size:14px}
    pre code,pre samp{line-height:1.45}
    table{font-size:.94em}
    a[href]{cursor:pointer}
    a:not([href]){color:inherit}
    .caret{position:absolute;background:var(--gold);opacity:.65;pointer-events:none}
    ::highlight(zig-find),::highlight(zig-vim-search){background:#ffc04d80;color:inherit}
    ::highlight(zig-selection){background:#4386ce;color:white}
    @container (max-width:780px){
      nav{position:absolute;inset:0 auto 0 0;z-index:1;width:min(78%,320px);background:var(--panel);color:var(--text);box-shadow:4px 0 15px #0005}
      article{font-size:15px}
      #contents{padding-inline:16px}
      h1{font-size:1.5em}
    }`));
    if (c)
      return (cReaderSheets ??= {
        layout,
        library: sheet(`
    :host([data-theme]){background:var(--base);color:var(--text);--link:#9fc6ff;--param:#83d9cd}
    :host([data-theme=light]){--link:#1959ac;--param:#006d71}
    *{box-sizing:border-box}
    nav{flex-basis:min(22%,16em);padding:0 10px 24px;background:var(--panel)}
    nav h2{position:sticky;top:0;background:var(--panel);margin:0;padding:16px 10px 10px;
      font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
    nav ul{list-style:none;padding:0;margin:0}
    :host([data-theme]) nav a{display:block;color:var(--soft);padding:5px 10px;border-radius:5px;text-decoration:none}
    nav .sub{margin-left:10px;border-left:1px solid var(--border);padding-left:4px}
    nav .sub a{font-size:13px}
    :host([data-theme]) nav a:is(:hover,:focus-visible){color:var(--strong);background:var(--hover)}
    :host([data-theme]) nav a[aria-current]{background:var(--accent-soft);color:var(--accent-text)}
    #contents{max-width:54em;margin:auto;line-height:1.55;overflow-wrap:anywhere;padding-bottom:35vh}
    h1{font:600 1.65em/1.3 var(--mono);letter-spacing:-.025em;color:var(--strong);margin:.7em 0 .45em;padding-right:0}
    article h2{display:flex;align-items:center;gap:12px;margin:1.65em 0 .65em;
      font:700 13px/1.55 "Segoe UI",system-ui,sans-serif;letter-spacing:.065em;color:var(--accent-text)}
    article h2:not(.summary)::after{content:"";flex:auto;height:1px;background:var(--line)}
    article h3{margin:1.5em 0 .5em;font-size:1.15em;color:var(--strong)}
    .summary{float:left;clear:left;width:6.5em;margin:3px 0;color:var(--muted)}
    .summary+p{margin:.25em 0 .25em 5.3em}
    p{margin:.65em 0}
    article a{color:var(--link);font:.92em var(--mono);text-decoration:underline;text-underline-offset:3px}
    article a:hover{color:var(--strong)}
    b,i,code,dt,.include,.ordinal{font-family:var(--mono);font-size:.92em}
    b{color:var(--strong);font-weight:600}
    i,dt{color:var(--param)}
    .term{display:inline-block;max-width:100%;min-width:2.1em;padding:.14em .48em;border-radius:4px;
      background:var(--accent-soft);color:var(--accent-text);font:600 16px/1.4 var(--mono);text-align:center}
    .term b{color:inherit}
    .lead{margin:1em 0 .35em}
    .indented{margin:.2em 0 .65em 1.35em}
    .marker{display:inline-block;margin-left:-1.35em;min-width:1em;color:var(--accent-text)}
    pre,.declarations{border:1px solid var(--line);border-left:3px solid var(--gold);border-radius:6px;
      margin:.5em 0;padding:11px 15px;background:var(--panel);color:var(--code)}
    pre{font:14px/1.55 var(--mono);white-space:pre-wrap;overflow-wrap:anywhere;tab-size:4}
    pre b,pre i,pre code,pre a,.term b,.term i{font-size:inherit}
    pre b{font-weight:500;color:var(--code)}
    .table-wrapper{overflow:auto;margin:1em 0}
    table{width:100%;border-collapse:collapse;line-height:1.4;overflow-wrap:normal}
    th,td{border:1px solid var(--line);padding:.45em .7em;text-align:left;vertical-align:top}
    th{background:var(--bar);color:var(--strong)}
    tr:nth-child(even){background:var(--panel)}
    .include{color:var(--green);margin:0}
    .headerMembers{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,14em),1fr));
      gap:.35em 1em;list-style:none;padding:0;overflow-wrap:anywhere}
    .edition,.unavailable{font-size:.94em;color:var(--soft);margin:.4em 0}
    .unavailable{color:var(--warning);font-weight:600}
    .declarations{padding:0 14px}
    .declarations>div{display:grid;grid-template-columns:auto minmax(0,1fr);padding:10px 0;align-items:baseline}
    .declarations>div+div{border-top:1px solid var(--line)}
    .declarations .selected .ordinal{background:var(--accent-soft);box-shadow:0 0 0 4px var(--accent-soft);border-radius:2px}
    .ordinal{font-weight:600;color:var(--accent-text)}
    .ordinal a{color:inherit;font:inherit;text-decoration-style:dotted;padding:.12em .2em;margin:0 -.2em;border-radius:3px}
    .ordinal a:is(:hover,:focus-visible){color:var(--strong);background:var(--accent-soft);text-decoration-style:solid}
    .ordinal a[aria-current]{background:var(--accent-soft);outline:1px solid var(--accent-text)}
    p.ordinal{margin:0 .85em 0 0;font-size:14px}
    .prototype{grid-column:2;padding:0;border:0;margin:0}
    .revision{grid-column:2;margin:3px 0 0;color:var(--muted);font-size:13px}
    .cm-type{color:var(--param)}
    .cm-def,.cm-function,.cm-number{color:var(--link)}
    .cm-keyword{color:#d2aaff}
    :host([data-theme=light]) .cm-keyword{color:#8033aa}
    dl{display:grid;grid-template-columns:fit-content(32%) 1fr;column-gap:1.5em;margin:.5em 0}
    dt,dd{margin:0;padding:.45em 0}
    dt{font-weight:600}
    dd p{margin:0}
    dd p+p{margin-top:.5em}
    .definitions{grid-template-columns:fit-content(32%) minmax(0,1fr);column-gap:1.15em}
    .definitions:has(.term+.term){grid-template-columns:fit-content(54%) minmax(0,1fr)}
    .definitions>div{grid-column:1/-1;display:grid;grid-template-columns:subgrid;
      align-items:baseline;padding:.75em 0}
    .definitions>div+div{border-top:1px solid var(--line)}
    h2+.definitions>div:first-child{padding-top:0}
    .definitions dt,.definitions dd{padding:0}
    .definitions dt{line-height:2.1}
    .definitions .long{display:block}
    .long .term{background:none;color:var(--strong);padding:0;text-align:left}
    .long dd{margin-top:.25em}
    @container (max-width:560px){
      h1{font-size:1.4em}
      .summary{float:none;margin:1em 0 0}
      .summary+p{margin:0}
      dl{display:block}
      .definitions>div{display:block}
      .definitions dd{margin-top:.4em}
      dt{padding-bottom:0}
      dd{padding-top:.1em}
      pre,.declarations{padding-inline:10px}
    }
  `),
      });
    if (zigReaderSheets) return zigReaderSheets;
    const library = sheet(`
    #contents{padding-bottom:64px;max-width:62em}
    #contents h1{overflow-wrap:anywhere;letter-spacing:-.02em}
    .trail,.meta{color:var(--muted);font-size:14px}
    .trail{font-family:var(--mono);margin:22px 72px 8px 0;overflow-wrap:anywhere}
    .trail+h1{margin-top:0;font:600 1.65em/1.3 var(--mono)}
    .meta{margin-top:-10px}
    a[href]{text-decoration:none;color:var(--link)}
    :host([data-theme=dark]){--link:#9fbfff;--paper:#121212}
    :host([data-theme=light]){--link:#2055aa;--paper:#fff}
    a[href]:hover,a[href]:focus{background:none;text-decoration:underline}
    .prototype a[href],code a[href]{text-decoration:underline dotted;text-underline-offset:3px}
    .prototype a[href]:hover,code a[href]:hover{text-decoration-style:solid}
    nav{flex-basis:min(24%,18em);padding:0 16px;background:var(--paper)}
    nav h2{overflow-wrap:anywhere;position:sticky;top:0;background:var(--paper);margin:0;padding:16px 0 10px}
    nav ul{list-style:none;padding:0}
    nav li{margin:6px 0}
    nav .siblings{font:13px/1.55 var(--mono)}
    :host([data-theme]) nav a[aria-current]{color:var(--gold);font-weight:bold}
    nav a[aria-current]:before{content:"› ";color:var(--gold)}
    article{line-height:1.55}
    article h2{font-size:1.22em;border-bottom:1px solid var(--line);padding-bottom:6px;margin:1.25em 0 .65em}
    article ul:not(.members),article ol{padding-left:1.6em}
    article li{margin:5px 0}
    article li::marker{color:var(--muted)}
    .members{list-style:none;font:14px/1.6 var(--mono);padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,17em),1fr));column-gap:18px}
    .members li{margin:3px 0;overflow-wrap:anywhere}
    .prototype,code{font:14px/1.65 var(--mono)}
    code{border:none;border-radius:4px}
    pre>code,.prototype{padding:12px 15px;border:1px solid var(--line);border-radius:6px;white-space:pre-wrap;overflow-wrap:anywhere;background:var(--raised)}
    .prototype{border-left:3px solid var(--gold);color:var(--code)}
    .fields dt{margin-top:1em}
    .fields dt .prototype{margin:0;padding:6px 10px}
    .fields dd{margin:4px 0 0 14px}
    .fields dd p{margin:4px 0}
    blockquote{margin-left:0;padding-left:1em;border-left:3px solid var(--gold)}
  `);
    return (zigReaderSheets = {
      base: sheet(page.css),
      dark: sheet(page.dark),
      layout,
      library,
    });
  }
  function webManual(page, collection) {
    const c = collection === "library" || collection === "man";
    const std = page.path === "std";
    const host = el("div");
    if (c || std) host.className = c ? "cReference" : "stdReference";
    host.id = c || std ? collection + "-page-" + docRequest : "langref";
    const root = host.attachShadow({ mode: "open" });
    const sheets = readerSheets(page, c);
    // The builder allows only the bundled manual's static elements and local links.
    const layout = el("div", undefined, "layout");
    if (c) cPage(page, layout);
    else if (std) stdPage(page, layout);
    else layout.innerHTML = page.html;
    const nav = layout.querySelector("nav"),
      main = layout.querySelector("main");
    const article = el("article"),
      caret = el("div", undefined, "caret");
    caret.hidden = true;
    if (!std && !c) main.prepend(el("h1", page.key));
    article.append(main);
    layout.append(article);
    const map = manualText(main);
    root.append(layout, caret);
    const active = () =>
      library?.web?.host === host &&
      host.isConnected &&
      editor.getDoc() === library.doc;
    const headings = c
      ? Array.from(nav.querySelectorAll("a"), (link) => [
          root.getElementById(link.hash.slice(1)),
          link,
        ])
      : [];
    let currentSection;
    function trackSection() {
      if (!headings.length || nav.hidden || host.hidden) return;
      const edge = article.getBoundingClientRect().top + 24;
      // On a tall screen several headings can share the last scroll position.
      // Keep the one we jumped to selected while it is still in view.
      const atEnd =
        article.scrollTop + article.clientHeight >= article.scrollHeight - 1;
      const line = atEnd && String(editor.getCursor().line);
      const selected =
        atEnd &&
        headings.find(
          ([h]) =>
            h.dataset.line === line &&
            h.getBoundingClientRect().top >= edge - 24,
        );
      const [, link] =
        selected ||
        (atEnd && article.scrollTop > 0
          ? headings.at(-1)
          : (headings.findLast(
              ([h]) => h.getBoundingClientRect().top <= edge,
            ) ?? headings[0]));
      if (link === currentSection) return;
      currentSection?.removeAttribute("aria-current");
      currentSection = link;
      link.setAttribute("aria-current", "location");
      const rect = link.getBoundingClientRect(),
        panel = nav.getBoundingClientRect();
      if (rect.top < panel.top + 44 || rect.bottom > panel.bottom)
        nav.scrollTop += rect.top - panel.top - nav.clientHeight / 2;
    }
    if (c) article.addEventListener("scroll", trackSection);
    function theme() {
      const theme =
        document.documentElement.dataset.theme === "dark" ? "dark" : "light";
      if (host.dataset.theme === theme) return;
      const styles = c ? [] : [sheets.base];
      if (!c && theme === "dark") styles.push(sheets.dark);
      styles.push(sheets.layout);
      if (std || c) styles.push(sheets.library);
      root.adoptedStyleSheets = styles;
      host.dataset.theme = theme;
      host.style.colorScheme = theme;
    }
    function contents(visible) {
      visible = visible && !!nav.childElementCount;
      nav.hidden = !visible;
      $("refContents").setAttribute("aria-expanded", String(visible));
      if (visible) trackSection();
      if (std && visible && !nav.scrollTop) {
        const current = nav.querySelector("[aria-current]");
        if (current)
          nav.scrollTop =
            current.getBoundingClientRect().top -
            nav.getBoundingClientRect().top -
            nav.clientHeight / 2;
      }
    }
    function highlight(name, selections) {
      if (!CSS.highlights) return;
      CSS.highlights.delete(name);
      if (!selections.length) return;
      const marks = new Highlight();
      for (const { anchor, head } of selections) {
        if (CM.cmpPos(anchor, head) === 0) continue;
        marks.add(
          CM.cmpPos(anchor, head) < 0
            ? map.range(anchor, head)
            : map.range(head, anchor),
        );
      }
      if (marks.size) CSS.highlights.set(name, marks);
    }
    // Follow the Vim addon's actual overlay, including smart case, regexes
    // and :nohlsearch. Use the same search cursor as the Vim motions.
    let pattern, searchFrame;
    function scheduleSearch() {
      if (!searchFrame && active())
        searchFrame = requestAnimationFrame(vimSearch);
    }
    function vimSearch() {
      searchFrame = 0;
      if (!active() || !CSS.highlights) return;
      const query =
        vimEnabled && editor.state.vim?.searchState_?.searchOverlay?.query;
      if (query === pattern) return;
      pattern = query;
      CSS.highlights.delete("zig-vim-search");
      if (!query) return;
      const matches = editor.getSearchCursor(query, CM.Pos(0, 0)),
        marks = new Highlight();
      while (matches.findNext()) {
        if (CM.cmpPos(matches.from(), matches.to()) !== 0)
          marks.add(map.range(matches.from(), matches.to()));
      }
      marks.priority = -1;
      CSS.highlights.set("zig-vim-search", marks);
    }
    function sync(follow = false) {
      if (!active() || host.hidden) return;
      let pos = editor.getCursor();
      if (
        vimEnabled &&
        editor.state.vim?.visualMode &&
        pos.ch &&
        CM.cmpPos(pos, editor.getCursor("anchor")) > 0
      )
        pos = CM.Pos(pos.line, pos.ch - 1);
      const end = editor.getLine(pos.line).length;
      const range = map.range(pos, CM.Pos(pos.line, Math.min(pos.ch + 1, end)));
      const bounds = article.getBoundingClientRect();
      let box = range.getBoundingClientRect();
      if (follow && box.height) {
        const parent = range.startContainer.parentElement.closest(
          "pre > code,pre > samp,.table-wrapper",
        );
        if (parent) {
          const rect = parent.getBoundingClientRect();
          if (box.left < rect.left || box.right > rect.right)
            parent.scrollLeft += box.left - rect.left - 20;
        }
        if (box.top < bounds.top + 28 || box.bottom > bounds.bottom - 24)
          article.scrollTop +=
            box.top - bounds.top - Math.min(90, bounds.height / 4);
        box = range.getBoundingClientRect();
      }
      caret.hidden =
        !vimEnabled ||
        !box.height ||
        box.bottom < bounds.top ||
        box.top > bounds.bottom;
      if (!caret.hidden) {
        const frame = host.getBoundingClientRect();
        caret.style.cssText =
          "left:" +
          (box.left - frame.left) +
          "px;top:" +
          (box.top - frame.top) +
          "px;width:" +
          Math.max(5, box.width) +
          "px;height:" +
          box.height +
          "px";
      }
    }
    let currentNumber;
    function selection(follow = true) {
      if (!active()) return;
      if (collection === "library") {
        const link = map
          .point(editor.getCursor())[0]
          .parentElement.closest(".ordinal a");
        currentNumber?.removeAttribute("aria-current");
        currentNumber = link;
        link?.setAttribute("aria-current", "location");
      }
      highlight("zig-selection", editor.listSelections());
      scheduleSearch();
      sync(follow);
    }
    function go(link) {
      if (link.dataset.topic) return openLanguageTopic(link.dataset.topic);
      if (link.dataset.doc) {
        if (host.clientWidth <= 780) contents(false);
        if (link.dataset.path)
          return openDoc("library", link.dataset.doc, link.dataset.path);
        return openDoc(c ? "man" : "std", link.dataset.doc);
      }
      const id = link.getAttribute("href").slice(1);
      if (id === "zig-std") return switchCollection("std");
      jump(id, true);
    }
    function jump(id, remember = false) {
      const target = root.getElementById(id);
      if (!target) return;
      if (nav.contains(target)) {
        contents(true);
        nav.scrollTop +=
          target.getBoundingClientRect().top -
          nav.getBoundingClientRect().top -
          50;
        return;
      }
      if (remember) rememberArticle();
      if (host.clientWidth <= 780) contents(false);
      // A shared description can have several links on the same logical line.
      const pos =
        target.matches(".ordinal a") && map.position(target.firstChild, 0);
      editor.setCursor(pos || CM.Pos(Number(target.dataset.line), 0));
      article.scrollTop +=
        target.getBoundingClientRect().top -
        article.getBoundingClientRect().top -
        18;
      editor.focus();
      trackSection();
      sync();
    }
    root.addEventListener("click", (event) => {
      const link = event.target.closest("a[href]");
      if (link) {
        event.preventDefault();
        go(link);
        return;
      }
      if (!main.contains(event.target) || !window.getSelection().isCollapsed)
        return;
      const hit = document.caretPositionFromPoint?.(
        event.clientX,
        event.clientY,
        { shadowRoots: [root] },
      );
      const pos = hit && map.position(hit.offsetNode, hit.offset);
      if (pos) editor.setCursor(pos);
      editor.focus();
    });
    function followLink() {
      const link = map
        .point(editor.getCursor())[0]
        .parentElement.closest("a[href]");
      if (link) go(link);
      return !!link;
    }
    function position() {
      return { top: article.scrollTop, left: article.scrollLeft };
    }
    function restore({ top, left }) {
      article.scrollTo(left, top);
      trackSection();
      sync();
    }
    function resize() {
      const narrow = host.clientWidth <= 780;
      if (host.narrow !== narrow) {
        host.narrow = narrow;
        contents(!narrow);
      }
      trackSection();
      sync();
    }
    layout.addEventListener("scroll", () => sync(), true);
    const observer = new ResizeObserver(() => {
      if (active()) resize();
    });
    function show() {
      if (!host.isConnected) $("editor").append(host);
      theme();
      host.hidden = false;
      observer.observe(host);
      resize();
      $("refContents").setAttribute("aria-controls", host.id);
      $("refContents").setAttribute("aria-expanded", String(!nav.hidden));
    }
    function hide() {
      observer.disconnect();
      host.hidden = true;
      CSS.highlights?.delete("zig-selection");
      CSS.highlights?.delete("zig-find");
      CSS.highlights?.delete("zig-vim-search");
      pattern = undefined;
    }
    return {
      host,
      article,
      hasNav: !!nav.childElementCount,
      show,
      hide,
      position,
      restore,
      selection,
      sync,
      theme,
      followLink,
      jump,
      scheduleSearch,
      text: map.text,
      styles: [],
      toggle: () => contents(nav.hidden),
      search: (matches) => highlight("zig-find", matches),
    };
  }
  function rememberArticle() {
    jumps.push(currentLocation());
    if (jumps.length > 40) jumps.shift();
    futureJumps.length = 0;
    updateArticleButtons();
  }
  function makeDocTab(page, collection) {
    const man = collection === "man";
    // Keep the large alphabetical indexes virtualized in CodeMirror. Older
    // Wasm packages only supply the plain-text view of Linux manuals.
    const rendered =
      language === "zig" || (!page.index && (!man || page.blocks));
    const web = rendered ? webManual(page, collection) : null;
    const view = web ?? page;
    const doc = new CM.Doc(view.text, null);
    // Keep the alphabet out of Find, Vim searches and copied index text.
    if (page.indexSections)
      doc.addLineWidget(1, indexLetters(page.indexSections), {
        noHScroll: true,
        className: "indexWidget",
      });
    for (const [line, style] of view.styles)
      doc.addLineClass(line, "text", "man-" + style);
    for (const [line, ch, key] of view.links ?? []) {
      const attributes = { "data-doc": key, title: "Open " + key };
      doc.markText(
        { line, ch },
        { line, ch: ch + key.length },
        { className: "man-link", attributes },
      );
    }
    const id = tabId(
      collection,
      page.index && collection !== "std" ? "" : page.key,
    );
    const path =
      page.key === "std" && collection === "std" ? "Zig std" : page.key;
    return {
      id,
      context: man ? null : contextId(),
      path,
      uri: "docs:" + id,
      doc,
      formatted: doc,
      page,
      collection,
      rendered: web,
      get web() {
        return this.doc === this.formatted ? web : null;
      },
    };
  }
  function activateDoc(tab, focusSearch = false, query = "") {
    if (library !== tab || editor.getDoc() !== tab.doc) {
      // The roadmap reader maintains its own page history within one tab.
      if (!tab.manual && (!filePath || tab.collection === "std"))
        rememberArticle();
      openFile("", false, tab);
    } else fitTabs();
    dismissResults();
    if (focusSearch && tab.collection !== "langref") {
      refQuery.value = query;
      refQuery.focus();
      refQuery.select();
      searchDocs();
    } else if (tab.book) $("bookView")?.focus();
    else editor.focus();
  }
  async function openDoc(
    collection,
    key = "",
    path,
    focusSearch = false,
    query = "",
  ) {
    if (collection === "std" && !key) key = "std";
    if (collection === "langref") key = "Zig Language Reference";
    const id = ++docRequest;
    try {
      let tab = docTabs.get(tabId(collection, key));
      if (!tab || (path && path !== tab.page.path)) {
        const result = await playground.reference({
          ...buildOptions(),
          collection,
          ...(key
            ? { key, path: collection === "man" ? "man" : path }
            : { index: true }),
        });
        if (id !== docRequest) return;
        const page = key ? result : indexPage(collection, result);
        if (!page) {
          if (key === "std" && collection === "std")
            throw new Error("Missing Zig std index.");
          return openDoc(collection, "", undefined, true, key);
        }
        const current = docTabs.get(tabId(collection, key ? page.key : ""));
        if (current && current.page.path === page.path) tab = current;
        else {
          tab = makeDocTab(page, collection);
          if (current) {
            // A different overload family replaces the same symbol's tab.
            for (const stack of [jumps, futureJumps])
              for (const loc of stack)
                if (loc.library === current) loc.library = tab;
            if (library === current) {
              docTabs.set(tab.id, tab);
              openFile("", false, tab);
              editor.focus();
              return;
            }
          }
          docTabs.set(tab.id, tab);
        }
      }
      activateDoc(tab, focusSearch, query);
      return tab;
    } catch (error) {
      if (id === docRequest)
        notify("Cannot open documentation. " + error.message);
    }
  }
  async function openLanguageTopic(id) {
    hideHover();
    hideSignature();
    const previous = library;
    const tab = await openDoc("langref");
    if (tab && tab === library) tab.web.jump(id, tab === previous);
  }
  function openReference(selected, query = "") {
    if (language === "rs")
      return notify("Use Shift+K for Rust symbol information.");
    hideHover();
    hideSignature();
    if (language === "zig") {
      if (!selected && library?.collection === "std")
        return activateDoc(library, true, query);
      return openDoc("std", selected?.key, undefined, !selected, query);
    }
    if (selected) return openDoc("library", selected.key, selected.path);
    if (library?.page && !library.manual)
      return activateDoc(library, true, query);
    openDoc("library", "", undefined, true, query);
  }
  function closeDoc(tab) {
    docTabs.delete(tab.id);
    tab.rendered?.host.remove();
    for (const stack of [jumps, futureJumps]) {
      for (let i = stack.length - 1; i >= 0; i--)
        if (stack[i].library === tab) stack.splice(i, 1);
    }
    if (library === tab) {
      if (tab.book) {
        openFile("");
        editor.focus();
        updateArticleButtons();
        return;
      }
      if (tab.manual) {
        // The originating file or reference may have closed in the meantime.
        const { path, origin } = tab.manual;
        const target = origin?.id ? docTabs.get(origin.id) : origin;
        openFile(path && path === previewPath ? path : "", false, target);
        editor.focus();
        updateArticleButtons();
        return;
      }
      if (jumps.length) navigate(-1);
      else {
        openFile("");
        editor.focus();
      }
      // A closed page must not be resurrected by the forward command.
      if (futureJumps.at(-1)?.library === tab) futureJumps.pop();
      updateArticleButtons();
    } else {
      showTabs();
      updateArticleButtons();
    }
  }
  function showDocBar() {
    dismissResults();
    refQuery.value = "";
    const page = library?.manual ? null : library?.page;
    reader.hidden = !page;
    if (!page) return;
    const raw = library.doc !== library.formatted,
      man = library.collection === "man";
    updateArticleButtons();
    const zig = language === "zig",
      langref = library.collection === "langref";
    const first = zig ? $("refLinux") : $("refLibrary");
    if (first.previousElementSibling) first.parentElement.prepend(first);
    $("refContents").hidden = !library.web?.hasNav;
    $("refLibrary").textContent = zig ? "Zig std" : editionName();
    $("refLibrary").setAttribute("aria-pressed", String(!man && !langref));
    $("refLinux").textContent = zig ? "Language reference" : "Man pages";
    $("refLinux").title = zig ? "Zig Language Reference" : "Linux manual pages";
    $("refLinux").setAttribute("aria-pressed", String(man || langref));
    $("refSearch").hidden = langref;
    refQuery.title = zig
      ? "Search Zig standard library declarations"
      : man
        ? "Search Linux manual names and topics"
        : "Search the " + editionName() + " library";
    $("manContext").textContent = zig
      ? langref || page.index
        ? "Zig " + page.version
        : page.file + ":" + (page.sourceLine + 1)
      : page.index
        ? ""
        : man
          ? "Linux man-pages " + page.version + " · WASI may differ"
          : page.header
            ? "<" + page.header + ">"
            : page.standard;
    $("manSource").hidden = langref || !!page.index;
    $("manSource").textContent = raw ? "Formatted page" : "Source";
    $("refOnline").hidden = zig || !raw || !!page.posix;
    if (raw && !zig) {
      $("refOnline").href = page.url;
      $("refOnline").textContent = man ? "Source archive" : "Original page";
    }
    const variants = $("refVariants");
    variants.hidden = raw || !(page.alternatives?.length > 1);
    variants.replaceChildren();
    if (!variants.hidden) {
      for (const { title, path } of page.alternatives)
        variants.add(
          new Option(
            title + " · " + path.split("/").slice(1, -1).join("/"),
            path,
          ),
        );
      variants.value = page.path;
    }
  }
  $("refHome").onclick = async () => {
    refQuery.value = "";
    const reset = library.page.index || language !== "zig";
    const tab = await openDoc(library.collection);
    if (reset && tab && tab === library) {
      editor.setCursor(0, 0);
      editor.scrollTo(0, 0);
    }
  };
  $("refVariants").onchange = (event) =>
    openDoc("library", library.page.key, event.target.value);
  $("manSource").onclick = async () => {
    const tab = library,
      page = tab.page;
    const openSource = tab.doc === tab.formatted;
    const firstSource = openSource && !tab.raw && tab.collection === "std";
    if (firstSource) {
      const id = ++docRequest;
      try {
        const result = await playground.reference({
          language: "zig",
          collection: "std",
          key: page.key,
          path: "source",
        });
        if (id !== docRequest || tab !== library) return;
        tab.raw = new CM.Doc(result.source, modes.zig);
      } catch (error) {
        if (id === docRequest) notify("Cannot open source. " + error.message);
        return;
      }
    } else if (openSource && !tab.raw) {
      const source =
        tab.collection === "man"
          ? ["Linux man-pages " + page.version, page.url, page.sourceBody]
          : [page.key, page.url, page.source].filter(Boolean);
      tab.raw = new CM.Doc([...new Set(source)].join("\n\n"), null);
    }
    tab.doc = openSource ? tab.raw : tab.formatted;
    displayDocument();
    if (firstSource) jumpTo({ line: page.sourceLine, ch: 0 });
    editor.focus();
  };
  $("editor").addEventListener("click", (event) => {
    const link = event.target.closest(".man-link");
    if (library?.page && link) openDoc(library.collection, link.dataset.doc);
  });
  function switchCollection(collection) {
    if (library.collection === collection) return activateDoc(library, true);
    // A collection change is explicit. Never carry the previous query across.
    if (collection === "man" && library.page.manual)
      return openDoc("man", library.page.manual);
    const target = library.page.libraryTargets?.[language];
    if (collection === "library" && target)
      return openDoc("library", target.key, target.path);
    const previous = [...jumps]
      .reverse()
      .find((loc) => loc.library?.collection === collection);
    if (previous) activateDoc(previous.library, true);
    else openDoc(collection, "", undefined, true);
  }
  $("refLinux").onclick = () =>
    switchCollection(language === "zig" ? "langref" : "man");
  $("refLibrary").onclick = () =>
    switchCollection(language === "zig" ? "std" : "library");
  $("referenceButton").onclick = () =>
    language === "zig" ? openDoc("langref") : openReference();
  $("refContents").onclick = () => {
    library.web.toggle();
    editor.focus();
  };
  $("theme").addEventListener("click", () => library?.web?.theme());
  editor.on("cursorActivity", () => library?.web?.selection());
  editor.on("update", () => library?.web?.scheduleSearch());
  editor.on("vim-mode-change", () => library?.web?.sync());
  let visibleManual = null;

  function dismissResults() {
    ++searchId;
    clearTimeout(searchTimer);
    refResults.hidden = true;
    refResults.replaceChildren();
    refQuery.setAttribute("aria-expanded", "false");
    refQuery.removeAttribute("aria-activedescendant");
    results = [];
  }
  function positionResults() {
    if (refResults.hidden) return;
    const left =
      refQuery.getBoundingClientRect().left -
      reader.getBoundingClientRect().left;
    refResults.style.left =
      Math.max(
        8,
        Math.min(left, reader.clientWidth - refResults.offsetWidth - 8),
      ) + "px";
    refResults.style.maxHeight =
      Math.max(60, Math.min(350, $("editor").clientHeight - 10)) + "px";
  }
  new ResizeObserver(positionResults).observe($("editor"));
  function chooseResult(index) {
    const match = results[index];
    if (!match) return;
    dismissResults();
    openDoc(library.collection, match.key, match.path);
  }
  // A broad reference search can match the entire C++ library. Position
  // just the visible rows inside a list with the full scroll height.
  const resultHeight = 34;
  function renderResults() {
    if (!results.length || refResults.hidden) return;
    const list = refResults.firstElementChild;
    const first = Math.max(
      0,
      Math.floor(refResults.scrollTop / resultHeight) - 8,
    );
    const end = Math.min(
      results.length,
      first + Math.ceil(refResults.clientHeight / resultHeight) + 17,
    );
    if (
      list.firstElementChild?.id === "refOption" + first &&
      list.childElementCount === end - first
    )
      return;
    const rows = document.createDocumentFragment();
    for (let index = first; index < end; index++) {
      const item = results[index],
        row = el("div");
      row.id = "refOption" + index;
      row.style.cssText =
        "position:absolute;left:0;right:0;top:" +
        index * resultHeight +
        "px;height:" +
        resultHeight +
        "px";
      row.setAttribute("role", "option");
      row.setAttribute("aria-selected", String(index === highlight));
      row.setAttribute("aria-posinset", index + 1);
      row.setAttribute("aria-setsize", results.length);
      const detail =
        item.path === "man"
          ? "man " + item.key.slice(item.key.lastIndexOf("(") + 1, -1)
          : item.header
            ? "<" + item.header + ">"
            : item.kind || item.standard;
      row.append(el("span", item.key), el("small", detail));
      row.title = [item.key, item.note].filter(Boolean).join("\n");
      row.onclick = () => chooseResult(index);
      rows.append(row);
    }
    list.replaceChildren(rows);
  }
  refResults.onscroll = renderResults;
  function highlightResult(index) {
    if (!results.length) return;
    $("refOption" + highlight)?.setAttribute("aria-selected", "false");
    highlight = (index + results.length) % results.length;
    const top = highlight * resultHeight;
    const bottom = top + resultHeight + 10;
    if (top < refResults.scrollTop) refResults.scrollTop = top;
    else if (bottom > refResults.scrollTop + refResults.clientHeight)
      refResults.scrollTop = bottom - refResults.clientHeight;
    renderResults();
    const option = $("refOption" + highlight);
    option.setAttribute("aria-selected", "true");
    refQuery.setAttribute("aria-activedescendant", option.id);
  }
  async function searchDocs(enter = false) {
    dismissResults();
    const id = searchId,
      collection = library?.collection,
      search = refQuery.value.trim();
    if (
      !collection ||
      collection === "langref" ||
      (!search && library.page.index)
    )
      return;
    try {
      const items = await playground.reference({
        ...buildOptions(),
        collection,
        search,
      });
      if (id !== searchId || document.activeElement !== refQuery) return;
      results = items;
      if (enter && items.length) return chooseResult(0);
      if (items.length) {
        const list = el("div");
        list.style.position = "relative";
        list.style.height = items.length * resultHeight + "px";
        refResults.append(list);
      }
      if (!items.length)
        refResults.append(
          el(
            "p",
            collection === "man"
              ? "No matching man pages."
              : "No matching library symbols.",
          ),
        );
      refResults.hidden = false;
      refQuery.setAttribute("aria-expanded", "true");
      positionResults();
      highlightResult(0);
    } catch (error) {
      if (id === searchId) notify("Reference search failed. " + error.message);
    }
  }
  refResults.onmousedown = (event) => event.preventDefault();
  refQuery.onblur = dismissResults;
  refQuery.onfocus = () => searchDocs();
  refQuery.oninput = () => {
    dismissResults();
    searchTimer = setTimeout(() => searchDocs(), 75);
  };
  refQuery.onkeydown = (event) => {
    if (event.isComposing) return;
    if (event.key === "Escape") {
      consume(event);
      refQuery.value = "";
      editor.focus();
    } else if (event.key === "Enter") {
      consume(event);
      if (results.length) chooseResult(highlight);
      else searchDocs(true);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      consume(event);
      highlightResult(highlight + (event.key === "ArrowDown" ? 1 : -1));
    }
  };
  function appendReferences(parent, references, reference) {
    if (reference) {
      const local = button(
        "Open the local " + reference.standard + " reference in an editor tab",
        () => openReference(reference),
        "book",
      );
      local.className = "openDoc";
      local.append(reference.standard + " reference");
      parent.append(local);
    }
    const manual =
      reference?.manual || references?.find((r) => r.manual)?.manual;
    if (manual) {
      const link = button(
        "Open the offline Linux manual in an editor tab",
        () => openDoc("man", manual),
        "book",
      );
      link.className = "openDoc openMan";
      link.append("man " + manual);
      parent.append(link);
    }
  }
  const overloadCount = el("span");
  overloads.append(
    button("Previous overload (Alt+Up)", () => cycleOverload(-1), "chevron"),
    overloadCount,
    button("Next overload (Alt+Down)", () => cycleOverload(1), "chevron"),
  );
  // Keep the editor focused when browsing overloads with the mouse.
  signaturePopup.onmousedown = (event) => event.preventDefault();
  let signatureTimer,
    signatureId = 0,
    signatureTask,
    signatureView;
  function hideSignature() {
    clearTimeout(signatureTimer);
    signatureId++;
    signatureView = undefined;
    signaturePopup.hidden = true;
  }
  function cycleOverload(delta) {
    if (!signatureView) return;
    const { help, index, pos } = signatureView;
    const count = help.signatures.length;
    renderSignature(help, pos, (index + delta + count) % count);
  }
  function positionSignature() {
    if (
      !signatureView ||
      !hoverPopup.hidden ||
      !editor.hasFocus() ||
      CM.cmpPos(signatureView.pos, editor.getCursor()) !== 0
    )
      return;
    placePopup(signaturePopup, signatureView.pos);
    const mark = signatureText.querySelector("mark");
    if (
      mark &&
      $("signatureBody").scrollHeight > $("signatureBody").clientHeight
    )
      mark.scrollIntoView({ block: "nearest" });
  }
  function appendCallDetails(parent, inputs, returns, failure) {
    if (!inputs.length && !returns && !failure) return;
    const details = el("dl", undefined, "callDetails");
    for (const { name, description } of inputs)
      details.append(el("dt", name), el("dd", description));
    if (returns)
      details.append(el("dt", "Returns", "resultLabel"), el("dd", returns));
    if (failure)
      details.append(el("dt", "Errors", "resultLabel"), el("dd", failure));
    parent.append(details);
  }
  function appendZigLinks(parent, { stdKey, languageRefs = [] }) {
    if (stdKey) {
      const link = button(
        "Open " + stdKey + " in Zig std",
        () => openReference({ key: stdKey }),
        "book",
      );
      link.className = "openDoc";
      link.append("Zig std");
      parent.append(link);
    }
    for (const [i, { id, title }] of languageRefs.slice(0, 2).entries()) {
      const link = button(
        "Open " + title + " in the Zig language reference",
        () => openLanguageTopic(id),
        "book",
      );
      link.className = "openDoc";
      link.dataset.topic = id;
      link.append(i === 0 ? "Language reference · " + title : title);
      parent.append(link);
    }
  }
  function renderSignature(help, pos, index) {
    if (!help?.signatures.length) return hideSignature();
    // Keep a manually chosen overload while editing this argument. After a
    // comma let Clang rank the candidates using the newly completed argument.
    const previous = signatureView?.choice;
    if (index === undefined && previous) {
      const match = help.signatures.findIndex(
        (s) =>
          s.label === previous.label &&
          s.activeParameter === previous.activeParameter,
      );
      if (match >= 0) index = match;
    }
    const choice = index === undefined ? undefined : help.signatures[index];
    index ??= help.activeSignature ?? 0;
    const signature = help.signatures[index];
    signatureView = { help, index, pos, choice };
    overloads.hidden = help.signatures.length < 2;
    overloadCount.textContent = overloads.hidden
      ? ""
      : index + 1 + " / " + help.signatures.length;
    const { label, parameters = [] } = signature;
    const active =
      signature.activeParameter === undefined
        ? help.activeParameter
        : signature.activeParameter;
    signatureText.textContent = label;
    // ZLS gives parameter strings. Match them in order so repeated labels
    // highlight the right occurrence. LSP also permits UTF-16 label ranges.
    let offset = label.indexOf("(") + 1;
    for (const [i, param] of parameters.entries()) {
      const start = Array.isArray(param.label)
        ? param.label[0]
        : label.indexOf(param.label, offset);
      if (start < 0) break;
      offset = Array.isArray(param.label)
        ? param.label[1]
        : start + param.label.length;
      if (i === active) {
        signatureText.replaceChildren(
          label.slice(0, start),
          el("mark", label.slice(start, offset)),
          label.slice(offset),
        );
        break;
      }
    }
    signatureDocs.replaceChildren();
    if (language === "zig") {
      const summary = zigSummary(signature.documentation?.value);
      if (summary) signatureDocs.append(el("p", summary));
      appendZigLinks(signatureDocs, help);
    } else {
      const summary = signature.documentation?.value;
      const note = parameters[active]?.documentation?.value;
      if (summary) signatureDocs.append(el("p", summary));
      const name = parameters[active]?.name || "Argument " + (active + 1);
      appendCallDetails(
        signatureDocs,
        note ? [{ name, description: note }] : [],
        signature.returnDocumentation?.value,
        signature.failureDocumentation?.value,
      );
      const info = signature.reference ?? signature.headerInfo;
      if (info) signatureDocs.append(editionNote(info));
      appendReferences(
        signatureDocs,
        signature.references,
        signature.reference,
      );
    }
    $("signatureBody").scrollTop = 0;
    positionSignature();
  }
  function scheduleSignature() {
    clearTimeout(signatureTimer);
    if (
      library ||
      !canQuery() ||
      compilerTask ||
      loadFailed ||
      !editor.hasFocus() ||
      editor.somethingSelected()
    )
      return hideSignature();
    const id = ++signatureId,
      pos = editor.getCursor(),
      version = revision;
    signatureTimer = setTimeout(async () => {
      // Coalesce cursor events during an expensive first header parse.
      if (signatureTask && language !== "zig") {
        await signatureTask.catch(() => {});
        if (id !== signatureId || version !== revision) return;
      }
      const task = (signatureTask = languageQuery("signatureHelp", pos));
      try {
        const help = await task;
        if (id === signatureId && version === revision)
          renderSignature(help, pos);
      } catch {
        if (id === signatureId) hideSignature();
      } finally {
        if (signatureTask === task) signatureTask = null;
      }
    }, 60);
  }
  editor.on("cursorActivity", scheduleSignature);
  editor.on("focus", scheduleSignature);
  editor.on("endCompletion", positionSignature);
  editor.on("blur", hideSignature);
  editor.on("scroll", hideSignature);
  window.addEventListener("blur", hideSignature);
  window.addEventListener("resize", hideSignature);
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape") {
        if (event.target === editor.getInputField()) finishSnippet();
        // Close hints and let the same Esc reach Vim to finish Insert or Visual.
        if (vimEnabled && event.target === editor.getInputField()) {
          editor.closeHint();
          hideHover();
          hideSignature();
          return;
        }
        if (!hoverPopup.hidden) return;
        if (signatureView && !editor.state.completionActive) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
        hideSignature();
      }
    },
    true,
  );

  let hoverTimer,
    hoverId = 0,
    hoverKey;
  function hideHover() {
    clearTimeout(hoverTimer);
    hoverId++;
    hoverKey = undefined;
    const resume = !hoverPopup.hidden;
    hoverPopup.hidden = true;
    if (resume) positionSignature();
  }
  function resolvedZigCode(
    { resolvedName, resolvedTypes, resolvedLinks = [] },
    pos,
    id,
  ) {
    const text =
      (resolvedName ? resolvedName + "\n" : "") + resolvedTypes.join("\n");
    if (!resolvedLinks.length) return zigCode(text, true);
    const pre = el("pre", undefined, "prototype");
    let start = 0;
    function code(end) {
      if (end > start)
        pre.append(...zigCode(text.slice(start, end), true).childNodes);
    }
    for (const { from, to, key, path, position, folder } of resolvedLinks) {
      code(from);
      const name = text.slice(from, to);
      const link = el("a", name);
      link.href = key ? "#std" : folder ? "#tree" : "#definition";
      if (key) link.dataset.doc = key;
      link.title = key
        ? "Open " + key + " in Zig std"
        : folder
          ? "Show " + folder + " in Files"
          : "Go to definition of " + name;
      link.onclick = (event) => {
        event.preventDefault();
        if (id !== hoverId) return;
        if (key) openReference({ key });
        else if (folder) {
          hideHover();
          if (!Array.isArray(lookup(folder)))
            return notify("Folder no longer available.");
          for (let dir = folder; dir; dir = parent(dir)) expanded.add(dir);
          showFiles();
          focusTree();
          fileRows.get(folder)?.item.focus();
        } else definitionAt(pos, { path, range: { start: position } });
      };
      pre.append(link);
      start = to;
    }
    code(text.length);
    return pre;
  }
  async function showHover(pos, keyboard = false) {
    const id = hoverId;
    try {
      const result =
        (language === "zig" && zigKeyword(pos)) ||
        (await languageQuery("hover", pos));
      if (id !== hoverId) return;
      const text = result?.contents?.value?.trim();
      if (!text) {
        if (keyboard) notify("No symbol information here.");
        return;
      }
      const [signature, ...paragraphs] = text.split(/\n\s*\n/);
      const content = el("div");
      if (language === "zig") {
        content.className = "zigDoc";
        content.append(zigCode(result.declaration ?? signature, true));
        if (result.resolvedTypes?.length) {
          const row = el("div", "Resolved type", "resolvedType");
          row.append(resolvedZigCode(result, pos, id));
          content.append(row);
        }
        if (result.documentationHtml)
          content.append(zigMarkup(result.documentationHtml));
        else if (paragraphs.length)
          content.append(el("p", paragraphs.join("\n\n")));
      } else {
        content.append(el("pre", signature));
      }
      if (result.call) {
        if (result.call.summary) content.append(el("p", result.call.summary));
        appendCallDetails(
          content,
          result.call.inputs,
          result.call.returns,
          result.call.failure,
        );
      } else if (language !== "zig")
        for (const paragraph of paragraphs) {
          // Reflow prose while keeping indented examples intact. Render only text.
          content.append(
            el(/^\s{4}|^\s*\x60{3}/m.test(paragraph) ? "pre" : "p", paragraph),
          );
        }
      const info = result.reference ?? result.headerInfo;
      if (info) content.append(editionNote(info));
      const go = button(shortcutTitle("Go to definition", "definition"), () =>
        definitionAt(pos),
      );
      go.append("Go to definition");
      const keys = bindings(actionById.get("definition"));
      if (keys.length) go.append(el("kbd", displayKey(keys[0])));
      const actions = el("section", undefined, "symbolActions");
      if (result.headerEdit && result.reference?.header) {
        const { range, newText } = result.headerEdit;
        const add = button("Insert " + newText.trim(), () => {
          if (id !== hoverId || editor.getOption("readOnly")) return;
          hideHover();
          editor.closeHint();
          editor.replaceRange(
            newText,
            cmPosition(range.start),
            cmPosition(range.end),
            "complete",
          );
          editor.focus();
        });
        add.className = "addHeader";
        add.append("Add <" + result.reference.header + ">");
        actions.append(add);
      }
      appendReferences(actions, result.references, result.reference);
      if (language === "zig") appendZigLinks(actions, result);
      if (!result.keyword && !result.declaration?.startsWith("@"))
        actions.append(go);
      hoverPopup.replaceChildren(content, actions);
      signaturePopup.hidden = true;
      placePopup(hoverPopup, pos);
    } catch (error) {
      if (keyboard && id === hoverId)
        notify("Hover unavailable. " + error.message);
    }
  }
  function keyboardHover(pos) {
    editor.closeHint();
    hideHover();
    showHover(pos, true);
  }
  function symbolAt(event) {
    if (event.target.closest(".inlayHint")) return;
    if (!canQuery() || !event.target.closest(".CodeMirror-line")) return;
    const pos = editor.coordsChar(
      { left: event.clientX, top: event.clientY },
      "window",
    );
    const column = pos.ch - (pos.xRel < 0 ? 1 : 0);
    const line = editor.getLine(pos.line);
    if (language !== "zig") {
      // Keep one hover target across the directive, delimiters and full path.
      const include = line.match(/^\s*#\s*include\s*(?:<[^>]+>|"[^"]+")/);
      if (include && column >= line.indexOf("#") && column < include[0].length)
        return CM.Pos(pos.line, include[0].search(/[<"]/));
    }
    const ch = language === "cpp" ? cppSymbolColumn(line, column) : column;
    if (ch < 0 || ch >= line.length || !/[\p{ID_Continue}$@]/u.test(line[ch]))
      return;
    const token = editor.getTokenAt(CM.Pos(pos.line, ch + 1));
    if (/string|comment/.test(token.type)) return;
    // CodeMirror groups qualified names like std::cout into one C++ token.
    // Ask Clang about the identifier under the pointer.
    if (language !== "zig")
      return CM.Pos(
        pos.line,
        ch - line.slice(0, ch).match(/[\p{ID_Continue}$]*$/u)[0].length,
      );
    return CM.Pos(pos.line, token.start);
  }
  const wrapper = editor.getWrapperElement();
  wrapper.id = "codeViewport";
  // Label the prompt that Vim creates for each command or search.
  wrapper.addEventListener("focusin", ({ target }) => {
    if (target.matches(".CodeMirror-dialog-bottom input")) {
      target.setAttribute(
        "aria-label",
        target.parentElement.textContent.trim() === ":"
          ? "Vim command"
          : "Vim search",
      );
    }
  });
  wrapper.addEventListener("mousemove", (event) => {
    if (event.buttons || compilerTask || loadFailed) return;
    const pos = symbolAt(event);
    const key = pos && pos.line + "/" + pos.ch;
    if (key && key === hoverKey) {
      if (!hoverPopup.hidden) clearTimeout(hoverTimer);
      return;
    }
    function schedule() {
      hideHover();
      if (!pos) return;
      hoverKey = key;
      hoverTimer = setTimeout(() => showHover(pos), 350);
    }
    // Let the pointer cross the gap between a symbol and the popup's button.
    if (hoverPopup.hidden) schedule();
    else {
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(schedule, 160);
    }
  });
  wrapper.addEventListener(
    "mousedown",
    (event) => {
      hideHover();
      if (event.button !== 0 || !(event.ctrlKey || event.metaKey)) return;
      const pos = symbolAt(event);
      if (!pos) return;
      event.preventDefault();
      event.stopPropagation();
      definitionAt(pos);
    },
    true,
  );
  function leaveHover() {
    if (hoverPopup.hidden) return hideHover();
    clearTimeout(hoverTimer);
    hoverTimer = setTimeout(hideHover, 160);
  }
  wrapper.addEventListener("mouseleave", leaveHover);
  hoverPopup.onmouseenter = () => clearTimeout(hoverTimer);
  hoverPopup.onmouseleave = leaveHover;
  editor.on("scroll", hideHover);
  editor.on("startCompletion", hideHover);
  editor.on("cursorActivity", () => {
    hideHover();
    navigationId++;
  });
  window.addEventListener("blur", hideHover);
  window.addEventListener("resize", hideHover);
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape" && !hoverPopup.hidden) {
        event.preventDefault();
        event.stopImmediatePropagation();
        hideHover();
        editor.focus();
      }
    },
    true,
  );
  let noticeTimer;
  function notify(text) {
    $("notice").textContent = text;
    $("notice").hidden = false;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => ($("notice").hidden = true), 3200);
  }
  function el(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  function icon(name, cls = "") {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const use = document.createElementNS(svg.namespaceURI, "use");
    use.setAttribute("href", "#i-" + name);
    svg.setAttribute("aria-hidden", "true");
    if (cls) svg.setAttribute("class", cls);
    svg.append(use);
    return svg;
  }
  function button(label, action, glyph) {
    const node = el("button");
    node.type = "button";
    node.title = label;
    node.setAttribute("aria-label", label);
    if (glyph) node.append(icon(glyph));
    node.onclick = action;
    return node;
  }
  function languageIcon() {
    return icon(language, "lang-icon");
  }
  function mainName() {
    return "main." + language;
  }
  // The temporary tab occupies the compiler's single main slot. Give it a
  // separate UI identity even when a real project file is named example.c.
  const exampleBuffer = "\0";
  function bufferName(path) {
    return path === exampleBuffer ? "example." + language : path || mainName();
  }
  function sourceBuffers() {
    return example ? ["", exampleBuffer] : [""];
  }
  function sourceName() {
    return example ? bufferName(exampleBuffer) : mainName();
  }
  function activeBuffer() {
    return example && filePath === "" ? exampleBuffer : filePath;
  }
  function buildOptions() {
    return { language, standard: standards[language]?.value };
  }
  function updateStatusBar() {
    render({
      language: {
        lang: language,
        label: standards[language]?.selectedOptions[0].text,
        select,
      },
    });
    if (language === "rs") {
      $("target").textContent = "Single-threaded";
      $("toolchain").textContent = "wasm32-wasip1 · rust-analyzer";
      $("checks").textContent = "Rust 2024";
      updateDocumentState();
      position();
      return;
    }
    $("checks").textContent =
      language === "zig"
        ? "Debug · AddressSanitizer · Error tracing"
        : "Debug · AddressSanitizer · UndefinedBehaviorSanitizer";
    $("target").textContent = interactive
      ? "Threads enabled"
      : "Single-threaded";
    $("target").classList.toggle("enabled", interactive);
    const menu = standards[language];
    const preview = menu && ["c2y", "c++26"].includes(menu.value);
    $("toolchain").textContent =
      "wasm32-wasi  ·  " +
      (menu
        ? "Clang 22 · " +
          menu.selectedOptions[0].text +
          (preview ? " preview" : "")
        : "Zig " + $("zigVersion").textContent + " · ZLS");
    $("toolchain").title = ["complete", "hover", "definition", "back"]
      .map((id) => shortcutTitle(actionById.get(id).label, id))
      .join(" · ");
    updateDocumentState();
    position();
  }
  function updateDocumentState() {
    if (library?.book) {
      $("documentState").textContent = "Local PDF · Read only";
      return;
    }
    if (library?.manual) {
      $("documentState").textContent = library.manual.history.length
        ? "Manual · Ctrl+O back · q to close"
        : "Manual · q to close";
      return;
    }
    $("documentState").textContent = library
      ? (library.page
          ? "Reference"
          : language === "zig"
            ? "Zig std"
            : "Header") + " · Read only"
      : binary
        ? "Binary · Read only"
        : filePath && busy
          ? "Read only during run"
          : filePath
            ? "UTF-8 · Project file"
            : example
              ? "Temporary · Kept in this tab"
              : "Spaces: " + editor.getOption("indentUnit");
  }

  const openedGroups = new Set(["Basics"]);
  function updateExampleHint(item, name, doc) {
    const spec = examples[language][name];
    if (!spec) return;
    const hint = spec.race
      ? "No data race detector"
      : spec.diagnostic
        ? spec.code
          ? "Expected runtime error"
          : "Expected leak report"
        : "";
    if (!hint) return;
    const original = !doc || doc.isClean();
    item.title = original ? name + " · " + hint : name;
    if (original) item.setAttribute("aria-description", hint);
    else item.removeAttribute("aria-description");
    if (item.classList.contains("active")) {
      let note = item.querySelector("small");
      if (!note) {
        note = el("small", hint);
        item.append(note);
      }
      note.hidden = !original;
    }
  }
  function showExamples() {
    const filter = $("filter").value.trim().toLowerCase(),
      groups = new Map();
    const catalog = $("catalog");
    catalog.replaceChildren();
    for (const [name, spec] of Object.entries(examples[language])) {
      if (
        ![spec.group, spec.section, name]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(filter)
      )
        continue;
      if (name === "Supports") {
        const item = button(name, () => select(language, name), "code");
        item.append(name);
        item.className = "reference";
        if (example === name) {
          item.classList.add("active");
          item.setAttribute("aria-current", "true");
        }
        catalog.append(item);
        continue;
      }
      if (!groups.has(spec.group)) groups.set(spec.group, []);
      groups.get(spec.group).push(name);
    }
    if (!groups.size && !catalog.childElementCount)
      catalog.append(el("p", "No matching examples"));
    function folder(group, count) {
      const details = el("details"),
        summary = el("summary");
      summary.append(icon("chevron"), group, el("small", count));
      details.append(summary);
      details.open = !!filter || openedGroups.has(group);
      details.ontoggle = () => {
        if (!filter && details.isConnected)
          details.open ? openedGroups.add(group) : openedGroups.delete(group);
      };
      return details;
    }
    function list(parent, names) {
      for (const name of names) {
        const item = button(name, () => select(language, name));
        item.textContent = name;
        const active = example === name;
        if (active) {
          item.className = "active";
          item.setAttribute("aria-current", "true");
        }
        updateExampleHint(item, name, active ? sourceDoc : null);
        parent.append(item);
      }
    }
    for (const group of exampleGroups) {
      const names = groups.get(group);
      if (!names) continue;
      const details = folder(group, names.length);
      if (group === "Safety") {
        for (const section of safetySections) {
          const items = names.filter(
            (name) => examples[language][name].section === section,
          );
          if (!items.length) continue;
          const child = folder(section, items.length);
          list(child, items);
          details.append(child);
        }
      } else list(details, names);
      catalog.append(details);
    }
    if (!filter)
      catalog.querySelector(".active")?.scrollIntoView({ block: "nearest" });
  }
  // Main stays outside the runtime tree so a program cannot replace its own source.
  function select(lang, name = null) {
    if (busy) return;
    const switching = !!language;
    if (lang !== language || name !== example) changeSource(lang, name);
    openFile("");
    if (vimEnabled && switching) editor.focus();
  }
  function changeSource(lang, name = null) {
    jumps.length = futureJumps.length = 0;
    lessonApp.saveDraft();
    if (activeConsole === tests) selectConsole(build);
    lessonApp.testRequest = 0;
    cancelCheck();
    saveFile();

    if (language) {
      const draft = example ? activeDirectory : mains.get(language);
      draft.stdin = stdin.value;
      draft.args = programArgs.value;
    }
    switchDirectory(lang, name);
    language = lang;
    if (editorPrefs.language !== lang) {
      editorPrefs.language = lang;
      editorPrefs.save();
    }
    example = name;
    for (const b of document.querySelectorAll("[data-lang]")) {
      b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
      const menu = standards[b.dataset.lang];
      if (menu) b.hidden = lang === b.dataset.lang;
    }
    const draft = example ? activeDirectory : mains.get(lang);
    sourceDoc = draft.doc;
    stdin.value = draft.stdin;
    programArgs.value = draft.args;
    refreshArgs();
    refreshInputLinks();
    if (example) {
      const spec = examples[lang][example];
      openedGroups.add(spec.group);
      if (spec.section) openedGroups.add(spec.section);
    }
    $("filter").value = "";
    $("filter").hidden = true;
    showExamples();
    if (busy) clearDiagnostics();
    else resetConsole();
    lessonApp.activeBuffer();
    scheduleCheck();
  }
  $("filterButton").onclick = () => {
    const input = $("filter");
    input.hidden = !input.hidden;
    if (input.hidden) {
      input.value = "";
      showExamples();
    } else input.focus();
  };
  $("filter").oninput = showExamples;
  $("filter").onkeydown = (e) => {
    if (e.key === "Escape") $("filterButton").click();
  };

  // Project files are also visible at runtime. Only main is a build root.
  let files = [],
    fileDirty = false,
    saveTimer,
    lineEnd = "\n";
  const expanded = new Set(),
    fileDocs = new Map();
  const leaf = (path) => path.split("/").pop();
  const parent = (path) => path.substring(0, path.lastIndexOf("/"));
  const join = (base, name) => (base ? base + "/" + name : name);
  function lookup(path, data = files) {
    if (path)
      for (const name of path.split("/")) {
        if (!Array.isArray(data)) return;
        data = data.find(([n]) => n === name)?.[1];
      }
    return data;
  }
  function filesChanged() {
    // Cancel the old check before arming the timer for the new contents.
    if (checkTask) cancelCheck();
    jumps.length = futureJumps.length = 0;
    clearDiagnostics();
    hideHover();
    hideSignature();
    scheduleInlays(true);
    scheduleCheck();
  }
  function commit(edit = false) {
    if (!edit) filesChanged();
    snapshotFiles();
    fileStore.setFiles(files);
  }
  function saveFile() {
    clearTimeout(saveTimer);
    if (!fileDirty) return;
    const entry = lookup(parent(filePath)).find(([n]) => n === leaf(filePath));
    entry[1] = new TextEncoder().encode(editor.getValue(lineEnd));
    commit(true);
    fileDirty = false;
  }
  function mainSourceChanged(compiling = false) {
    jumps.length = futureJumps.length = 0;
    const item = $("catalog").querySelector("button.active");
    if (item) updateExampleHint(item, example, sourceDoc);
    clearDiagnostics();
    if (inputLineCount !== sourceDoc.lineCount()) refreshInputLinks();
    if (compiling) revision++;
    else scheduleCheck();
  }
  editor.on("change", (cm, change) => {
    // One formatting pass can contain hundreds of small edits. Refresh once.
    if (library || change.origin === "*format-source") return;
    playground.noteActivity();
    if (!filePath) return mainSourceChanged();
    if (bridge.editingLesson) lessonApp.markWorking();
    if (busy || binary) return;
    filesChanged();
    fileDirty = true;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveFile, 350);
  });
  function flushFiles() {
    lessonApp.saveDraft();
    saveFile();
  }
  window.addEventListener("pagehide", flushFiles);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) flushFiles();
  });
  function preview(bytes) {
    const lines = [
      "Binary file · " + bytes.byteLength.toLocaleString() + " bytes",
      "",
    ];
    for (let i = 0; i < Math.min(4096, bytes.length); i += 16) {
      const row = bytes.subarray(i, i + 16);
      const hex = Array.from(row, (b) => b.toString(16).padStart(2, "0")).join(
        " ",
      );
      lines.push(
        i.toString(16).padStart(8, "0") +
          "  " +
          hex.padEnd(47) +
          "  " +
          Array.from(row, (b) =>
            b >= 32 && b < 127 ? String.fromCharCode(b) : ".",
          ).join(""),
      );
    }
    if (bytes.length > 4096)
      lines.push("… Preview limited to the first 4096 bytes.");
    return lines.join("\n");
  }
  function readDoc(path) {
    const data = lookup(path);
    try {
      if (data.includes(0)) throw new Error("Binary");
      const text = new TextDecoder("utf-8", {
        fatal: true,
        ignoreBOM: true,
      }).decode(data);
      const ext = leaf(path).split(".").pop().toLowerCase();
      return {
        doc: new CM.Doc(
          text,
          projectSource(path)
            ? modes[language]
            : Object.hasOwn(modes, ext)
              ? modes[ext]
              : null,
        ),
        eol: text.match(/\r\n?|\n/)?.[0] || "\n",
        binary: false,
      };
    } catch {
      return { doc: new CM.Doc(preview(data), null), binary: true };
    }
  }
  function openFile(path, closeTab = false, standard = null) {
    ++docRequest;
    if (filePath != null && !standard && filePath !== path)
      previousFile = filePath;
    if (
      standard !== library ||
      path !== filePath ||
      (!path && editor.getDoc() !== sourceDoc)
    )
      normalMode();
    saveFile();
    latestQuery++;
    $("toolchain").removeAttribute("aria-busy");
    hideHover();
    hideSignature();
    navigationId++;
    editor.closeHint();
    playground.noteActivity();
    if (standard?.manual && standard !== library) {
      standard.manual.origin = library;
      standard.manual.path = filePath;
    }
    library = standard;
    filePath = library ? null : path;
    if (closeTab) previewPath = "";
    if (path) previewPath = path;
    displayDocument();
    workspace.classList.remove("open");
    showTabs();
    showFiles();
    updateStatusBar();
  }
  function displayDocument() {
    lessonApp.bookTab = library?.book || "";
    $("editor").classList.toggle("bookOpen", !!library?.book);
    wrapper.inert = !!library?.book;
    const web = library?.web ?? null;
    if (visibleManual !== web) {
      visibleManual?.hide();
      visibleManual = web;
      $("editor").classList.toggle("webManual", !!web);
      // Keep Find and Copy clear of reflowing prose when the article scrolls.
      if (web && language !== "zig") reader.append($("editorTools"));
      else $("editor").insertBefore($("editorTools"), $("showIO"));
    }
    showDocBar();
    const path = filePath;
    if (path && !fileDocs.has(path)) fileDocs.set(path, readDoc(path));
    const file = fileDocs.get(path);
    binary = !!file?.binary;
    lineEnd = file?.eol || "\n";
    const doc = library?.doc ?? file?.doc ?? sourceDoc;
    // Highlighting the parentheses in links like read(2) would replace the
    // clicked span between mousedown and mouseup, cancelling the click.
    editor.setOption("matchBrackets", !library?.page);
    if (editor.getDoc() !== doc) editor.swapDoc(doc);
    // The bundled Vim search parser also reads this flag instead of inferring
    // case sensitivity from capital letters in the query.
    editor.state.playgroundFoldCase = editor.getMode().name !== "source";
    editor.setOption(
      "lineWrapping",
      !!library?.manual || !!library?.page || !!library?.trace,
    );
    editor.setOption("readOnly", !!library || binary || (!!path && busy));
    editor
      .getInputField()
      .setAttribute(
        "aria-label",
        library?.path ||
          path ||
          (example ? bufferName(exampleBuffer) : "Source code"),
      );
    updateBrackets();
    if (web) {
      web.show();
      web.selection(false);
    }
  }
  // Standard and Vim navigation share the same buffers as the sidebar.
  let previousFile = null;
  function sortedEntries(entries) {
    return entries
      .slice()
      .sort(
        ([a, x], [b, y]) =>
          Array.isArray(y) - Array.isArray(x) || a.localeCompare(b),
      );
  }
  function bufferPaths() {
    const paths = sourceBuffers();
    function visit(base, entries) {
      for (const [name, data] of sortedEntries(entries)) {
        const path = join(base, name);
        if (Array.isArray(data)) visit(path, data);
        else paths.push(path);
      }
    }
    visit("", files);
    return paths;
  }
  function goToFile(path, focus = true) {
    if (path === exampleBuffer) {
      openFile("");
      if (focus) editor.focus();
      return;
    }
    if (example && path === "") {
      if (busy) return notify("Stop the example before returning to main.");
      changeSource(language);
    }
    if (path == null || (path && !(lookup(path) instanceof Uint8Array))) {
      notify(path ? "File not found: " + path : "No matching file");
      return;
    }
    for (let dir = parent(path); dir; dir = parent(dir)) expanded.add(dir);
    openFile(path);
    $("tree").querySelector(".current")?.scrollIntoView({ block: "nearest" });
    if (focus) editor.focus();
  }
  function alternateFile() {
    goToFile(library || example ? "" : previousFile);
  }
  function visitBuffer(step) {
    const paths = bufferPaths();
    const index = paths.indexOf(activeBuffer());
    goToFile(
      paths[index < 0 ? 0 : (index + step + paths.length) % paths.length],
    );
  }
  function editFile(name) {
    if (!name) return;
    if (name === "#") return alternateFile();
    if (example && name === bufferName(exampleBuffer))
      return goToFile(exampleBuffer);
    goToFile(name === mainName() ? "" : name.replace(/^\.?\//, ""));
  }
  CM.Vim.defineEx("edit", "e", (cm, { argString }) =>
    editFile(argString?.trim()),
  );
  CM.Vim.defineEx("buffer", "b", (cm, { argString }) => {
    const name = argString?.trim();
    if (/^\d+$/.test(name)) goToFile(bufferPaths()[Number(name) - 1]);
    else editFile(name);
  });
  CM.Vim.defineEx("bnext", "bn", () => visitBuffer(1));
  CM.Vim.defineEx("bprevious", "bp", () => visitBuffer(-1));
  CM.Vim.defineEx("ls", "ls", (cm) => {
    const lines = bufferPaths().map(
      (p, i) => i + 1 + (p === activeBuffer() ? " % " : "   ") + bufferName(p),
    );
    cm.openNotification(el("pre", lines.join("\n"), "cm-vim-message"), {
      bottom: true,
      duration: 5000,
    });
  });

  // A trailing × on its own can look like it belongs to the pinned file.
  const tabEdges = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        entry.target.classList.toggle("clipped", entry.intersectionRatio < 0.5);
    },
    { root: $("tabs"), threshold: 0.5 },
  );
  function showTabs() {
    tabEdges.disconnect();
    const tabs = $("tabs"),
      strip = el("div");
    const left = $("tabScroll")?.scrollLeft ?? 0;
    strip.id = "tabScroll";
    tabs.replaceChildren();
    const paths = sourceBuffers();
    if (previewPath && (!library || library.page || library.book))
      paths.push(previewPath);
    for (const path of paths) {
      const active = path === activeBuffer(),
        temporary = path === exampleBuffer;
      const tab = el("div", undefined, "tab" + (active ? " active" : ""));
      if (temporary) tab.classList.add("exampleTab");
      const link = button(bufferName(path), () => goToFile(path, vimEnabled));
      link.setAttribute("aria-pressed", String(active));
      link.append(
        path && !temporary ? icon("file") : languageIcon(),
        el("span", leaf(bufferName(path))),
      );
      tab.append(link);
      if (path) {
        const close = button(
          "Close " + bufferName(path),
          () => (temporary ? goToFile("") : openFile("", true)),
          "close",
        );
        close.className = "close";
        tab.append(close);
      }
      (path ? strip : tabs).append(tab);
    }
    if (library && !library.page && !library.book) {
      const tab = el("div", undefined, "tab active");
      const link = button(library.path + " (read only)", () => editor.focus());
      link.setAttribute("aria-pressed", "true");
      link.append(languageIcon(), el("span", library.path));
      const close = button(
        "Close " + library.path,
        () => openFile(""),
        "close",
      );
      close.className = "close";
      tab.append(link, close);
      strip.append(tab);
    }
    for (const item of docTabs.values()) {
      if (!inContext(item)) continue;
      const active = item === library;
      const tab = el(
        "div",
        undefined,
        "tab manTab" + (active ? " active" : ""),
      );
      const link = button(
        item.path + " (read only)",
        () => activateDoc(item),
        "book",
      );
      link.setAttribute("aria-pressed", String(active));
      link.append(el("span", item.path));
      const close = button("Close " + item.path, () => closeDoc(item), "close");
      close.className = "close";
      tab.append(link, close);
      strip.append(tab);
    }
    if (strip.childElementCount) {
      tabs.append(strip);
      for (const tab of strip.children) tabEdges.observe(tab);
      const menu = el("label");
      menu.id = "moreTabs";
      menu.title = "All open tabs";
      const select = el("select");
      select.setAttribute("aria-label", menu.title);
      const links = Array.from(
        tabs.querySelectorAll(".tab>button:first-child"),
      );
      links.forEach((link, i) =>
        select.add(
          new Option(
            link.textContent,
            String(i),
            false,
            link.getAttribute("aria-pressed") === "true",
          ),
        ),
      );
      select.onchange = () => links[select.selectedIndex].click();
      menu.append(icon("chevron"), select);
      menu.hidden = true;
      tabs.append(menu);
      fitTabs(left);
    }
  }
  // The main file stays pinned. Give the other tabs all the space up to the
  // picker and reveal the selection only on activation or a layout change.
  function fitTabs(previousLeft) {
    const menu = $("moreTabs"),
      strip = $("tabScroll");
    if (!menu) return;
    const left = previousLeft ?? strip.scrollLeft;
    menu.hidden = true;
    if (strip.scrollWidth <= strip.clientWidth) return;
    menu.hidden = false;
    strip.scrollLeft = left;
    const active = strip.querySelector(".active");
    if (!active) return;
    const view = strip.getBoundingClientRect(),
      tab = active.getBoundingClientRect();
    if (tab.left < view.left) strip.scrollLeft += tab.left - view.left;
    else if (tab.right > view.right) strip.scrollLeft += tab.right - view.right;
  }
  new ResizeObserver(() => fitTabs()).observe($("tabs"));
  $("tabs").addEventListener(
    "wheel",
    (event) => {
      const strip = $("tabScroll");
      if (
        !strip ||
        strip.scrollWidth <= strip.clientWidth ||
        event.ctrlKey ||
        event.metaKey
      )
        return;
      // Keep horizontal trackpad gestures native. A mouse notch moves part of a tab.
      if (
        Math.abs(event.deltaX) > Math.abs(event.deltaY) &&
        strip.contains(event.target)
      )
        return;
      const delta =
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
          ? event.deltaX
          : event.deltaY;
      const unit =
        event.deltaMode === 1
          ? 14
          : event.deltaMode === 2
            ? strip.clientWidth
            : 0.5;
      event.preventDefault();
      strip.scrollLeft += Math.max(-48, Math.min(48, delta * unit));
    },
    { passive: false },
  );
  // Preserve the DOM nodes for unchanged entries, including focus and scroll.
  let fileRows = new Map();
  function makeFileRow(path, folder, depth) {
    const row = el("div", undefined, "row");
    if (depth) row.style.paddingLeft = depth * 15 + "px";
    const item = button(bufferName(path), () => {
      if (!folder) return goToFile(path, vimEnabled);
      expanded.has(path) ? expanded.delete(path) : expanded.add(path);
      showFiles();
    });
    if (folder) {
      row.dataset.folder = path;
      item.append(icon("chevron", "arrow"), icon("files", "folder"));
    } else
      item.append(
        path && path !== exampleBuffer ? icon("file") : languageIcon(),
      );
    item.append(el("span", leaf(bufferName(path))));
    if (path === exampleBuffer) {
      item.append(el("small", "temp", "temporary"));
      item.title = "Temporary example · Kept in this tab";
    }
    if (path === mainName() || path === bufferName(exampleBuffer))
      item.append(el("small", "data"));
    const more = button(
      "Actions for " + bufferName(path),
      (e) => showMenu(e.currentTarget, path),
      "more",
    );
    more.setAttribute("aria-haspopup", "true");
    row.append(item, more);
    row.oncontextmenu = (e) => {
      e.preventDefault();
      showMenu(more, path);
    };
    return { row, item, folder, language };
  }
  function showFiles() {
    const tree = $("tree"),
      next = new Map();
    const empty = files.length === 0;
    if ($("clearFiles").disabled !== empty) $("clearFiles").disabled = empty;
    function showEntry(path, folder, depth) {
      let entry = fileRows.get(path);
      if (!entry || entry.folder !== folder || entry.language !== language)
        entry = makeFileRow(path, folder, depth);
      next.set(path, entry);
      const { row, item } = entry;
      if (folder) {
        const open = String(expanded.has(path));
        if (item.getAttribute("aria-expanded") !== open)
          item.setAttribute("aria-expanded", open);
      } else {
        const active = path === activeBuffer();
        if (row.classList.contains("current") === active) return;
        row.classList.toggle("current", active);
        if (active) item.setAttribute("aria-current", "true");
        else item.removeAttribute("aria-current");
      }
    }
    function directory(entries, base, depth) {
      for (const [name, data] of sortedEntries(entries)) {
        const path = join(base, name),
          folder = Array.isArray(data);
        showEntry(path, folder, depth);
        if (folder && expanded.has(path)) directory(data, path, depth + 1);
      }
    }
    for (const path of sourceBuffers()) showEntry(path, false, 0);
    directory(files, "", 0);
    for (const [path, entry] of fileRows)
      if (next.get(path) !== entry) entry.row.remove();
    let cursor = tree.firstElementChild;
    for (const { row } of next.values()) {
      if (row === cursor) cursor = cursor.nextElementSibling;
      else tree.insertBefore(row, cursor);
    }
    fileRows = next;
  }
  function sameFile(a, b) {
    if (
      !(a instanceof Uint8Array) ||
      !(b instanceof Uint8Array) ||
      a.length !== b.length
    )
      return false;
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }
  function sameTree(a, b) {
    if (!Array.isArray(a) || !Array.isArray(b)) return sameFile(a, b);
    return (
      a.length === b.length &&
      a.every(
        ([name, value], i) => b[i][0] === name && sameTree(value, b[i][1]),
      )
    );
  }
  function refreshFiles(force = false) {
    // A run returns a fresh snapshot, even for an unchanged filesystem. Only
    // invalidate cached documents whose bytes changed, including binary previews.
    const next = fileStore.getFiles();
    if (!force && sameTree(files, next)) return;
    for (const path of fileDocs.keys()) {
      if (!sameFile(lookup(path), lookup(path, next))) fileDocs.delete(path);
    }
    files = next;
    snapshotFiles();
    if (previewPath && !(lookup(previewPath) instanceof Uint8Array)) {
      previewPath = "";
      if (filePath) return openFile("");
      if (!library) showTabs();
    }
    if (filePath && !fileDocs.has(filePath)) {
      normalMode();
      displayDocument();
      updateDocumentState();
    }
    showFiles();
  }
  function download(path) {
    saveFile();
    const data =
      path === exampleBuffer
        ? sourceDoc.getValue()
        : path
          ? lookup(path)
          : mains.get(language).doc.getValue();
    const a = el("a");
    a.href = URL.createObjectURL(
      new Blob([data], { type: "application/octet-stream" }),
    );
    a.download = leaf(bufferName(path));
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function closeMenu() {
    $("menu").hidden = true;
  }
  function showMenu(anchor, path) {
    const menu = $("menu");
    if (!menu.hidden && menu.anchor === anchor) return closeMenu();
    menu.anchor = anchor;
    menu.replaceChildren();
    function add(text, glyph, action, disabled = busy, danger = false) {
      const b = button(
        text,
        () => {
          closeMenu();
          action();
        },
        glyph,
      );
      b.append(text);
      b.disabled = disabled;
      if (danger) b.className = "danger";
      menu.append(b);
    }
    const folder = path && Array.isArray(lookup(path));
    if (folder) {
      add("New file", "new", () => create(false, path));
      add("New folder", "folder", () => create(true, path));
      add("Upload files", "upload", () => chooseFiles(path));
    } else add("Download", "download", () => download(path), false);
    if (path && path !== exampleBuffer) {
      add("Rename", "pen", () => rename(path));
      add("Delete", "trash", () => remove(path), busy, true);
    }
    const bounds = anchor.getBoundingClientRect();
    menu.hidden = false;
    menu.style.top =
      Math.max(
        6,
        Math.min(innerHeight - menu.offsetHeight - 8, bounds.bottom + 4),
      ) + "px";
    menu.style.left =
      Math.max(6, Math.min(innerWidth - menu.offsetWidth - 8, bounds.left)) +
      "px";
    menu.querySelector("button:enabled")?.focus({ preventScroll: true });
  }
  document.addEventListener("pointerdown", (e) => {
    if (!$("menu").contains(e.target) && !$("menu").anchor?.contains(e.target))
      closeMenu();
  });
  // A path prompt must never make the workspace inert. Close it before
  // handling the next click or keyboard focus change outside the form.
  function dismissPathPrompt(e) {
    const dialog = $("prompt");
    if (
      dialog.open &&
      dialog.classList.contains("pathPrompt") &&
      !dialog.contains(e.target)
    )
      dialog.close();
  }
  document.addEventListener("pointerdown", dismissPathPrompt, true);
  document.addEventListener("focusin", dismissPathPrompt);
  $("prompt").addEventListener("keydown", (e) => {
    if (
      e.key === "Escape" &&
      !e.isComposing &&
      e.currentTarget.classList.contains("pathPrompt")
    ) {
      e.preventDefault();
      e.stopPropagation();
      e.currentTarget.close();
    }
  });
  function ask(title, label, initial, action, confirm = "Create") {
    const dialog = $("prompt"),
      input = $("path");
    if (dialog.open) dialog.close();
    editor.closeHint();
    dialog.classList.toggle("pathPrompt", initial !== null);
    $("promptTitle").textContent = title;
    $("promptText").textContent = label;
    $("confirm").textContent = confirm;
    $("confirm").classList.toggle("destructive", initial === null);
    $("error").textContent = "";
    input.hidden = initial === null;
    input.value = initial ?? "";
    $("dialogForm").onsubmit = (e) => {
      e.preventDefault();
      try {
        if (busy) throw new Error("Wait for the program to finish.");
        saveFile();
        action(input.value.trim());
        dialog.close();
      } catch (error) {
        $("error").textContent = error.message;
      }
    };
    if (input.hidden) {
      dialog.showModal();
      $("cancel").focus();
    } else {
      dialog.style.setProperty(
        "--path-width",
        Math.max(180, $("sidebar").clientWidth - 16) + "px",
      );
      dialog.show();
      input.focus({ preventScroll: true });
      input.setSelectionRange(input.value.length, input.value.length);
    }
  }
  $("cancel").onclick = () => $("prompt").close();
  function validName(name) {
    if (!name || name === "." || name === ".." || /[\/\\\x00-\x1f]/.test(name))
      throw new Error("Use a valid file or folder name.");
  }
  function insert(path, data) {
    const parts = path.split("/");
    parts.forEach(validName);
    if (path === mainName() || lookup(path) !== undefined)
      throw new Error("That name is already in use.");
    let dir = files,
      base = "";
    for (const name of parts.slice(0, -1)) {
      base = join(base, name);
      let next = dir.find(([n]) => n === name)?.[1];
      if (next === undefined) {
        if (base === mainName())
          throw new Error("The main file cannot be a folder.");
        next = [];
        dir.push([name, next]);
      }
      if (!Array.isArray(next)) throw new Error(base + " is a file.");
      expanded.add(base);
      dir = next;
    }
    dir.push([leaf(path), data]);
  }
  function create(folder, base = "") {
    ask(
      folder ? "New folder" : "New file",
      "Relative path in the program directory",
      base ? base + "/" : "",
      (path) => {
        insert(path, folder ? [] : new Uint8Array());
        commit();
        if (folder) {
          expanded.add(path);
          showFiles();
        } else {
          openFile(path);
          queueMicrotask(() => editor.focus());
        }
        $("tree")
          .querySelector(".current")
          ?.scrollIntoView({ block: "nearest" });
      },
    );
  }
  function rename(path) {
    ask(
      "Rename",
      "New name for " + path,
      leaf(path),
      (name) => {
        validName(name);
        if (name === leaf(path)) return;
        const dest = join(parent(path), name);
        if (lookup(dest) !== undefined || dest === mainName())
          throw new Error("That name is already in use.");
        lookup(parent(path)).find(([n]) => n === leaf(path))[0] = name;
        const renamed = (p) =>
          p === path || p?.startsWith(path + "/")
            ? dest + p.slice(path.length)
            : p;
        previousFile = renamed(previousFile);
        for (const p of [...expanded])
          if (renamed(p) !== p) {
            expanded.delete(p);
            expanded.add(renamed(p));
          }
        previewPath = renamed(previewPath);
        commit();
        fileDocs.clear();
        openFile(renamed(filePath));
      },
      "Rename",
    );
  }
  function remove(path) {
    const folder = Array.isArray(lookup(path));
    ask(
      folder ? "Delete folder?" : "Delete file?",
      path +
        (folder
          ? " and all its contents will be removed."
          : " will be removed."),
      null,
      () => {
        const dir = lookup(parent(path));
        dir.splice(
          dir.findIndex(([name]) => name === leaf(path)),
          1,
        );
        commit();
        refreshFiles(true);
      },
      "Delete",
    );
  }
  function clearFiles() {
    ask(
      example ? "Clear this example’s files?" : "Clear this exercise’s files?",
      example
        ? "This removes the temporary files for this example. Your exercise files will be kept."
        : "This deletes the files shared by all languages in this exercise. Your main files will be kept.",
      null,
      () => {
        cancelCheck();
        fileStore.clearFiles();
        filesChanged();
        expanded.clear();
        refreshFiles();
      },
      "Clear files",
    );
  }
  let uploadBase = "";
  function chooseFiles(base = "") {
    uploadBase = base;
    $("upload").click();
  }
  $("upload").onchange = async (e) => {
    const items = Array.from(e.target.files),
      base = uploadBase;
    e.target.value = "";
    await importFiles(items, base);
  };
  async function importFiles(items, base) {
    try {
      const lang = language;
      if (busy)
        throw new Error("Wait for the program to finish and try again.");
      const directory = activeDirectory;
      const uploaded = await Promise.all(
        items.map(async (f) => [
          join(base, f.name),
          new Uint8Array(await f.arrayBuffer()),
        ]),
      );
      if (directory !== activeDirectory)
        return notify("Workspace changed. Import the files again.");
      if (language !== lang)
        throw new Error(
          "Language changed. Drop the files again in the intended language.",
        );
      if (busy)
        throw new Error("Wait for the program to finish and try again.");
      saveFile();
      const before = structuredClone(files);
      try {
        for (const [path, data] of uploaded) insert(path, data);
      } catch (error) {
        files = before;
        throw error;
      }
      commit();
      if (uploaded.length) openFile(uploaded[0][0]);
    } catch (error) {
      notify(error.message);
    }
  }
  const filesPane = $("filesPane");
  let dropFolder;
  function resetDrop() {
    filesPane.classList.remove("dropping");
    dropFolder?.classList.remove("dropTarget");
    dropFolder = undefined;
  }
  function isFileDrag(e) {
    return e.dataTransfer?.types.includes("Files");
  }
  document.addEventListener("dragover", (e) => {
    if (!isFileDrag(e)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = busy ? "none" : "copy";
    const folder = e.target.closest("[data-folder]");
    if (folder !== dropFolder) resetDrop();
    dropFolder = folder;
    folder?.classList.add("dropTarget");
    filesPane.dataset.drop = busy
      ? "Wait for the program to finish"
      : "Drop into " + (folder?.dataset.folder || "Files");
    filesPane.classList.add("dropping");
  });
  document.addEventListener("dragleave", (e) => {
    if (!e.relatedTarget) resetDrop();
  });
  document.addEventListener("dragend", resetDrop);
  document.addEventListener("drop", (e) => {
    if (!isFileDrag(e)) return;
    e.preventDefault();
    resetDrop();
    const base = e.target.closest("[data-folder]")?.dataset.folder || "";
    if (
      Array.from(e.dataTransfer.items).some(
        (item) => item.webkitGetAsEntry?.()?.isDirectory,
      )
    ) {
      notify("Drop individual files into the workspace or a folder.");
      return;
    }
    importFiles(Array.from(e.dataTransfer.files), base);
  });
  $("addFile").onclick = () => create(false);
  $("addFolder").onclick = () => create(true);
  $("uploadFiles").onclick = () => chooseFiles();
  $("clearFiles").onclick = clearFiles;

  function status(view, text, kind = "") {
    view.badge.textContent = text;
    view.badge.title = text;
    view.badge.dataset.kind = kind;
    view.log.dataset.kind = kind;
  }
  function updateConsoleActions() {
    const name = activeConsole === build ? "build log" : "output";
    $("copyOutput").title = shortcutTitle("Copy " + name, "copyOutput");
    $("copyOutput").setAttribute("aria-label", "Copy " + name);
    $("clear").title = shortcutTitle("Clear " + name, "clear");
    $("clear").setAttribute("aria-label", "Clear " + name);
  }
  function activateTab(tab) {
    const previous = tab.parentElement.querySelector('[aria-selected="true"]');
    if (previous === tab) return;
    const previousPanel = $(previous.getAttribute("aria-controls"));
    const follow =
      document.activeElement === previous ||
      previousPanel.contains(document.activeElement);
    for (const item of [previous, tab]) {
      const active = item === tab;
      item.setAttribute("aria-selected", String(active));
      item.tabIndex = active ? 0 : -1;
      $(item.getAttribute("aria-controls")).hidden = !active;
    }
    if (follow) tab.focus({ preventScroll: true });
  }
  function selectInput(field) {
    const args = field === programArgs;
    activateTab(args ? $("argsTab") : $("stdinTab"));
    $("clearArgs").hidden = !args;
    $("clearInput").hidden = args;
    if (!args) alignInputLinks();
  }
  function selectConsole(view) {
    if (view === output) selectInput(stdin);
    if (activeConsole === view) return;
    activeConsole = view;
    activateTab(view.tab);
    if (view === output) outputHistory.refresh();
    updateConsoleActions();
  }
  build.tab.onclick = () => selectConsole(build);
  output.tab.onclick = () => selectConsole(output);
  $("argsTab").onclick = () => selectInput(programArgs);
  $("stdinTab").onclick = () => selectInput(stdin);
  stackedIO.addEventListener("change", () => {
    if (stackedIO.matches && !busy && document.activeElement !== stdin)
      selectInput(programArgs);
  });
  for (const list of [$("consoleTabs"), $("inputTabs")]) {
    list.onkeydown = (e) => {
      const [first, last] = list.children;
      if (e.key === "Home") first.click();
      else if (e.key === "End") last.click();
      else if (e.key === "ArrowLeft" || e.key === "ArrowRight")
        (e.target === first ? last : first).click();
      else return;
      e.preventDefault();
    };
  }
  // Only link the pinned main and files inside the compiler's project mount.
  // In particular, a library path ending in main.c isn't the user's draft.
  function sourceDocument(path) {
    if (!path) return sourceDoc;
    if (!(lookup(path) instanceof Uint8Array)) return;
    if (!fileDocs.has(path)) fileDocs.set(path, readDoc(path));
    const file = fileDocs.get(path);
    if (!file.binary) return file.doc;
  }
  function projectPath(name) {
    if (name === mainName() || name === "lib/src/" + mainName()) return "";
    if (!name.startsWith("lib/src/")) return;
    const parts = [];
    for (const part of name.slice(8).split("/")) {
      if (part === "..") parts.pop();
      else if (part && part !== ".") parts.push(part);
    }
    if (parts.length) return parts.join("/");
  }
  function* sourceLocations(text) {
    if (!text.includes(mainName() + ":") && !text.includes("lib/src/")) return;
    const pattern =
      /(?<![\w./\\-])(?:\.?\/)?(lib\/src\/[^:\r\n]+|main\.(?:zig|cpp|c)):(\d+)(?::(\d+))?(?!\w|:\d)/g;
    for (const match of text.matchAll(pattern)) {
      const [label, name, row, column] = match;
      const path = projectPath(name);
      if (path === undefined) continue;
      const line = Number(row) - 1;
      if (line >= 0 && line < sourceDocument(path)?.lineCount())
        yield {
          label,
          index: match.index,
          path,
          line,
          column: Number(column) || 0,
        };
    }
  }
  // Compiler columns count UTF-8 bytes from one. CodeMirror uses UTF-16.
  // A missing column (or zero in debug information) means end of line.
  function sourcePosition(line, column, doc) {
    if (!doc || line < 0 || line >= doc.lineCount()) return;
    const text = doc.getLine(line);
    if (!column) return { line, ch: text.length };
    const bytes = new TextEncoder().encode(text);
    const prefix = bytes.subarray(0, column - 1);
    return {
      line,
      ch: new TextDecoder("utf-8", { ignoreBOM: true }).decode(prefix, {
        stream: true,
      }).length,
    };
  }
  let sourceJump;
  function clearSourceJump() {
    if (!sourceJump) return;
    const { doc, handle, timer } = sourceJump;
    clearTimeout(timer);
    if (doc.getLineNumber(handle) != null)
      doc.removeLineClass(handle, "background", "jumpLine");
    sourceJump = null;
  }
  function goToSource({ path, line, column }) {
    const pos = sourcePosition(line, column, sourceDocument(path));
    if (!pos)
      return notify(
        "This line is no longer in " + (path || sourceName()) + ".",
      );
    openFile(path);
    jumpTo(pos);
  }
  function jumpTo(pos) {
    clearSourceJump();
    const doc = editor.getDoc();
    for (const mark of doc.findMarksAt(pos)) if (mark.__isFold) mark.clear();
    editor.setCursor(pos);
    editor.scrollIntoView(pos, 50);
    editor.focus();
    // Keep the original document and line handle in case the user edits or switches tabs.
    const handle = doc.addLineClass(pos.line, "background", "jumpLine");
    sourceJump = { doc, handle, timer: setTimeout(clearSourceJump, 1850) };
  }
  function appendLinkedText(parent, text, buildMessage = false) {
    let start = 0;
    for (const location of sourceLocations(text)) {
      const { index, label } = location;
      if (start < index) parent.append(text.slice(start, index));
      // Only relabel compiler locations. Program output and stdin stay verbatim.
      const display =
        buildMessage && example && !location.path
          ? label.replace(mainName(), sourceName())
          : label;
      const link = el("a", display, "location");
      link.href = "#editor";
      link.title = "Go to " + display;
      link.setAttribute("aria-label", link.title);
      link.onclick = (event) => {
        event.preventDefault();
        goToSource(location);
      };
      parent.append(link);
      start = index + label.length;
    }
    if (start < text.length) parent.append(text.slice(start));
  }

  // Keep native input, selection and undo. Only the underlined locations in
  // this transparent copy intercept clicks, including on wrapped lines.
  const inputLinks = $("inputLinks");
  let inputLineCount;
  function alignInputLinks() {
    if (!inputLinks.firstChild) return;
    inputLinks.style.width = stdin.clientWidth + "px";
    inputLinks.scrollTop = stdin.scrollTop;
    inputLinks.scrollLeft = stdin.scrollLeft;
  }
  function refreshInputLinks() {
    inputLineCount = sourceDoc.lineCount();
    inputLinks.replaceChildren();
    const text = stdin.value;
    if (!text.includes(mainName() + ":")) return;
    appendLinkedText(inputLinks, text);
    if (text.endsWith("\n")) inputLinks.append(" ");
    alignInputLinks();
  }
  stdin.addEventListener("scroll", alignInputLinks);
  new ResizeObserver(alignInputLinks).observe(stdin);

  // All messages are decorations, so copying and compiling use the original text.
  const diagnostics = [];
  function clearDiagnostics() {
    if (!diagnostics.length) return;
    updateMapMarks();
    editor.operation(() => {
      for (const { doc, handle, style, marker, lens } of diagnostics) {
        doc.removeLineClass(handle, "background", style);
        marker?.clear();
        lens?.clear();
      }
      diagnostics.length = 0;
    });
    refreshProblems();
  }
  // A spelling suggestion such as fwrite is misleading when the exact symbol
  // is available in another SDK header. Keep Clang's full text in Build.
  async function suggestDiagnosticHeader(entry, widget, suffix) {
    const key =
      /^(?:use of undeclared identifier|call to undeclared function) '(\w+)'/.exec(
        entry.message,
      )?.[1];
    if (!key || language === "zig" || entry.warning) return;
    const version = revision;
    try {
      const article = await playground.reference({ ...buildOptions(), key });
      if (!article?.posix || version !== revision || !entry.lens.find()) return;
      const { line, ch, doc } = entry;
      if (
        doc !== sourceDoc ||
        doc.getLine(line).slice(ch, ch + key.length) !== key
      )
        return;
      const info = await playground.lsp({
        ...buildOptions(),
        method: "hover",
        source: doc.getValue(),
        position: { line, character: ch },
      });
      if (!info?.headerEdit || version !== revision || !entry.lens.find())
        return;
      widget.textContent =
        "'" +
        key +
        "' is undeclared. Add " +
        info.headerEdit.newText.trim() +
        suffix;
      entry.lens.changed();
    } catch {
      // The original diagnostic remains useful if language analysis is unavailable.
    }
  }
  function showDiagnostics(text, container, failed) {
    clearDiagnostics();
    const locations =
      /^(?:\.?\/)?(lib\/src\/[^:\r\n]+|main\.(?:zig|cpp|c)):(\d+)(?::(\d+))?: (warning|(?:fatal )?error): (.+)$/gm;
    const fragment = document.createDocumentFragment(),
      byLine = new Map();
    let start = 0,
      errors = 0,
      warnings = 0;
    editor.operation(() => {
      for (const match of text.matchAll(locations)) {
        const [, name, row, column, kind, message] = match;
        const path = projectPath(name);
        if (path === undefined) continue;
        const doc = sourceDocument(path);
        const pos = sourcePosition(Number(row) - 1, Number(column), doc);
        if (!pos) continue;
        const { line, ch } = pos,
          target = doc.getLine(line);
        const warning = kind === "warning";
        if (warning) warnings++;
        else errors++;
        const style = warning ? "warningLine" : "errorLine";
        const handle = doc.addLineClass(line, "background", style);
        const width = target.slice(ch).match(/^\w+|^./u)?.[0].length || 0;
        const marker =
          width &&
          doc.markText(
            { line, ch },
            { line, ch: ch + width },
            {
              className: warning ? "cm-caution" : "cm-problem",
              title: message,
            },
          );
        const entry = {
          doc,
          path,
          handle,
          style,
          marker: marker || null,
          line,
          ch,
          warning,
          message,
        };
        diagnostics.push(entry);
        if (!byLine.has(handle)) byLine.set(handle, []);
        byLine.get(handle).push({ entry, warning, message });
        if (!container) continue;
        appendLinkedText(fragment, text.slice(start, match.index), true);
        const label = el("span", undefined, warning ? "warning" : "failure");
        appendLinkedText(label, match[0], true);
        fragment.append(label);
        start = match.index + match[0].length;
      }
      for (const issues of byLine.values()) {
        issues.sort((a, b) => a.warning - b.warning);
        const { entry, warning, message } = issues[0];
        const { doc, line } = entry;
        const suffix =
          issues.length > 1 ? "  (+" + (issues.length - 1) + ")" : "";
        const widget = el(
          "span",
          message + suffix,
          warning ? "lens warning" : "lens",
        );
        widget.title = issues.map((issue) => issue.message).join("\n");
        // Let CodeMirror place the caret and start a selection at end of line
        // even when the mouse goes down directly on the diagnostic.
        entry.lens = doc.setBookmark(
          { line, ch: doc.getLine(line).length },
          { widget, handleMouseEvents: true },
        );
        suggestDiagnosticHeader(entry, widget, suffix);
      }
    });
    if (container && text) {
      appendLinkedText(fragment, text.slice(start), true);
      container.replaceChildren(fragment);
    }
    const count = errors || warnings,
      label = errors ? "error" : "warning";
    const summary = count ? count + " " + label + (count > 1 ? "s" : "") : "";
    updateMapMarks();
    refreshProblems();
    checkStatus(
      summary || (failed ? "Failed" : "Checked"),
      failed ? "bad" : warnings ? "warning" : "ok",
      text.trim() ||
        (failed ? "Check failed" : "No compiler diagnostics. Check again"),
    );
    return summary;
  }

  // Only compiler messages feed the Build log and the editor's diagnostic count.
  function showBuildReport(text, label, failed, result) {
    const report = el(
      "span",
      text || (failed ? label : "No compiler diagnostics."),
      failed ? "diagnostic" : text ? "warning" : "stdout",
    );
    build.log.replaceChildren(report);
    const summary =
      busy && changedDuringRun ? "" : showDiagnostics(text, report, failed);
    build.log.scrollTop = 0;
    status(
      build,
      failed ? label : summary || label,
      failed ? "bad" : text ? "warning" : "ok",
    );
    if (result.compileMs != null)
      showMetrics(result, result.name === "Running" ? "Run" : null);
    if (failed) selectConsole(build);
  }

  // Both formatters return UTF-16 ranges relative to the original draft. Apply from
  // the end so earlier ranges stay valid. A shared origin groups Undo even
  // when the main document is detached while a reference tab is open.
  async function formattingEdits(source) {
    if (language === "rs") return [];
    try {
      return await playground.lsp({
        ...buildOptions(),
        method: "formatting",
        source,
      });
    } catch (error) {
      notify("Formatting unavailable. " + error.message);
      return [];
    }
  }
  function applyFormatting(edits, compiling) {
    if (!edits.length) return;
    const original = sourceDoc.isClean();
    editor.operation(() => {
      for (let i = edits.length - 1; i >= 0; i--) {
        const { range, newText } = edits[i];
        sourceDoc.replaceRange(
          newText,
          cmPosition(range.start),
          cmPosition(range.end),
          "*format-source",
        );
      }
    });
    // Keep the example's diagnostic hints when only its layout changed.
    if (original) sourceDoc.markClean();
    mainSourceChanged(compiling);
  }
  async function formatSource() {
    const doc = sourceDoc,
      version = revision;
    const edits = await formattingEdits(doc.getValue());
    if (doc !== editor.getDoc() || version !== revision || busy) return;
    if (
      checkTask?.manual &&
      checkTask.revision === revision &&
      !checkTask.cancelled
    )
      return;
    applyFormatting(edits, false);
  }

  // Automatic checks use the same warm compiler as Run. Editing invalidates the
  // result immediately. Run never waits for a check to finish compiling.
  let checkTimer,
    checkTask,
    revision = 0,
    changedDuringRun = false;
  function checkStatus(
    text = "Check",
    kind = "",
    detail = "Check without running",
  ) {
    const check = $("check"),
      label = check.querySelector("span");
    if (
      label.textContent === text &&
      check.dataset.kind === kind &&
      check.dataset.detail === detail
    )
      return;
    label.textContent = text;
    check.dataset.kind = kind;
    check.dataset.detail = detail;
    check.title = shortcutTitle(detail, "check");
  }
  function cancelCheck() {
    clearTimeout(checkTimer);
    checkStatus();
    if (!checkTask) return;
    checkTask.cancelled = true;
    compiler().stop();
    return checkTask.done;
  }
  function scheduleCheck() {
    revision++;
    clearTimeout(checkTimer);
    checkStatus();
    if (busy) {
      changedDuringRun = true;
      return;
    }
    checkTimer = setTimeout(() => checkSource(false), 1200);
  }
  function revealBookConsole() {
    // The mobile reader takes the console's space until a manual action.
    if (library?.book && matchMedia("(max-width:820px)").matches) openFile("");
  }
  async function checkSource(manual) {
    if (busy || loadFailed) return;
    clearTimeout(checkTimer);
    if (manual) {
      revealBookConsole();
      showPanels(true);
      selectConsole(build);
    }
    if (language !== "rs" && !playground.config) {
      const current = revision;
      if (!(await preloadCompiler()) || current !== revision || busy) return;
    }
    if (checkTask) {
      // A manual check must still format a draft being checked in the background.
      if (
        checkTask.revision === revision &&
        !checkTask.cancelled &&
        (!manual || checkTask.manual)
      )
        return;
      const current = revision;
      await cancelCheck();
      if (current !== revision || busy || checkTask) return;
    }
    saveFile();
    const task = { revision, manual, cancelled: false };
    checkTask = task;
    build.log.replaceChildren();
    status(build, "Checking…", "busy");
    checkStatus("Checking…", "busy");
    task.done = performCheck(task);
    await task.done;
  }
  async function performCheck(task) {
    let text = "";
    const current = () =>
      !task.cancelled && !busy && task.revision === revision;
    try {
      if (task.manual) {
        const edits = await formattingEdits(sourceDoc.getValue());
        if (!current()) return;
        applyFormatting(edits, true);
        task.revision = revision;
      }
      const result = await compiler().run({
        ...buildOptions(),
        source: sourceDoc.getValue(),
        compileOnly: true,
        captureOutput: false,
        onEvent(event) {
          if (event.type === "output" || event.type === "warning")
            text += event.text;
        },
      });
      if (!current()) return;
      showBuildReport(
        text,
        result.code ? "Check failed" : "Check passed",
        result.code !== 0,
        result,
      );
    } catch (error) {
      if (current()) {
        showBuildReport(error.message, "Check failed", true, {});
      }
    } finally {
      if (checkTask === task) {
        checkTask = null;
        if (!current() && !busy && !compilerTask) status(build, "Ready");
      }
    }
  }
  $("check").onclick = () => checkSource(true);
  window.addEventListener("pagehide", () => {
    compilerTask = null;
    cancelCheck();
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) preloadCompiler();
  });

  // Keep raw stream runs in bounded blocks. Their row and column coordinates
  // let either scrollbar jump into the history, even within one endless line.
  function virtualOutput(log) {
    const track = el("span", undefined, "outputTrack"),
      slice = el("span", undefined, "outputSlice");
    track.append(slice);
    const measure = el("canvas").getContext("2d");
    let blocks = [],
      row = 0,
      column = 0,
      widest = 0,
      follow = true;
    let frame,
      lastPaint = 0,
      lineHeight,
      charWidth,
      shown = new Map(),
      eof;
    const x = { position: 0, last: 0, scale: 1 },
      y = { position: 0, last: 0, scale: 1 };
    function measureFont(style) {
      measure.font = style.fontSize + " " + style.fontFamily;
      charWidth = measure.measureText("0").width;
      lineHeight = parseFloat(style.lineHeight);
    }
    measureFont(getComputedStyle(log));

    // ASCII takes one cell per character. Measure fallback glyphs such as emoji
    // only when needed and keep tabs aligned with the console's four-cell stops.
    function advance(text) {
      let start = 0;
      for (;;) {
        const tab = text.indexOf("\t", start);
        const part = text.slice(start, tab < 0 ? text.length : tab);
        column += /[^\x00-\x7f]/.test(part)
          ? measure.measureText(part).width / charWidth
          : part.length;
        if (tab < 0) break;
        column += 4 - (column % 4);
        start = tab + 1;
      }
      widest = Math.max(widest, column);
    }
    function blockAt(line, col) {
      let lo = 0,
        hi = blocks.length;
      while (lo + 1 < hi) {
        const mid = Math.floor((lo + hi) / 2),
          block = blocks[mid];
        if (block.row < line || (block.row === line && block.column <= col))
          lo = mid;
        else hi = mid;
      }
      return lo;
    }
    function newBlock() {
      const block = {
        text: "",
        runs: [],
        starts: [0],
        row,
        column,
        closed: false,
      };
      blocks.push(block);
      return block;
    }
    function append(stream, text) {
      if (!text) return;
      let start = 0;
      while (start < text.length) {
        let block = blocks.at(-1);
        // A new stream can start a link even when the previous one ended
        // in the middle of a word. Leave room for the whole location.
        if (
          !block ||
          block.closed ||
          (block.text.length >= 1984 && block.runs.at(-1) !== stream)
        )
          block = newBlock();
        const room = 2048 - block.text.length;
        let chunk = text.slice(start, start + room);
        // Prefer a boundary outside a source location, even when its line
        // and column arrive in different writes. Never split a surrogate pair.
        const tail = Math.max(0, room - 64);
        if (chunk.length > tail) {
          const at = chunk.slice(tail).search(/[^\w./\\:\r\uD800-\uDBFF-]/);
          if (at >= 0) {
            chunk = chunk.slice(0, tail + at + 1);
            block.closed = true;
          } else if (chunk.length === room) {
            if (/[\uD800-\uDBFF]/.test(chunk.at(-1)))
              chunk = chunk.slice(0, -1);
            block.closed = true;
            if (!chunk) continue;
          }
        }
        let from = 0;
        for (
          let nl = chunk.indexOf("\n");
          nl >= 0;
          nl = chunk.indexOf("\n", from)
        ) {
          advance(chunk.slice(from, nl));
          from = nl + 1;
          row++;
          column = 0;
          block.starts.push(block.text.length + from);
          if (block.starts.length > 64 || block.text.length + from >= 1024) {
            chunk = chunk.slice(0, from);
            block.closed = true;
            break;
          }
        }
        if (from < chunk.length) advance(chunk.slice(from));
        if (block.runs.at(-1) !== stream)
          block.runs.push(block.text.length, stream);
        block.text += chunk;
        start += chunk.length;
      }
      schedule();
    }
    function finish() {
      eof = el("span", undefined, "outputEof");
      eof.title = blocks.at(-1).text.endsWith("\n")
        ? "End of output after a newline"
        : "End of output without a final newline";
      eof.setAttribute("role", "img");
      eof.setAttribute("aria-label", eof.title);
      schedule(true);
    }
    function renderRow(line, first, last) {
      const node = el("span", undefined, "outputRow");
      for (let i = first; i <= last; i++) {
        const { text, starts, runs, row } = blocks[i],
          from = starts[line - row],
          to = starts[line - row + 1] ?? text.length;
        for (let j = 0; j < runs.length && runs[j] < to; j += 2) {
          const end = Math.min(to, runs[j + 2] ?? to);
          if (end <= from) continue;
          const part = el("span", undefined, runs[j + 1]);
          appendLinkedText(part, text.slice(Math.max(from, runs[j]), end));
          node.append(part);
        }
      }
      return node;
    }
    function schedule(urgent = false) {
      if (log.hidden || !blocks.length || frame !== undefined) return;
      frame = requestAnimationFrame((time) => {
        frame = undefined;
        if (!urgent && time - lastPaint < 30) {
          schedule();
          return;
        }
        lastPaint = time;
        paint();
      });
    }
    function readScroll() {
      if (log.scrollTop !== y.last) {
        y.last = log.scrollTop;
        y.position = y.last * y.scale;
        follow = y.last >= log.scrollHeight - log.clientHeight - 2;
      }
      if (log.scrollLeft !== x.last) {
        x.last = log.scrollLeft;
        x.position = x.last * x.scale;
      }
    }
    // Browsers clamp very large CSS boxes. Compress the scrollbar ranges
    // independently, leaving the visible text at its natural size.
    function extent(axis, size, viewport) {
      const length = Math.min(size, 8000000);
      axis.limit = Math.max(0, size - viewport);
      axis.scale = length > viewport ? axis.limit / (length - viewport) : 1;
      axis.position = Math.min(axis.position, axis.limit);
      return length;
    }
    function paint() {
      if (log.hidden || !log.clientHeight || !blocks.length) return;
      readScroll();
      const style = getComputedStyle(log);
      measureFont(style);
      const height = Math.max(
        1,
        log.clientHeight -
          parseFloat(style.paddingTop) -
          parseFloat(style.paddingBottom),
      );
      const width = Math.max(
        1,
        log.clientWidth -
          parseFloat(style.paddingLeft) -
          parseFloat(style.paddingRight),
      );
      const rows = row + Number(!!eof || !blocks.at(-1).text.endsWith("\n"));
      const eofWidth = eof
        ? parseFloat(style.getPropertyValue("--eof-width"))
        : 0;
      const contentWidth = Math.max(
        widest * charWidth,
        column * charWidth + eofWidth,
      );
      track.style.width = Math.ceil(extent(x, contentWidth, width)) + "px";
      track.style.height = extent(y, rows * lineHeight, height) + "px";
      if (follow) y.position = y.limit;
      const top = y.position / y.scale,
        left = x.position / x.scale;
      // Keep one extra viewport on all sides. Render whole blocks across
      // each row so a source link stays intact at the edge of the viewport.
      const start = Math.max(0, Math.floor((y.position - height) / lineHeight));
      const end = Math.min(
        rows,
        Math.ceil((y.position + 2 * height) / lineHeight),
      );
      const from = Math.max(0, (x.position - width) / charWidth),
        to = (x.position + 2 * width) / charWidth;
      const next = new Map();
      for (let line = start; line < end; line++) {
        const first = blockAt(line, from),
          last = blockAt(line, to),
          block = blocks[first];
        const tail = blocks[last],
          length = tail.starts[line - tail.row + 1] ?? tail.text.length;
        const old = shown.get(line);
        const entry =
          old?.first === first && old.last === last && old.length === length
            ? old
            : { first, last, length, node: renderRow(line, first, last) };
        const offset = block.row === line ? block.column : 0;
        // Preserve tab stops even when the start of this line is off screen.
        const indent = offset % 4;
        entry.node.style.textIndent = indent * charWidth + "px";
        entry.node.style.left =
          left - x.position + (offset - indent) * charWidth + "px";
        if (
          eof &&
          line === row &&
          last === blocks.length - 1 &&
          eof.parentNode !== entry.node
        )
          entry.node.append(eof);
        next.set(line, entry);
        if (entry !== old) old?.node.remove();
      }
      for (const [i, { node }] of shown) if (!next.has(i)) node.remove();
      shown = next;
      let before = slice.firstChild;
      for (const { node } of shown.values()) {
        if (before === node) before = before.nextSibling;
        else slice.insertBefore(node, before);
      }
      slice.style.top = top + start * lineHeight - y.position + "px";
      if (!track.parentNode) log.append(track);
      log.scrollTop = top;
      log.scrollLeft = left;
      y.last = log.scrollTop;
      x.last = log.scrollLeft;
    }
    log.addEventListener("scroll", () => {
      if (
        log.hidden ||
        !log.clientHeight ||
        (log.scrollTop === y.last && log.scrollLeft === x.last)
      )
        return;
      readScroll();
      schedule(true);
    });
    // Wheel movement still covers ordinary text distances on compressed axes.
    log.addEventListener(
      "wheel",
      (event) => {
        if (event.ctrlKey) return;
        const horizontal =
          event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY);
        const axis = horizontal ? x : y;
        const delta = horizontal ? event.deltaX || event.deltaY : event.deltaY;
        if (axis.scale <= 1 || !delta || (axis === y && follow && delta > 0))
          return;
        const unit =
          event.deltaMode === 1
            ? lineHeight
            : event.deltaMode === 2
              ? horizontal
                ? log.clientWidth
                : log.clientHeight
              : 1;
        axis.position = Math.max(
          0,
          Math.min(axis.limit, axis.position + delta * unit),
        );
        if (axis === y) follow = y.position >= y.limit;
        event.preventDefault();
        schedule(true);
      },
      { passive: false },
    );
    new ResizeObserver(() => schedule(true)).observe(log);
    function clear() {
      cancelAnimationFrame(frame);
      frame = eof = undefined;
      follow = true;
      row = column = widest = lastPaint = 0;
      for (const axis of [x, y]) {
        axis.position = axis.last = 0;
        axis.scale = 1;
      }
      shown.clear();
      blocks = [];
      slice.replaceChildren();
      log.replaceChildren();
    }
    return {
      append,
      finish,
      clear,
      refresh: () => schedule(true),
      get empty() {
        return !blocks.length;
      },
      text: () => blocks.map((block) => block.text).join(""),
    };
  }
  const outputHistory = virtualOutput(output.log);
  function duration(ms) {
    if (ms >= 1000) return (ms / 1000).toFixed(2) + " s";
    if (ms < 0.01) return "<0.01 ms";
    return ms.toFixed(ms < 1 ? 2 : ms < 100 ? 1 : 0) + " ms";
  }
  // Build and Output share a single footer. Switching or clearing a log
  // never resets the timer. A normal exit replaces it with worker timings.
  let stopClock;
  function showMetrics(
    { compileMs, runMs, cached, bytes, memoryLimitMiB },
    live = null,
  ) {
    stopClock?.();
    const bar = $("metrics");
    bar.replaceChildren();
    function metric(label, value, detail) {
      const item = el("span", label + " ");
      const field = el("b", value);
      item.append(field);
      if (live === label) {
        const start = performance.now();
        const update = () => {
          field.textContent = duration(performance.now() - start);
        };
        const timer = setInterval(update, 100);
        stopClock = () => {
          clearInterval(timer);
          update();
          stopClock = null;
        };
      }
      item.title = detail;
      bar.append(item);
      return item;
    }
    if (compileMs != null) {
      const item = metric(
        "Compile",
        duration(compileMs),
        cached
          ? "Original compile time. This request reused the cached build."
          : "Compilation and linking, excluding compiler loading.",
      );
      if (cached) item.append(" (cached)");
    }
    if (live === "Run") runMs = 0;
    if (runMs != null)
      metric(
        "Run",
        duration(runMs),
        "Elapsed time, including waits for input.",
      );
    if (bytes) bar.append(el("span", (bytes / 1024).toFixed(1) + " KiB"));
    if (runMs != null && memoryLimitMiB)
      metric(
        "RAM limit",
        memoryLimitMiB + " MiB",
        "Maximum Wasm memory shared by the program and all its threads.",
      );
  }
  function clearConsole(view) {
    if (view === tests) return;
    if (view === output) outputHistory.clear();
    else view.log.replaceChildren();
    if (view.badge.dataset.kind !== "busy") status(view, "Ready");
  }
  function resetConsole() {
    stopClock?.();
    $("metrics").replaceChildren();
    clearDiagnostics();
    clearConsole(build);
    clearConsole(output);
  }
  function inputState(open) {
    $("send").hidden = $("eof").hidden = !interactive;
    $("send").disabled = $("eof").disabled = !open;
    stdin.disabled = !interactive || (busy && !open);
    if (!interactive)
      $("inputHint").textContent =
        "Input requires cross-origin isolation. Use python serve.py locally.";
    else if (open)
      $("inputHint").textContent = "Enter to send · Shift+Enter for newline";
    else
      $("inputHint").textContent = busy
        ? "Input closed"
        : "Shift+Enter for a new line";
  }
  // Compilation can still be cancelled immediately. Only an executing guest
  // receives signals. A second primary click can always escape a stuck handler.
  const signalMenu = $("signalMenu"),
    signalToggle = $("signalToggle");
  let executing = false,
    interrupted = false;
  function closeSignals() {
    signalMenu.hidden = true;
    signalToggle.setAttribute("aria-expanded", "false");
  }
  function signalControls(active) {
    executing = active;
    closeSignals();
    signalToggle.hidden = !(active && interactive);
    runButton.classList.toggle("splitStop", !signalToggle.hidden);
    $("stopLabel").textContent = !active
      ? "Stop"
      : interrupted || !interactive
        ? "Force kill"
        : "Interrupt";
    if (active)
      runButton.title = shortcutTitle(
        interrupted || !interactive
          ? "Force kill (SIGKILL)"
          : "Interrupt (SIGINT)",
        "stop",
      );
  }
  function sendSignal(name) {
    closeSignals();
    if (!playground.sendSignal(name)) return;
    if (
      name === "SIGINT" ||
      name === "SIGTERM" ||
      name === "SIGQUIT" ||
      name === "SIGABRT"
    ) {
      interrupted = true;
      signalControls(true);
    }
    if (name !== "SIGKILL") status(output, name + " sent", "busy");
  }
  function stopProgram() {
    if (language === "rs") return rust.stop();
    if (!executing) {
      interrupted = true; // Stop also covers a pending formatter request.
      return compiler().stop();
    }
    sendSignal(interrupted || !interactive ? "SIGKILL" : "SIGINT");
  }
  for (const [label, name] of [
    ["Interrupt", "SIGINT"],
    ["Terminate", "SIGTERM"],
    ["Quit", "SIGQUIT"],
    ["Hang up", "SIGHUP"],
    ["User signal 1", "SIGUSR1"],
    ["User signal 2", "SIGUSR2"],
    ["Alarm", "SIGALRM"],
    ["Abort", "SIGABRT"],
    ["Force kill", "SIGKILL"],
  ]) {
    const item = button(label + " (" + name + ")", () => {
      signalToggle.focus({ preventScroll: true });
      sendSignal(name);
    });
    if (name === "SIGUSR1" || name === "SIGKILL") signalMenu.append(el("hr"));
    if (name === "SIGKILL") item.className = "danger";
    item.append(label, el("code", name));
    signalMenu.append(item);
  }
  signalToggle.onclick = () => {
    if (!signalMenu.hidden) return closeSignals();
    const rect = signalToggle.getBoundingClientRect();
    signalMenu.style.top = rect.bottom + 6 + "px";
    signalMenu.style.right = Math.max(6, innerWidth - rect.right) + "px";
    signalMenu.hidden = false;
    signalToggle.setAttribute("aria-expanded", "true");
    signalMenu.querySelector("button").focus({ preventScroll: true });
  };
  signalMenu.onkeydown = (e) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      closeSignals();
      signalToggle.focus();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const items = [...signalMenu.querySelectorAll("button")];
      items[
        (items.indexOf(e.target) +
          (e.key === "ArrowDown" ? 1 : -1) +
          items.length) %
          items.length
      ].focus();
    }
  };
  for (const type of ["pointerdown", "focusin"])
    document.addEventListener(type, (event) => {
      if (
        !signalMenu.hidden &&
        !signalMenu.contains(event.target) &&
        !signalToggle.contains(event.target)
      )
        closeSignals();
    });
  window.addEventListener("resize", closeSignals);
  function running(value) {
    busy = value;
    interrupted = false;
    signalControls(false);
    for (const id of [
      "fileActions",
      "catalog",
      "languages",
      "clearArgs",
      "check",
    ])
      $(id).disabled = value;
    programArgs.readOnly = value;
    waitingForInput = false;
    inputState(value && interactive);
    runButton.classList.toggle("busy", value);
    runButton.title = value
      ? shortcutTitle("Terminate worker", "stop")
      : shortcutTitle("Compile and run", "run");
    closeMenu();
    if (filePath && !binary) {
      editor.setOption("readOnly", value);
      updateDocumentState();
    }
  }
  function resumeAfterInput() {
    if (!waitingForInput) return;
    waitingForInput = false;
    status(output, "Running…", "busy");
  }
  $("inputForm").onsubmit = (event) => {
    event.preventDefault();
    const line = stdin.value + "\n";
    if (!compiler().writeStdin(line)) return;
    outputHistory.append("submitted", line);
    stdin.value = "";
    refreshInputLinks();
    stdin.focus();
    resumeAfterInput();
  };
  stdin.onkeydown = (event) => {
    if (
      event.key !== "Enter" ||
      event.isComposing ||
      event.shiftKey ||
      event.ctrlKey ||
      event.metaKey
    )
      return;
    event.preventDefault();
    if (busy && interactive) $("inputForm").requestSubmit();
  };
  $("eof").onclick = () => {
    if (!compiler().closeStdin()) return;
    inputState(false);
    resumeAfterInput();
  };

  // Split arguments locally. No shell expansion, substitutions or redirects.
  function parseArgs(text) {
    const args = [];
    let word = "",
      quote = "",
      started = false;
    for (let i = 0; i < text.length; ++i) {
      const ch = text[i],
        next = text[i + 1];
      if (!quote && /\s/.test(ch)) {
        if (started) args.push(word);
        word = "";
        started = false;
        continue;
      }
      started = true;
      if (ch === quote) quote = "";
      else if (!quote && (ch === '"' || ch === "'")) quote = ch;
      else if (
        ch === "\\" &&
        quote !== "'" &&
        next &&
        (next === "\\" ||
          next === '"' ||
          (!quote && (next === "'" || /\s/.test(next))))
      )
        word += text[++i];
      else word += ch;
    }
    if (quote)
      throw new Error(
        quote === "'" ? "Close the single quote." : "Close the double quote.",
      );
    if (started) args.push(word);
    return args;
  }
  function refreshArgs(error = "") {
    programArgs.setAttribute("aria-invalid", String(!!error));
    $("argsError").textContent = error;
    $("argsError").hidden = !error;
  }
  programArgs.oninput = () => refreshArgs();
  $("clearArgs").onclick = () => {
    programArgs.value = "";
    refreshArgs();
    programArgs.focus();
  };

  async function run() {
    if (runButton.disabled) return;
    revealBookConsole();
    if (busy) return stopProgram();
    if (loadFailed) return preloadCompiler();
    if (bridge.editingLesson) lessonApp.markWorking();
    let args;
    try {
      args = parseArgs(programArgs.value);
    } catch (error) {
      showPanels(true);
      selectInput(programArgs);
      refreshArgs(error.message);
      programArgs.focus();
      return;
    }
    if (language !== "rs" && !playground.config) {
      const current = revision;
      if (!(await preloadCompiler()) || current !== revision) return;
    }
    const previousCheck = cancelCheck();
    saveFile();
    const fileVersion = fileStore.fileRevision();
    changedDuringRun = false;
    showPanels(true);
    let source = sourceDoc.getValue();
    const sample = examples[language][example];
    const originalExample = sourceDoc.isClean() || sample?.source === source;
    resetConsole();
    selectConsole(build);
    running(true);
    status(build, "Starting compiler…", "busy");
    let report = "",
      started = false;
    function onCompilerEvent(event) {
      if (event.type === "stage") {
        if (event.name === "Running") {
          signalControls(true);
          showBuildReport(report, "Succeeded", false, event);
          status(output, "Running…", "busy");
          // A memory retry can emit Running again. Switch only on the first handoff.
          if (!started) selectConsole(output);
          started = true;
        } else {
          if (executing) {
            signalControls(false);
            stopClock?.();
            status(output, "Ready");
          }
          if (event.name === "Compiling")
            showMetrics({ compileMs: 0 }, "Compile");
          status(
            build,
            event.name === "Loading compiler"
              ? "Preparing libraries…"
              : event.name + "…",
            "busy",
          );
        }
      } else if (event.type === "stdin") {
        waitingForInput = true;
        status(output, "Waiting for input", "busy");
        selectInput(stdin);
        if (!document.querySelector("dialog[open]")) stdin.focus();
      } else if (event.type === "output" || event.type === "warning") {
        // Sanitizer warnings share the program stream, including its write order.
        if (executing || event.runtime)
          outputHistory.append(
            event.type === "warning" ? "warning" : event.stream,
            event.text,
          );
        else report += event.text;
      }
    }
    try {
      if (previousCheck) await previousCheck;
      if (!interrupted && !changedDuringRun) {
        const edits = await formattingEdits(source);
        // The editor stays writable. A newer draft must never be replaced by
        // edits computed for the snapshot that started this run.
        if (!interrupted && !changedDuringRun && edits.length) {
          applyFormatting(edits, true);
          source = sourceDoc.getValue();
        }
      }
      if (interrupted) throw new Error("Stopped");
      const result = await compiler().run({
        ...buildOptions(),
        source,
        args,
        interactive,
        captureOutput: false,
        onEvent: onCompilerEvent,
      });
      if (result.phase !== "run") {
        showBuildReport(
          report,
          result.phase === "compile" ? "Build failed" : "Load failed",
          true,
          result,
        );
        return;
      }
      const label = "Exit " + result.code;
      status(output, label, result.code === 0 ? "ok" : "bad");
      showMetrics(result);
      if (
        !result.threads &&
        result.code !== 0 &&
        sample?.threads &&
        originalExample
      ) {
        const tip =
          "Thread creation is unavailable in single-threaded mode. Run python serve.py locally or check your COOP and COEP headers.";
        outputHistory.append(
          "failure",
          (outputHistory.empty ? "" : "\n") + tip + "\n",
        );
      } else if (outputHistory.empty) {
        outputHistory.append(
          result.code === 0 ? "stdout" : "failure",
          result.code === 0 ? "Program finished without output." : label,
        );
      } else outputHistory.finish();
    } catch (error) {
      const cause = error.message.match(
        /^(?:Killed|Terminated) by (SIG[A-Z0-9]+)/,
      );
      const label =
        cause?.[1] || (error.message === "Stopped" ? "Stopped" : "Error");
      if (!executing) {
        showBuildReport(
          report + (report ? "\n" : "") + error.message,
          label,
          true,
          {},
        );
        return;
      }
      status(output, label, "bad");
      outputHistory.append(
        "failure",
        (outputHistory.empty ? "" : "\n") + error.message,
      );
    } finally {
      stopClock?.();
      running(false);
      if (started) {
        if (args.length || stackedIO.matches) selectInput(programArgs);
        refreshFiles();
        if (fileStore.fileRevision() !== fileVersion) filesChanged();
      }
      if (changedDuringRun) scheduleCheck();
    }
  }

  for (const b of document.querySelectorAll("[data-lang]"))
    b.onclick = () => select(b.dataset.lang);
  for (const menu of Object.values(standards))
    menu.onchange = () => {
      scheduleInlays(true);
      editor.closeHint();
      hideHover();
      hideSignature();
      if (library) openFile("");
      jumps.length = futureJumps.length = 0;
      cancelCheck();
      resetConsole();
      updateStatusBar();
      scheduleCheck();
    };
  // The manual archive is compressed in the offline compiler. Load the credits
  // once, and only create a license's page picker when that row is opened.
  const manualRows = new Map();
  function manualNotice({ id, text, pages }, version) {
    const details = el("details"),
      summary = el("summary"),
      title = el("span", "Linux man-pages ");
    for (const [name] of pages) manualRows.set(name, details);
    title.append(
      el(
        "small",
        version +
          " · " +
          pages.length +
          (pages.length === 1 ? " page" : " pages"),
      ),
    );
    summary.append(title, el("code", id.replaceAll("_", " ")));
    details.append(summary);
    details.ontoggle = () => {
      if (!details.open || details.childElementCount > 1) return;
      const label = el("label", "Manual page"),
        select = el("select"),
        notice = el("pre");
      notice.tabIndex = 0;
      pages.sort(([a], [b]) => a.localeCompare(b));
      for (const [name] of pages)
        select.add(
          new Option(name, name, false, library?.page?.canonical === name),
        );
      select.onchange = () => {
        const [, credit] = pages[select.selectedIndex];
        notice.textContent = [
          credit || "This page’s source does not specify a license.",
          text,
        ]
          .filter(Boolean)
          .join("\n\n");
        notice.scrollTop = 0;
      };
      select.onchange();
      label.append(select);
      details.append(label, notice);
    };
    return details;
  }
  function markCurrentManual() {
    $("currentManual")?.remove();
    const page = library?.page,
      row = manualRows.get(page?.canonical);
    if (!row) return;
    const label = el(
      "span",
      page.key === page.canonical
        ? page.key
        : page.key + " → " + page.canonical,
    );
    label.id = "currentManual";
    row.querySelector("summary span").append(label);
    const select = row.querySelector("select");
    if (select) {
      select.value = page.canonical;
      select.onchange();
    }
  }
  async function loadManualNotices() {
    const list = $("manualNotices");
    if (list.childElementCount) return markCurrentManual();
    list.replaceChildren(el("p", "Loading manual notices…"));
    try {
      const { version, url, groups } = await playground.reference({
        language: "c",
        collection: "man",
        notices: true,
      });
      const link = el("a", "Linux man-pages " + version + " source archive");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      const source = el("p");
      source.append(link);
      groups.sort((a, b) => a.id.localeCompare(b.id));
      list.replaceChildren(
        source,
        ...groups.map((group) => manualNotice(group, version)),
      );
      markCurrentManual();
    } catch (error) {
      list.textContent = "Cannot load manual notices. " + error.message;
    }
  }
  $("showNotices").onclick = () => {
    $("thirdParty").focus({ preventScroll: true });
    $("thirdParty").scrollIntoView({ block: "start" });
  };
  $("info").onclick = () => {
    $("about").showModal();
    loadManualNotices();
  };
  $("clear").onclick = () => clearConsole(activeConsole);
  $("clearInput").onclick = () => {
    stdin.value = "";
    refreshInputLinks();
    stdin.focus();
  };
  // The toolbar searches literal text in the active document. Vim's / and
  // :substitute continue to use Vim's own search state and patterns.
  const findPanel = $("findPanel"),
    findText = $("findText"),
    replaceText = $("replaceText");
  let matches = [],
    searchOverlay = null;
  function refreshFind() {
    if (findPanel.hidden) return;
    updateMapMarks();
    const query = findText.value;
    // Use one literal matcher for selections and highlights. Regex matching
    // preserves source offsets even when lowercasing would change the length.
    const literal =
      editor.state.playgroundFoldCase && query
        ? new RegExp(query.replace(/[.*+?^\x24{}()|[\]\\]/g, "\\$&"), "gi")
        : null;
    function next(text, pos) {
      if (!literal) return text.indexOf(query, pos);
      literal.lastIndex = pos;
      return literal.exec(text)?.index ?? -1;
    }
    matches = [];
    if (query) {
      let line = editor.firstLine();
      editor.eachLine(({ text }) => {
        for (
          let ch = next(text, 0);
          ch >= 0;
          ch = next(text, ch + query.length)
        ) {
          matches.push({
            anchor: CM.Pos(line, ch),
            head: CM.Pos(line, ch + query.length),
          });
        }
        line++;
      });
    }
    if (query !== (searchOverlay?.query ?? "")) {
      if (searchOverlay) editor.removeOverlay(searchOverlay);
      searchOverlay = query
        ? {
            query,
            token(stream) {
              const start = next(stream.string, stream.pos);
              if (start < 0) stream.skipToEnd();
              else if (start > stream.pos) stream.pos = start;
              else {
                stream.pos += query.length;
                return "searching";
              }
            },
          }
        : null;
      if (searchOverlay) editor.addOverlay(searchOverlay);
    }
    const count = matches.length;
    library?.web?.search(matches);
    $("findCount").textContent = !query
      ? ""
      : count
        ? count + (count === 1 ? " match" : " matches")
        : "No matches";
    $("findOne").disabled = !count;
    replaceText.disabled = !!editor.getOption("readOnly");
    $("replaceOne").disabled = $("replaceAll").disabled =
      !count || replaceText.disabled;
  }
  function openFind() {
    if (findPanel.hidden) {
      const selection = editor.getSelection();
      if (
        selection &&
        !selection.includes("\n") &&
        editor.listSelections().length === 1
      )
        findText.value = selection;
      normalMode();
      editor.closeHint();
      hideHover();
      hideSignature();
      findPanel.hidden = false;
      editor.refresh();
      refreshFind();
    }
    findText.focus();
    findText.select();
  }
  function closeFind(focus = true) {
    if (findPanel.hidden) return;
    findPanel.hidden = true;
    library?.web?.search([]);
    if (searchOverlay) editor.removeOverlay(searchOverlay);
    searchOverlay = null;
    matches = [];
    editor.refresh();
    if (focus) editor.focus();
  }
  function matchIndex(backwards) {
    const pos = editor.getCursor(backwards ? "from" : "to");
    if (backwards) {
      for (let i = matches.length - 1; i >= 0; i--)
        if (CM.cmpPos(matches[i].head, pos) <= 0) return i;
      return matches.length - 1;
    }
    const next = matches.findIndex((m) => CM.cmpPos(m.anchor, pos) >= 0);
    return next < 0 ? 0 : next;
  }
  function findOne(backwards = false) {
    if (!matches.length) return;
    const index = matchIndex(backwards);
    const { anchor, head } = matches[index];
    editor.setSelection(anchor, head);
    library?.web?.selection();
    editor.scrollIntoView({ from: anchor, to: head }, 30);
    $("findCount").textContent = index + 1 + " / " + matches.length;
  }
  function replaceMatches(all) {
    if (!matches.length || editor.getOption("readOnly")) return;
    const from = editor.getCursor("from"),
      to = editor.getCursor("to");
    const current = matches.find(
      (m) => !CM.cmpPos(m.anchor, from) && !CM.cmpPos(m.head, to),
    );
    const targets = all ? matches : [current || matches[matchIndex(false)]];
    const value = replaceText.value;
    // Work backwards so earlier offsets stay valid. One operation gives a single undo.
    editor.operation(() => {
      editor.setCursor(targets[0].anchor);
      for (let i = targets.length - 1; i >= 0; i--) {
        const { anchor, head } = targets[i];
        editor.replaceRange(value, anchor, head, "replace");
      }
      const start = targets[0].anchor;
      editor.setCursor(CM.Pos(start.line, start.ch + value.length));
    });
    // A disabled Replace button loses focus after the last match disappears.
    if (all || !matches.length) editor.focus();
    else findOne();
  }
  function toggleFind() {
    if (findPanel.hidden) openFind();
    else closeFind();
  }
  $("find").onclick = toggleFind;
  $("closeFind").onclick = () => closeFind();
  $("findOne").onclick = () => findOne();
  $("replaceOne").onclick = () => replaceMatches(false);
  $("replaceAll").onclick = () => replaceMatches(true);
  findText.oninput = refreshFind;
  findPanel.onkeydown = (e) => {
    if (e.isComposing || (e.target !== findText && e.target !== replaceText))
      return;
    if (
      e.key === "Tab" &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      !replaceText.disabled
    ) {
      e.preventDefault();
      const next = e.target === findText ? replaceText : findText;
      next.focus();
      next.select();
      return;
    }
    if (e.key !== "Enter") return;
    e.preventDefault();
    if (e.target === findText) findOne(e.shiftKey);
    else replaceMatches(false);
  };
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || findPanel.hidden || event.isComposing)
        return;
      if (
        !findPanel.contains(event.target) &&
        !wrapper.contains(event.target) &&
        event.target !== $("copy")
      )
        return;
      event.preventDefault();
      event.stopPropagation();
      closeFind();
    },
    true,
  );
  editor.on("changes", refreshFind);
  editor.on("optionChange", (cm, key) => {
    if (key === "readOnly") refreshFind();
  });
  editor.on("swapDoc", () => closeFind(false));

  // Keep the code, transient highlights and draggable viewport on separate layers.
  // Scrolling moves only the viewport, even in a large standard-library header.
  function setupCodeMap() {
    const map = $("codeMap"),
      thumb = $("mapThumb");
    const [code, marks] = map.querySelectorAll("canvas");
    const colors = new Map();
    let frame,
      repaint = true,
      remark = true,
      drag;
    const request = () => {
      frame ??= requestAnimationFrame(render);
    };
    function refresh() {
      repaint = remark = true;
      request();
    }
    function highlight() {
      remark = true;
      request();
    }
    function context(canvas) {
      const w = map.clientWidth,
        h = map.clientHeight,
        ratio = window.devicePixelRatio || 1;
      const width = Math.round(w * ratio),
        height = Math.round(h * ratio);
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.setTransform(width / w, 0, 0, height / h, 0, 0);
      ctx.clearRect(0, 0, w, h);
      return ctx;
    }
    function drawCode(scale) {
      const ctx = context(code),
        w = map.clientWidth;
      const pitch = editor.defaultTextHeight() * scale;
      const step = Math.max(pitch, map.clientHeight / code.height);
      // Scale to the visible text area, independent of long lines and horizontal scrolling.
      const pre = wrapper.querySelector("pre.CodeMirror-line");
      const inset = pre ? parseFloat(getComputedStyle(pre).paddingLeft) : 0;
      const textWidth =
        editor.getScrollInfo().clientWidth -
        editor.getGutterElement().offsetWidth -
        inset;
      const columns = Math.max(1, textWidth / editor.defaultCharWidth());
      const limit = Math.ceil(columns),
        unit = (w - 12) / columns;
      const stroke = Math.min(3, Math.max(0.65, step * 0.7));
      const start = editor.heightAtLine(editor.firstLine(), "local") * scale;
      const end = editor.heightAtLine(editor.lastLine() + 1, "local") * scale;
      function color(style) {
        if (!colors.has(style)) {
          const probe = document.createElement("span");
          probe.className = style ? "cm-" + style.split(" ")[0] : "";
          map.append(probe);
          colors.set(style, getComputedStyle(probe).color);
          probe.remove();
        }
        return colors.get(style);
      }
      // Sample at most one line per physical pixel. Limit work on long lines
      // and use the editor's tokenizer without disturbing its highlighting state.
      const mode = editor.getMode(),
        tab = editor.getOption("tabSize");
      let state,
        previous = -2;
      ctx.globalAlpha = 0.8;
      for (let y = start; y + pitch / 2 < end; y += step) {
        const line = editor.lineAtHeight((y + pitch / 2) / scale, "local");
        if (line > editor.lastLine()) break;
        if (line === previous) continue;
        if (line !== previous + 1) state = CM.startState(mode);
        previous = line;
        const stream = new CM.StringStream(
          editor.getLine(line).slice(0, limit),
          tab,
        );
        let column = 0;
        while (!stream.eol() && column < columns) {
          stream.start = stream.pos;
          const style = mode.token(stream, state);
          if (stream.pos === stream.start) stream.next();
          const token = stream.current(),
            from = column;
          column = CM.countColumn(token, token.length, tab, 0, column);
          if (!token.trim()) continue;
          ctx.fillStyle = color(style);
          const width = Math.min(
            (columns - from) * unit,
            Math.max(0.65, (column - from) * unit - 0.25),
          );
          ctx.fillRect(3 + from * unit, y + (step - stroke) / 2, width, stroke);
        }
      }
    }
    function drawMarks(scale) {
      const ctx = context(marks),
        w = map.clientWidth,
        style = getComputedStyle(map);
      const y = (line) => editor.heightAtLine(line, "local") * scale;
      ctx.fillStyle = style.getPropertyValue("--muted");
      ctx.globalAlpha = 0.35;
      for (const { anchor, head } of editor.listSelections()) {
        if (CM.cmpPos(anchor, head) === 0) continue;
        const top = y(Math.min(anchor.line, head.line)),
          bottom = y(Math.max(anchor.line, head.line) + 1);
        ctx.fillRect(0, top, w, Math.max(2, bottom - top));
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = style.getPropertyValue("--soft");
      ctx.fillRect(0, Math.round(y(editor.getCursor().line)), w, 1);
      ctx.fillStyle = style.getPropertyValue("--gold");
      let last;
      for (const { anchor } of matches) {
        if (last !== anchor.line)
          ctx.fillRect(0, Math.round(y(anchor.line)), w, 2);
        last = anchor.line;
      }
      if (!diagnostics.length) return;
      // Multiple lines can share one pixel. Keep errors in front of warnings.
      const rows = new Map(),
        halfLine = (editor.defaultTextHeight() * scale) / 2;
      for (const d of diagnostics) {
        if (d.doc !== editor.getDoc()) continue;
        const line = editor.getLineNumber(d.handle);
        if (line == null) continue;
        const row = Math.round(y(line) + halfLine);
        if (!rows.has(row) || d.style === "errorLine") rows.set(row, d.style);
      }
      const positions = [...rows.keys()].sort((a, b) => a - b);
      const left = w - Math.min(22, Math.round(w * 0.45)),
        h = map.clientHeight;
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#191b21";
      for (const kind of ["warningLine", "errorLine"]) {
        for (let i = 0; i < positions.length; i++) {
          const row = positions[i];
          if (rows.get(row) !== kind) continue;
          // Use stripes where adjacent flags would cover each other's symbols.
          const crowded =
            (i > 0 && row - positions[i - 1] < 14) ||
            (i + 1 < positions.length && positions[i + 1] - row < 14);
          ctx.fillStyle = kind === "errorLine" ? "#ff657b" : "#ffda38";
          drawFlag(ctx, left, w, h, row, crowded);
        }
      }
    }
    function drawFlag(ctx, left, w, h, row, crowded) {
      const half = crowded ? 2 : 6;
      // Keep the tip on the source line even at the ends of the track.
      const mid = Math.max(half + 1, Math.min(h - half - 1, row));
      ctx.beginPath();
      ctx.moveTo(left, row);
      ctx.lineTo(left + half, mid - half);
      ctx.lineTo(w + 1, mid - half);
      ctx.lineTo(w + 1, mid + half);
      ctx.lineTo(left + half, mid + half);
      ctx.closePath();
      ctx.stroke();
      ctx.fill();
      if (crowded) return;
      const x = Math.round((left + half + w) / 2);
      ctx.fillStyle = ctx.strokeStyle;
      ctx.fillRect(x - 1, mid - 4, 2, 5);
      ctx.fillRect(x - 1, mid + 2, 2, 2);
    }
    function geometry() {
      const { top, height, clientHeight } = editor.getScrollInfo();
      const track = map.clientHeight,
        range = height - clientHeight;
      const size = Math.min(
        track,
        Math.max(18, (track * clientHeight) / height),
      );
      const travel = track - size;
      return {
        top,
        range,
        size,
        travel,
        clientHeight,
        scale: track / height,
        offset: range > 0 ? (travel * top) / range : 0,
      };
    }
    function render() {
      frame = null;
      const { height, clientHeight } = editor.getScrollInfo();
      const hidden = !!library?.web || height <= clientHeight + 1;
      if (hidden !== map.hidden) {
        map.hidden = hidden;
        editor.refresh();
      }
      if (map.hidden || !map.clientHeight || !map.clientWidth) return;
      const { top, range, size, offset, scale } = geometry();
      thumb.style.height = size + "px";
      thumb.style.transform = "translateY(" + offset + "px)";
      map.setAttribute("aria-valuenow", Math.round((top * 100) / range));
      if (repaint) drawCode(scale);
      if (remark) drawMarks(scale);
      repaint = remark = false;
    }
    map.onpointerdown = (e) => {
      if (e.button !== 0 || !e.isPrimary) return;
      e.preventDefault();
      const { top, offset, size, range, travel, clientHeight, scale } =
        geometry();
      const y = e.clientY - map.getBoundingClientRect().top;
      const within = y - offset,
        inside = within >= 0 && within <= size;
      const edge = inside && (within <= size / 4 || within >= (3 * size) / 4);
      const centered = Math.max(
        0,
        Math.min(range, y / scale - clientHeight / 2),
      );
      drag = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        start: e.timeStamp,
        top: inside ? top : centered,
        ratio: range / Math.max(1, travel),
        jump: edge ? centered : null,
      };
      map.setPointerCapture(e.pointerId);
      map.classList.add("dragging");
      if (!inside) editor.scrollTo(null, centered);
    };
    // Wait for release at the thumb's ends so a hold or drag keeps its original grip.
    function edgeClick(e) {
      return (
        drag.jump !== null &&
        e.timeStamp - drag.start < 400 &&
        Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4
      );
    }
    map.onpointermove = (e) => {
      if (drag?.id !== e.pointerId || edgeClick(e)) return;
      drag.jump = null;
      editor.scrollTo(null, drag.top + (e.clientY - drag.y) * drag.ratio);
    };
    map.onpointerup = (e) => {
      if (drag?.id === e.pointerId && edgeClick(e))
        editor.scrollTo(null, drag.jump);
    };
    map.onlostpointercapture = (e) => {
      if (drag?.id !== e.pointerId) return;
      drag = null;
      map.classList.remove("dragging");
    };
    map.addEventListener(
      "wheel",
      (e) => {
        if (e.ctrlKey) return;
        e.preventDefault();
        const { top, clientHeight } = editor.getScrollInfo();
        const unit =
          e.deltaMode === 1
            ? editor.defaultTextHeight()
            : e.deltaMode === 2
              ? clientHeight
              : 1;
        editor.scrollTo(null, top + e.deltaY * unit);
      },
      { passive: false },
    );
    map.onkeydown = (e) => {
      const { top, height, clientHeight } = editor.getScrollInfo(),
        line = editor.defaultTextHeight();
      const keys = {
        ArrowUp: top - line,
        ArrowDown: top + line,
        PageUp: top - clientHeight,
        PageDown: top + clientHeight,
        Home: 0,
        End: height,
      };
      if (!Object.hasOwn(keys, e.key)) return;
      e.preventDefault();
      editor.scrollTo(null, keys[e.key]);
    };
    for (const event of ["changes", "swapDoc", "refresh", "fold", "unfold"])
      editor.on(event, refresh);
    editor.on("cursorActivity", highlight);
    editor.on("scroll", request);
    $("theme").addEventListener("click", () => {
      colors.clear();
      refresh();
    });
    refresh();
    return highlight;
  }
  const updateMapMarks = setupCodeMap();
  // Route the built-in CodeMirror search shortcuts to the same panel.
  CM.commands.find = toggleFind;
  CM.commands.findNext = () => (findPanel.hidden ? openFind() : findOne());
  CM.commands.findPrev = () => (findPanel.hidden ? openFind() : findOne(true));
  CM.commands.replace = CM.commands.replaceAll = () => {
    openFind();
    if (!replaceText.disabled) replaceText.focus();
  };
  async function copyText(text, log) {
    try {
      await navigator.clipboard.writeText(text);
      notify("Copied to clipboard");
    } catch {
      if (log) {
        log.focus({ preventScroll: true });
        getSelection().selectAllChildren(log);
      } else {
        editor.focus();
        editor.execCommand("selectAll");
      }
      notify("Press Ctrl+C to copy");
    }
  }
  $("copy").onclick = () => copyText(editor.getValue());
  $("copyOutput").onclick = () =>
    copyText(
      activeConsole === output ? outputHistory.text() : build.log.textContent,
      activeConsole.log,
    );
  // The clipboard permission fallback selects the whole panel. Its DOM
  // contains only the viewport, so supply the retained text on Ctrl+C.
  output.log.addEventListener("copy", (event) => {
    const selection = getSelection();
    if (!event.clipboardData || !selection.rangeCount || selection.isCollapsed)
      return;
    const range = selection.getRangeAt(0);
    if (
      range.startContainer !== output.log ||
      range.endContainer !== output.log
    )
      return;
    event.clipboardData.setData("text/plain", outputHistory.text());
    event.preventDefault();
  });
  runButton.onclick = run;
  stdin.oninput = () => {
    playground.noteActivity();
    refreshInputLinks();
  };
  $("toggle").onclick = () =>
    workspace.classList.toggle(mobile.matches ? "open" : "closed");
  $("shade").onclick = () => workspace.classList.remove("open");
  function showPanels(visible) {
    const previous = visible ? $("showIO") : $("hideIO");
    const moveFocus = document.activeElement === previous;
    workspace.classList.toggle("panelsHidden", !visible);
    if (moveFocus)
      $(visible ? "hideIO" : "showIO").focus({ preventScroll: true });
  }
  $("hideIO").onclick = () => showPanels(false);
  $("showIO").onclick = () => showPanels(true);
  function splitter(id, variable, area, horizontal, reverse = false) {
    const grip = $(id),
      axis = horizontal ? "clientX" : "clientY";
    function resize(value) {
      const rect = area.getBoundingClientRect();
      const length = horizontal ? rect.width : rect.height;
      const min = id === "sidebarSplit" ? 190 : id === "ioSplit" ? 295 : 110;
      const max =
        id === "sidebarSplit"
          ? Math.min(450, length - 550)
          : length - (horizontal ? 275 : 175);
      workspace.style.setProperty(
        variable,
        Math.max(min, Math.min(max, value)) + "px",
      );
    }
    function size() {
      const rect = area.getBoundingClientRect(),
        handle = grip.getBoundingClientRect();
      const offset = horizontal
        ? handle.left - rect.left
        : handle.top - rect.top;
      return reverse
        ? (horizontal ? rect.width : rect.height) - offset
        : offset;
    }
    grip.onpointerdown = (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      grip.setPointerCapture(e.pointerId);
      grip.classList.add("dragging");
      const start = e[axis],
        initial = size();
      grip.onpointermove = (event) =>
        resize(initial + (event[axis] - start) * (reverse ? -1 : 1));
    };
    grip.onlostpointercapture = () => {
      grip.classList.remove("dragging");
      grip.onpointermove = null;
    };
    grip.ondblclick = () => workspace.style.removeProperty(variable);
    grip.onkeydown = (e) => {
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key))
        return;
      e.preventDefault();
      resize(
        size() +
          ((e.key === "ArrowLeft" || e.key === "ArrowUp") !== reverse
            ? -20
            : 20),
      );
    };
  }
  splitter("sidebarSplit", "--side", workspace, true);
  splitter("filesSplit", "--files", $("sidebar"), false);
  splitter("editorSplit", "--bottom", $("work"), false, true);
  splitter("ioSplit", "--stdin", $("io"), true, true);
  document.addEventListener("keydown", (e) => {
    if (document.querySelector("dialog[open]")) return;
    if (e.key === "Escape") {
      if (vimEnabled && wrapper.contains(e.target)) return;
      if (!$("menu").hidden) {
        $("menu").anchor.focus();
        closeMenu();
      } else if (workspace.classList.contains("open"))
        workspace.classList.remove("open");
      else if (!editor.state.completionActive) showPanels(true);
    }
  });
  inputState(false);
  restoreEditorSettings();

  if (stackedIO.matches) selectInput(programArgs);

  const { openManual } = attachManual({
    CM,
    editor,
    wrapper,
    docTabs,
    activateDoc,
    closeDoc,
    hideHover,
    hideSignature,
    notify,
    get library() {
      return library;
    },
    beginNavigation() {
      const ticket = ++navigationId;
      return () => ticket === navigationId;
    },
  });
  // The pinned source and runtime files have separate autosave queues.
  function saveCurrentFile() {
    if (editor.getOption("readOnly")) return notify("This file is read only.");
    if (!lessonApp) return notify("The workspace is still loading.");

    if (filePath) saveFile();
    else lessonApp.saveDraft();

    const scope = bridge.editingLesson ? "workspace" : "temporary example";
    editor.openNotification(
      el(
        "span",
        `"${filePath || mainName()}" written to ${scope}`,
        "cm-vim-message",
      ),
      { bottom: true, duration: 1600 },
    );
  }

  const scratch = new Map();
  let currentExercise, activeDirectory;

  function snapshotFiles() {
    if (!activeDirectory) return;
    activeDirectory.files = files;
    if (activeDirectory.id) workspaces.saveFiles(activeDirectory.id, files);
  }

  function switchDirectory(lang, name) {
    const sample = !!name;
    const buffer = lang + "/" + name;
    if (sample && !scratch.has(buffer))
      scratch.set(buffer, {
        name,
        files: [],
        stdin: "",
        args: "",
        doc: new CM.Doc(samples[lang][name], modes[lang]),
      });
    const next = sample ? scratch.get(buffer) : currentExercise;
    if (activeDirectory === next && language === lang) return;
    if (activeDirectory === currentExercise && standards[language]) {
      currentExercise.standards[language] = standards[language].value;
    }
    if (!sample && currentExercise.standards[lang] && standards[lang])
      standards[lang].value = currentExercise.standards[lang];
    closeMenu();
    if ($("prompt").open) $("prompt").close();
    activeDirectory = next;
    files = next.files;
    filePath = previewPath = "";
    previousFile = library = null;
    fileDocs.clear();
    expanded.clear();
    // Each exercise owns one synced directory. Load it into the selected
    // compiler tree on every switch, without writing a new sync revision.
    fileStore =
      lang === "rs"
        ? rustFiles
        : {
            getFiles: () => playground.getFiles(lang),
            setFiles: (entries) => playground.setFiles(entries, lang),
            clearFiles: () => playground.clearFiles(lang),
            fileRevision: () => playground.fileRevision(lang),
          };
    fileStore.setFiles(files);
  }

  // The pointer example uses the same temporary, read-only tab as a header.
  // Keep line decorations on their document, independent of cursor and undo.
  function traceView(sample) {
    const preview = sample
      ? { path: "demo.c", trace: true, doc: new CM.Doc(sample, modes.c) }
      : null;
    const doc = preview?.doc ?? sourceDoc;
    let handle;
    function clear() {
      if (handle) doc.removeLineClass(handle, "background", "traceLine");
      handle = null;
    }
    return {
      visible: () => editor.getDoc() === doc,
      show() {
        if (!this.visible()) openFile("", false, preview);
      },
      highlight(line) {
        clear();
        if (!line || line > doc.lineCount()) return;
        handle = doc.addLineClass(line - 1, "background", "traceLine");
        if (this.visible())
          editor.scrollIntoView({ line: line - 1, ch: 0 }, 42);
      },
      destroy() {
        clear();
        // Wait for Svelte to finish unmounting before rendering the tab list.
        if (preview)
          queueMicrotask(() => {
            if (library === preview) openFile("");
          });
      },
    };
  }

  const bridge = {
    traceView,
    workspace,
    editor,
    openManual,
    openBook(key) {
      const id = "pdf:" + key;
      let tab = docTabs.get(id);
      if (!tab) {
        tab = { id, book: key, path: key + ".pdf", doc: new CM.Doc("", null) };
        docTabs.set(id, tab);
      }
      activateDoc(tab);
    },
    closeBook(key) {
      const tab = docTabs.get("pdf:" + key);
      if (tab) closeDoc(tab);
    },
    stdin,
    programArgs,
    notify,
    workspaces,
    get busy() {
      return busy;
    },
    get lang() {
      return language;
    },
    get editingLesson() {
      return !!currentExercise && activeDirectory === currentExercise;
    },
    get showingMain() {
      return editor.getDoc() === sourceDoc;
    },
    get editingMain() {
      return this.editingLesson && this.showingMain;
    },
    get exampleName() {
      return activeDirectory?.name;
    },
    get source() {
      return sourceDoc.getValue();
    },
    setInput(args, input) {
      programArgs.value = args;
      stdin.value = input;
      refreshArgs();
      refreshInputLinks();
    },
    flushFiles: saveFile,
    goToFile,
    bufferPaths,
    copyFiles() {
      saveFile();
      return structuredClone(files);
    },
    replaceSource(source) {
      goToFile("");
      sourceDoc.replaceRange(
        source,
        { line: 0, ch: 0 },
        { line: sourceDoc.lastLine(), ch: Infinity },
      );
      sourceDoc.setCursor({ line: 0, ch: 0 });
      lessonApp.saveDraft();
    },
    activate(id, lang, buffers, tree) {
      cancelCheck();
      saveFile();
      language = example = null;
      mains.clear();
      currentExercise = { id, files: tree, standards: {} };
      for (const [l, source] of Object.entries(starters)) {
        const draft = buffers[l];
        const doc = new CM.Doc(draft?.source ?? source, modes[l]);
        if (draft?.source == null)
          doc.setCursor({ line: l === "rs" ? 1 : 3, ch: 4 });
        mains.set(l, {
          doc,
          stdin: draft?.input || "",
          args: draft?.args || "",
        });
        if (standards[l]) {
          standards[l].value = draft?.standard || (l === "c" ? "c17" : "c++20");
        }
      }
      select(lang);
    },
    returnToExercise() {
      select(language);
    },
    standard() {
      return standards[language]?.value;
    },
    showTests() {
      revealBookConsole();
      showPanels(true);
      lessonApp.testRequest++;
      selectConsole(tests);
    },
    showIO: showPanels,
    refresh() {
      requestAnimationFrame(() => editor.refresh());
    },
  };

  return bridge;
}
