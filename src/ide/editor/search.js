import CM from "codemirror";
export function attachSearch({
  $,
  editor,
  wrapper,
  normalMode,
  hideHover,
  hideSignature,
  diagnostics,
}) {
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
    matches = [];
    if (query) {
      let line = editor.firstLine();
      editor.eachLine(({ text }) => {
        for (
          let ch = text.indexOf(query);
          ch >= 0;
          ch = text.indexOf(query, ch + query.length)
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
              const start = stream.string.indexOf(query, stream.pos);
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
  editor.on("optionChange", (_cm, key) => {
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
      const hidden = height <= clientHeight + 1;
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

  return updateMapMarks;
}
