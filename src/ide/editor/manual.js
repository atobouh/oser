import { manualPage } from "../../../lab/workspaces.js";
export function attachManual(session) {
  const {
    CM,
    editor,
    wrapper,
    docTabs,
    activateDoc,
    closeDoc,
    hideHover,
    hideSignature,
    notify,
  } = session;
  const tabId = "oser-man";
  // Manuals use the same read-only view as library headers. The source,
  // editor history and virtual file tree stay mounted behind the tab.
  CM.defineMode("oser-man", () => ({
    token(stream) {
      if (stream.sol() && stream.match(/^[A-Z][A-Z0-9 /_-]*$/))
        return "man-heading";
      if (stream.match(/^(?:[\w.+:-]+|\[)\([1-8][a-z]*\)/)) return null;
      if (stream.match(/^#include\b.*/)) return "meta";
      if (
        stream.match(
          /^(?:const|void|char|int|long|unsigned|size_t|ssize_t|FILE)\b/,
        )
      )
        return "type";
      stream.match(/^[\w.+:-]+/) || stream.next();
      return null;
    },
  }));

  function manualSymbol() {
    const { line, ch } = editor.getCursor();
    const tokens = session.library?.manual
      ? /(?:[\w.+:-]+|\[)(?:\([1-8][a-z]*\))?/g
      : /[A-Za-z_]\w*/g;
    for (const match of editor.getLine(line).matchAll(tokens)) {
      if (match.index <= ch && ch < match.index + match[0].length)
        return match[0];
    }
    return "";
  }

  async function openManual(query = "") {
    const parts = query.trim().split(/\s+/);
    let section = /^[1-8][a-z]*$/.test(parts[0]) ? parts.shift() : "";
    const name = parts[0] || manualSymbol();
    const match = /^([\w.+:-]+|\[)(?:\(([1-8][a-z]*)\))?$/.exec(name);
    if (!match || parts.length > 1 || (section && match[2]))
      return notify(
        "Move to a symbol or use :Man [section] name, e.g. :Man 2 read.",
      );
    section ||= match[2];
    const symbol = match[1];
    editor.closeHint();
    hideHover();
    hideSignature();
    const current = session.beginNavigation();
    let page;
    try {
      page = await manualPage(symbol, section);
    } catch {
      return notify(
        "Manual unavailable. Run npm run lab:manual to rebuild it.",
      );
    }
    if (!current()) return;
    if (!page)
      return notify(
        "No local manual entry for " +
          [section, symbol].filter(Boolean).join(" ") +
          ".",
      );
    const currentTab = docTabs.get(tabId);
    if (currentTab?.path === page.title) return activateDoc(currentTab);
    const { library } = session;
    const manual = library?.manual ?? { history: [] };
    if (library?.manual) {
      // Anchor the viewport to the text. Wrapped lines above it can change
      // height when CodeMirror measures them or the editor is resized.
      const { left, top } = editor.getScrollInfo();
      const line = editor.lineAtHeight(top, "local");
      manual.history.push({
        page: library.page,
        cursor: editor.getCursor(),
        scroll: {
          left,
          line,
          offset: top - editor.heightAtLine(line, "local"),
        },
      });
    }
    showManual(manual, { page });
  }

  function showManual(manual, { page, cursor, scroll }) {
    const doc = new CM.Doc(page.text, "oser-man");
    for (const { index, reference } of page.links) {
      // Keep the target on the whole range, even when a search highlight
      // splits the reference across several DOM spans.
      doc.markText(
        doc.posFromIndex(index),
        doc.posFromIndex(index + reference.length),
        {
          className: "cm-man-reference",
          attributes: { role: "link", "data-man": reference },
          title: "Open " + reference + " · Ctrl+O to go back",
        },
      );
    }
    if (cursor) doc.setCursor(cursor);
    // Keep one tab identity as links and Ctrl+O change the page inside it.
    // CORE uses that same object for active highlighting and navigation.
    const tab = docTabs.get(tabId) ?? { id: tabId };
    Object.assign(tab, { path: page.title, doc, manual, page });
    docTabs.set(tabId, tab);
    activateDoc(tab);
    if (scroll) {
      const { line, left, offset } = scroll;
      // Render the saved line before applying its precise offset.
      editor.scrollIntoView(CM.Pos(line, 0));
      editor.scrollTo(left, editor.heightAtLine(line, "local") + offset);
    }
  }

  function previousManual() {
    const manual = session.library.manual;
    const previous = manual.history.pop();
    if (previous) showManual(manual, previous);
    else notify("Already at the first manual page.");
  }

  CM.Vim.defineEx("Man", "Man", (_cm, { argString }) => openManual(argString));
  wrapper.addEventListener("click", (event) => {
    if (
      !session.library?.manual ||
      event.button !== 0 ||
      editor.somethingSelected()
    )
      return;
    const link = event.target.closest("[data-man]");
    if (!link) return;
    event.preventDefault();
    openManual(link.dataset.man);
  });
  editor.on("swapDoc", (cm, previous) => {
    const active = !!session.library?.manual;
    if (!active && previous.getMode()?.name !== "oser-man") return;
    cm.getWrapperElement().classList.toggle("manualPage", active);
  });
  wrapper.addEventListener(
    "keydown",
    (event) => {
      if (
        !session.library?.manual ||
        event.target !== editor.getInputField() ||
        event.altKey ||
        event.metaKey ||
        event.shiftKey ||
        editor.state.vim?.visualMode ||
        editor.state.vim?.insertMode
      )
        return;
      const key = event.ctrlKey ? "Ctrl+" + event.key.toLowerCase() : event.key;
      if (key !== "Ctrl+o" && key !== "q" && key !== "Enter") return;
      event.preventDefault();
      event.stopPropagation();
      if (key === "Ctrl+o") previousManual();
      else if (key === "q") closeDoc(session.library);
      else openManual();
    },
    true,
  );

  return { openManual };
}
