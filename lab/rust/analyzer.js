// Adapt the one-based UTF-8 offsets used by the WASM bindings to CodeMirror.
const encoder = new TextEncoder();
const decoder = new TextDecoder();
export function rustQuery(state, libraries, method, source, position) {
  const line = position.line + 1;
  const column =
    encoder.encode(
      source.split("\n")[position.line].slice(0, position.character),
    ).length + 1;
  if (method === "completion") {
    return (state.completions(line, column) ?? []).map((item) => ({
      label: item.label,
      detail: item.detail,
      documentation: item.documentation,
      insertText: (item.insertText || item.label).replace(
        /\$\{\d+:([^}]*)\}|\$\d+/g,
        "$1",
      ),
    }));
  }
  if (method === "signatureHelp") return state.signature_help(line, column);
  if (method === "hover") {
    const hover = state.hover(line, column);
    const value = hover?.contents[0].value
      .replace(/^`{3}(?:rust)?\s*$/gm, "")
      .trim();
    return value ? { contents: { value } } : null;
  }
  if (method !== "definition") throw Error("Unsupported Rust query");
  const result = state.definition(line, column);
  if (!result) return null;
  const [file, { startLineNumber, startColumn }] = result;
  const lines = (file ? libraries[file - 1] : source).split("\n");
  const start = startLineNumber - 1;
  const character = decoder.decode(
    encoder.encode(lines[start]).subarray(0, startColumn - 1),
  ).length;
  // The packed core library is over 20 MB. Only render the relevant excerpt.
  const offset = file ? Math.max(0, start - 120) : 0;
  const target = { range: { start: { line: start - offset, character } } };
  if (file) {
    const name = ["std", "core", "alloc"][file - 1];
    target.uri = "file:///lib/" + name + ".rs:" + startLineNumber;
    target.source = lines.slice(offset, start + 180).join("\n");
  }
  return target;
}
