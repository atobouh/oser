import CM from "codemirror";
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
    token(stream, _state, style) {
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
function localHints(cm, language, filePath) {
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
    list: list.filter((w) => w.startsWith(prefix) && w !== prefix).slice(0, 80),
  };
}
modes.rs = sourceMode("rust");
builtins.rs =
  "fn let mut pub impl struct enum trait for in loop match if else while return self use mod Option Some None Ok Err Result String Vec println! format! usize u8 i32".split(
    " ",
  );

export { modes, localHints };
