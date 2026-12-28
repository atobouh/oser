// The memory diagram: stack and globals on the left, heap on the right, and an
// arrow from every pointer to what it points at. Plays a recording step by step.
import { changes, show } from "../trace.js";
import { blockNames, locate, pastEnd } from "../memory-model.js";
import { scrubber, setScrub, dragScrub } from "./ui.js";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// The last four digits are enough to tell addresses apart.
const hex = (address) => `0x…${(address % 0x10000).toString(16).padStart(4, "0")}`;
const printed = (s) => (s ? esc(s) : "<em>nothing yet</em>");

function draw(step, names, before, everFreed) {
  const old = new Map();
  const note = (value) => {
    if (!value) return;
    if (value.at !== undefined && value.kind !== "array" && value.kind !== "struct") old.set(`${value.at}:${value.kind}`, JSON.stringify([value.n, value.code, value.to]));
    value.items?.forEach?.((item) => item?.kind && note(item));
    value.fields?.forEach((f) => note(f.value));
  };
  before?.stack.forEach((f) => f.variables.forEach((v) => note(v.value)));
  before?.globals?.forEach((v) => note(v.value));
  before?.heap.forEach((b) => note(b.value));
  const changed = (v) => before && v.at !== undefined && old.get(`${v.at}:${v.kind}`) !== JSON.stringify([v.n, v.code, v.to]);
  const at = (v) => (v.at === undefined ? "" : ` data-at="${v.at}" data-size="${v.size}"`);

  function cell(v) {
    if (v.kind === "struct") return `<div class="fields"${at(v)}>${v.fields.map((f) => `<div class="field"><b>${esc(f.name)}</b>${cell(f.value)}</div>`).join("")}</div>`;
    if (v.kind === "array") return `<ol class="cells"${at(v)}>${v.items.map((item, i) => `<li><small>${i}</small>${cell(item)}</li>`).join("")}</ol>`;
    if (v.kind === "strings") return `<ol class="cells">${v.items.map((w, i) => `<li><small>${i}</small><span class="box">${esc(JSON.stringify(w))}</span></li>`).join("")}</ol>`;
    if (v.kind === "unknown") return `<span class="box lost">?</span>`;
    let inside = esc(show(v));
    if (v.kind === "pointer") {
      const place = locate(step, names, v.to);
      if (!v.to) inside = `<span class="null">NULL</span>`;
      else if (v.label) inside = `<span class="literal">${esc(v.label)}</span>`;
      else if (place) inside = `<span class="from">${hex(v.to)}</span><i class="dot" data-to="${v.to}" role="img" aria-label="points at ${esc(place.name)}"></i>`;
      else if (pastEnd(step, names, v.to)) inside = `<span class="from">${hex(v.to)}</span><span class="null">past ${esc(pastEnd(step, names, v.to).name)}</span>`;
      else if (v.text != null && !everFreed.has(v.to)) inside = `<span class="literal">${esc(JSON.stringify(v.text))}</span>`;
      else inside = `<span class="dangling">${everFreed.has(v.to) ? "freed" : "nowhere"}</span>`;
    }
    return `<span class="box${changed(v) ? " changed" : ""}"${at(v)}>${inside}</span>`;
  }

  const variable = (v) => `<div class="var"><div class="name"><b>${esc(v.name)}</b><small>${esc(v.type)}${v.value.at === undefined ? "" : ` · ${hex(v.value.at)}`}</small></div>${cell(v.value)}</div>`;
  const frame = (title, line, variables, current) => `<div class="frame${current ? " current" : ""}"><div class="head">${esc(title)}${line ? `<small>line ${line}</small>` : ""}</div>
    ${variables.map(variable).join("") || `<p class="none">nothing yet</p>`}</div>`;
  // The first function on top, the one running now at the bottom.
  const frames = [...step.stack].reverse().map((f, i, all) => frame(f.function, f.line, f.variables, i === all.length - 1)).join("");
  const heap = step.heap.map((b) => `<div class="block" data-at="${b.address}" data-size="${b.size}" data-block><div class="head">${names.get(b.address)}<small>${b.size} bytes · ${hex(b.address)}</small></div>
    ${b.value ? cell(b.value) : `<p class="none">not used yet</p>`}</div>`).join("");
  return `<svg class="arrows" aria-hidden="true"><defs>${["tip", "tip-new"].map((id) => `<marker id="${id}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L8 4L0 8z"/></marker>`).join("")}</defs></svg>
    <section class="stack"><h5>Stack</h5>${frames}${step.globals?.length ? `<h5>Globals</h5>${frame("globals", 0, step.globals, false)}` : ""}</section>
    <section class="heap"><h5>Heap</h5>${heap || `<p class="none">empty</p>`}</section>`;
}

function arrows(root) {
  const svg = root.querySelector(".arrows");
  if (!svg) return;
  svg.querySelectorAll(".arrow").forEach((a) => a.remove());
  svg.setAttribute("width", root.scrollWidth);
  svg.setAttribute("height", root.scrollHeight);
  const origin = root.getBoundingClientRect();
  const targets = [...root.querySelectorAll("[data-at]")].map((el) => ({ el, at: Number(el.dataset.at), size: Number(el.dataset.size), block: "block" in el.dataset }));
  for (const dot of root.querySelectorAll("[data-to]")) {
    const to = Number(dot.dataset.to);
    const covering = targets.filter((t) => t.at <= to && to < t.at + Math.max(1, t.size));
    const hit = covering.find((t) => t.block && t.at === to) ?? covering.sort((a, b) => a.size - b.size || b.at - a.at)[0];
    if (!hit) continue;
    const a = dot.getBoundingClientRect();
    const b = hit.el.getBoundingClientRect();
    const [x1, y1] = [a.left + a.width / 2 - origin.left, a.top + a.height / 2 - origin.top];
    const [left, right, top, bottom] = [b.left - origin.left, b.right - origin.left, b.top - origin.top, b.bottom - origin.top];
    const ahead = left > x1 + 10;
    let d;
    if (hit.el.closest(".cells li")?.parentElement.children.length > 1) {
      // A cell in a row is reached from below or above, not across its neighbours.
      const under = y1 > bottom;
      const [x2, y2] = [(left + right) / 2, under ? bottom + 2 : top - 2];
      d = `M${x1} ${y1}C${x1} ${y1 + (under ? -26 : 26)} ${x2} ${y2 + (under ? 26 : -26)} ${x2} ${y2}`;
    } else {
      const y2 = hit.block ? top + 14 : (top + bottom) / 2;
      const x2 = ahead ? left - 2 : right + 3;
      const out = Math.max(30, (x2 - x1) / 2);
      const bend = Math.max(x1, x2) + 42;
      d = ahead ? `M${x1} ${y1}C${x1 + out} ${y1} ${x2 - out} ${y2} ${x2} ${y2}` : `M${x1} ${y1}C${bend} ${y1} ${bend} ${y2} ${x2} ${y2}`;
    }
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    const fresh = dot.closest(".box.changed");
    path.setAttribute("class", fresh ? "arrow new" : "arrow");
    path.setAttribute("d", d);
    path.setAttribute("marker-end", fresh ? "url(#tip-new)" : "url(#tip)");
    svg.append(path);
  }
}

// Fills `panel` with a scrubber, a caption, the diagram and the output, and
// returns a handle for stepping it.
export function play(panel, trace, onStep = () => {}) {
  const names = blockNames(trace);
  panel.innerHTML = `${scrubber(trace.steps.length)}<p class="story" aria-live="polite"></p><p class="ending bad" hidden></p>
    <div class="memory"></div><figure class="said"><figcaption>Printed so far</figcaption><pre></pre></figure>`;
  const $ = (s) => panel.querySelector(s);
  const diagram = $(".memory");
  let at = 0;
  function seek(n) {
    at = Math.max(0, Math.min(trace.steps.length - 1, n));
    const step = trace.steps[at];
    const freed = new Set();
    for (let i = 1; i <= at; i++) {
      const live = new Set(trace.steps[i].heap.map((b) => b.address));
      for (const b of trace.steps[i - 1].heap) if (!live.has(b.address)) freed.add(b.address);
      for (const address of live) freed.delete(address);
    }
    setScrub(panel, at, trace.steps.length);
    $(".story").textContent = at ? changes(trace, at).story : "About to run the highlighted line.";
    const ended = at === trace.steps.length - 1 && trace.end.status !== "exited";
    $(".ending").hidden = !ended;
    $(".ending").textContent = ended ? (trace.end.status === "crashed" ? "The program crashed here." : "The recording stops here: it ran too long.") : "";
    diagram.innerHTML = draw(step, names, trace.steps[at - 1], freed);
    $(".said pre").innerHTML = printed(step.output);
    arrows(diagram);
    onStep(step);
  }
  dragScrub($(".scrub"), trace.steps.length, seek);
  const watcher = new ResizeObserver(() => arrows(diagram));
  watcher.observe(diagram);
  seek(0);
  return { move: (d) => seek(at + d), seek, line: () => trace.steps[at].line, close: () => watcher.disconnect() };
}
