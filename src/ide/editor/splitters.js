export function attachSplitters($, workspace) {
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
}
