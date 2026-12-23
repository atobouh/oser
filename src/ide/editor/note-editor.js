import CM from "codemirror";

// This document has its own cursor, Vim state and undo history. Never let
// a cross-reference share an undo stack with the writable exercise note.
export function noteEditor(host, value, readOnly, update, setMode) {
  const save = () => {
    if (!readOnly) update(cm.getValue());
  };
  const cm = CM(host, {
    value,
    readOnly,
    // Enter and Vim o/O share this rule. Start at column one even after
    // an indented line, without inheriting the first loaded code mode.
    mode: { name: "text/plain", modeProps: { indent: () => 0 } },
    lineNumbers: true,
    lineWrapping: true,
    screenReaderLabel: "Exercise note",
    theme: "workbench",
    extraKeys: { "Ctrl-S": save, "Cmd-S": save },
  });
  cm.state.saveNote = save;
  cm.on("change", save);
  cm.on("vim-mode-change", ({ mode }) => setMode(mode.toUpperCase()));
  const resize = new ResizeObserver(() => cm.refresh());
  resize.observe(host);
  return {
    setVim(vim) {
      cm.setOption("keyMap", vim ? "vim" : "default");
    },
    insert(text) {
      if (readOnly) return;
      cm.replaceSelection(text, "end", "+input");
      cm.focus();
    },
    focus() {
      cm.refresh();
      cm.focus();
    },
    destroy() {
      resize.disconnect();
      cm.getInputField().blur();
      cm.setOption("keyMap", "default");
      cm.getWrapperElement().remove();
    },
  };
}
