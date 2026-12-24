// X-ray: no metaphor. The memory itself, for any program the tracer can run.
import { PROJECTS, levelsFor } from "./projects.js";
import { TRACES, locals, changes, show, charName } from "./trace.js";
import { listing } from "./code.js";
import { player } from "./player.js";

const PROGRAMS = { say: "echo", count: "wc", playlist: "linked list" };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

// The shape of a run: which line was running at each step.
function fingerprint(trace, width, height, at = -1) {
  const lines = trace.source.length;
  const x = (k) => (k / Math.max(1, trace.steps.length - 1)) * (width - 8) + 4;
  const y = (line) => ((line - 1) / Math.max(1, lines - 1)) * (height - 10) + 5;
  const d = trace.steps.map((s, k) => `${k ? "L" : "M"}${x(k).toFixed(1)} ${y(s.line).toFixed(1)}`).join("");
  return `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" class="print"><path d="${d}"/>${trace.steps.map((s, k) => `<circle cx="${x(k).toFixed(1)}" cy="${y(s.line).toFixed(1)}" r="2"/>`).join("")}
    ${at >= 0 ? `<line x1="${x(at)}" x2="${x(at)}" y1="0" y2="${height}"/><circle class="now" cx="${x(at)}" cy="${y(trace.steps[at].line)}" r="6"/>` : ""}</svg>`;
}

export function xrayHome({ root, done: start, total, go }) {
  let done = start;
  const draw = () => {
    const levels = levelsFor(done);
    const here = levels.findIndex((l) => l.done < l.total);
    root.innerHTML = `<header class="xh"><h1>Nothing hidden.</h1><p>See every byte your program touches. ${done} of ${total} exercises done.</p></header>
      <div class="xh-body"><table>${PROJECTS.map((p, i) => `<tr class="${i === here ? "now" : ""}"><th>${p.name}</th><td>${Array.from({ length: p.n }, (_, k) => `<i class="${k < levels[i].done ? "on" : i === here && k === levels[i].done ? "next" : ""}"></i>`).join("")}</td><td class="count">${levels[i].done}/${p.n}</td></tr>`).join("")}</table>
      <div class="runs"><h2>Recorded runs</h2>${Object.entries(PROGRAMS).map(([id, name]) => `<button data-program="${id}"><span><b>${name}</b><small>${TRACES[id].steps.length} steps · the line it ran, over time</small></span>${fingerprint(TRACES[id], 610, 138)}</button>`).join("")}</div></div>`;
  };
  draw();
  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-program]");
    if (b) go({ screen: "watch", program: b.dataset.program });
  });
  addEventListener("keydown", (e) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (d) {
      done = Math.max(0, Math.min(total, done + d));
      draw();
    }
  });
}

// A C string as the bytes it really is, ending in its zero.
const bytes = (text) => `<span class="bytes">${[...text].slice(0, 14).map((c) => `<i>${c === " " ? "␣" : esc(c)}</i>`).join("")}<i class="zero">\\0</i></span>`;

function cell(v) {
  if (v.kind === "pointer") {
    if (!v.to) return `<span class="null">NULL</span>`;
    if (v.text != null) return bytes(v.text);
    return `<span class="ptr" data-to="${v.to}">0x…${(v.to % 4096).toString(16).padStart(3, "0")}</span>`;
  }
  if (v.kind === "strings") return `<span class="vector">${v.items.map((s, i) => `<span><em>[${i}]</em>${bytes(s ?? "")}</span>`).join("")}<span><em>[${v.items.length}]</em><span class="null">NULL</span></span></span>`;
  if (v.kind === "number" && v.n > 8 && v.n < 127) return `<span class="num">${v.n}</span><em class="as">'${esc(charName(v.n))}'</em>`;
  return `<span class="num">${esc(show(v))}</span>`;
}

export function xrayWatch({ root, params, go }) {
  const id = TRACES[params.get("program")] ? params.get("program") : "playlist";
  const trace = TRACES[id];
  root.innerHTML = `<header class="xw"><h1>X-ray</h1><nav>${Object.entries(PROGRAMS).map(([k, name]) => `<button data-program="${k}" class="${k === id ? "on" : ""}">${name}</button>`).join("")}</nav><p id="xw-say"></p></header>
    <section class="xw-code"><h2>Code <span>times run</span></h2><div id="xw-code"></div></section>
    <section class="xw-stack"><h2>Stack</h2><div id="xw-stack"></div></section>
    <section class="xw-heap"><h2 id="xw-title">Heap</h2><div id="xw-heap"></div><h2>Output</h2><pre id="xw-out"></pre></section>
    <section class="xw-time"><div id="xw-time"></div></section>
    <svg class="arrows"></svg>`;
  root.querySelector("nav").addEventListener("click", (e) => {
    const b = e.target.closest("[data-program]");
    if (b) go({ program: b.dataset.program });
  });
  const usesHeap = trace.steps.some((s) => s.heap.length);

  const draw = (k) => {
    const step = trace.steps[k];
    const change = changes(trace, k);
    root.querySelector("#xw-say").textContent = change.story;
    const hits = {};
    for (const s of trace.steps.slice(0, k)) hits[s.line] = (hits[s.line] ?? 0) + 1;
    const codeRoot = root.querySelector("#xw-code");
    codeRoot.innerHTML = listing(trace, step.line, 26);
    for (const li of codeRoot.querySelectorAll("li")) {
      const n = hits[li.querySelector("b").textContent];
      if (n) li.insertAdjacentHTML("beforeend", `<span class="hits">${n}×</span>`);
    }
    root.querySelector("#xw-stack").innerHTML = step.stack
      .map((f, r) => `<div class="frame ${r ? "waiting" : ""}"><h3>${f.function}()<small>line ${f.line}</small></h3>${f.variables.map((v) => `<div class="var ${!r && change.vars.has(v.name) ? "hot" : ""}"><span class="name">${v.name}<small>${esc(v.type)}</small></span>${cell(v.value)}</div>`).join("") || `<p class="none">no variables yet</p>`}</div>`)
      .join("");
    let heap;
    if (usesHeap) {
      heap = step.heap.map((b) => `<div class="block ${change.made.some((m) => m.address === b.address) ? "hot" : ""}" data-at="${b.address}"><h3>0x…${(b.address % 4096).toString(16).padStart(3, "0")}<small>${b.size} bytes</small></h3>${(b.value?.fields ?? []).map((f) => `<div class="var"><span class="name">${f.name}</span>${cell(f.value)}</div>`).join("") || `<p class="none">not filled in yet</p>`}</div>`).join("");
      heap ||= `<p class="none">nothing allocated</p>`;
    } else {
      let taken = 0;
      for (let i = 1; i <= k; i++) if (/getchar/.test(trace.source[trace.steps[i - 1].line - 1])) taken++;
      heap = trace.stdin
        ? `<div class="tape">${[...trace.stdin].map((c, i) => `<i class="${i === taken - 1 ? "at" : i < taken ? "read" : ""}">${c === " " ? "␣" : c === "\n" ? "\\n" : esc(c)}</i>`).join("")}</div>`
        : `<p class="none">this program allocates nothing</p>`;
    }
    root.querySelector("#xw-title").textContent = usesHeap ? "Heap" : trace.stdin ? "Input" : "Heap";
    root.querySelector("#xw-heap").innerHTML = heap;
    root.querySelector("#xw-out").textContent = step.output || " ";
    root.querySelector("#xw-time").innerHTML = fingerprint(trace, 1392, 92, k);
    arrows();
  };

  function arrows() {
    const svg = root.querySelector(".arrows");
    let paths = `<defs><marker id="head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0l10 5-10 5z"/></marker></defs>`;
    for (const from of root.querySelectorAll(".ptr")) {
      const to = root.querySelector(`[data-at="${from.dataset.to}"]`);
      if (!to) {
        from.classList.add("dead");
        continue;
      }
      const a = from.getBoundingClientRect();
      const b = to.getBoundingClientRect();
      const y1 = a.top + a.height / 2;
      const y2 = b.top + 16;
      // Within the heap, loop round the right-hand side; from the stack, cross over.
      const inside = from.closest(".block");
      paths += inside
        ? `<path class="h" marker-end="url(#head)" d="M${a.right + 3} ${y1}C${b.right + 46} ${y1} ${b.right + 46} ${y2} ${b.right + 2} ${y2}"/>`
        : `<path marker-end="url(#head)" d="M${a.right + 3} ${y1}C${a.right + 90} ${y1} ${b.left - 90} ${y2} ${b.left - 2} ${y2}"/>`;
    }
    svg.innerHTML = paths;
  }

  const seek = player(root, trace.steps.length, draw, Number(params.get("step") ?? 0));
  root.querySelector("#xw-time").addEventListener("click", (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    seek(Math.round(((e.clientX - box.left) / box.width) * (trace.steps.length - 1)));
  });
  document.fonts.ready.then(arrows);
}
