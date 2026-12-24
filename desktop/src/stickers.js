// Stickers: progress is a sticker book; your program is acted out by Pip.
import { PROJECTS, TITLES, levelsFor } from "./projects.js";
import { TRACES, locals, changes, show } from "./trace.js";
import { listing } from "./code.js";
import { player } from "./player.js";

const eyes = (x, y, gap = 18, r = 7) =>
  [x - gap / 2, x + gap / 2].map((cx) => `<circle cx="${cx}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${cx + 1.5}" cy="${y + 1.5}" r="${r * 0.55}" fill="#1c1a2b" stroke="none"/>`).join("");
const smile = (x, y) => `<path d="M${x - 7} ${y}q7 7 14 0" fill="none"/>`;

// One die-cut character per project, drawn in a 120 by 120 box.
const ART = {
  unix: `<path d="M22 30q0-14 16-14h44q18 0 22 16l-20 6v8H36v-8H22z" fill="#ff6b57"/><path d="M50 46h20v52q0 8-10 8t-10-8z" fill="#ffc44d"/>${eyes(60, 30)}${smile(60, 40)}`,
  text: `<path d="M24 100q2-20 10-32L80 18q10-10 22 2t2 22L56 90q-10 8-32 10z" fill="#4db8ff"/><path d="M24 100l12-24 14 14z" fill="#ffe0b8"/>${eyes(66, 48)}${smile(62, 62)}`,
  lru: `<path d="M60 14a46 46 0 1 0 44 32l-20 6a26 26 0 1 1-24-18v12l28-20-28-20z" fill="#9b7bff"/>${eyes(48, 84, 15, 6)}${smile(72, 94)}`,
  shell: `<path d="M14 90q-4-70 50-72 46 2 44 40-2 30-34 30-24-2-22-22 2-14 16-12" fill="#3ecfb2"/><path d="M14 90q30 18 90 4" fill="none"/>${eyes(36, 70)}${smile(36, 82)}`,
  alloc: `<rect x="14" y="58" width="44" height="44" rx="8" fill="#ffc44d"/><rect x="62" y="58" width="44" height="44" rx="8" fill="#4db8ff"/><rect x="36" y="14" width="46" height="44" rx="8" fill="#ff7fb0"/>${eyes(59, 32)}${smile(59, 45)}`,
  vm: `<rect x="30" y="14" width="68" height="78" rx="9" fill="#c9b8ff"/><rect x="22" y="22" width="68" height="78" rx="9" fill="#9b7bff"/><rect x="14" y="30" width="68" height="78" rx="9" fill="#fff"/>${eyes(48, 58)}${smile(48, 74)}<path d="M28 90h40" fill="none"/>`,
  broker: `<rect x="12" y="30" width="96" height="68" rx="10" fill="#ffd93d"/><path d="M14 38l46 34 46-34" fill="none"/>${eyes(60, 50)}${smile(60, 86)}`,
  records: `<rect x="20" y="18" width="80" height="88" rx="9" fill="#5fd07a"/><path d="M20 62h80" fill="none"/><rect x="46" y="74" width="28" height="10" rx="4" fill="#fff"/>${eyes(60, 36)}${smile(60, 48)}`,
  search: `<path d="M74 74l30 30" stroke-width="18" stroke="#1c1a2b"/><path d="M74 74l30 30" stroke="#ff8f4d" stroke-width="9"/><circle cx="50" cy="50" r="38" fill="#4db8ff"/><circle cx="50" cy="50" r="27" fill="#d8f1ff"/>${eyes(50, 46)}${smile(50, 62)}`,
  tcp: `<path d="M38 108l14-60h16l14 60z" fill="#ff7fb0"/><circle cx="60" cy="34" r="20" fill="#ff6b57"/><path d="M28 14q-14 20 0 40M92 14q14 20 0 40" fill="none"/>${eyes(60, 32, 15, 6)}${smile(60, 44)}`,
};
const sticker = (id, cls = "") => `<svg class="die ${cls}" viewBox="-12 -12 144 144"><g class="rim">${ART[id]}</g><g class="ink">${ART[id]}</g></svg>`;

const TILT = [-5, 4, -3, 6, -4, 3, -6, 5, -2, 4];
const NAMES = ["Unix commands", "Text parsing", "LRU cache", "Unix shell", "Allocator", "Virtual memory", "Message broker", "Binary records", "Parallel search", "TCP server"];

export function stickerHome({ root, done: start, total }) {
  let done = start;
  const draw = () => {
    const levels = levelsFor(done);
    const here = levels.findIndex((l) => l.done < l.total);
    const slot = (p, i) => {
      const l = levels[i];
      const state = l.done === l.total ? "got" : i === here ? "now" : "empty";
      return `<figure class="slot ${state}" style="--t:${TILT[i]}deg">${sticker(p.id)}${state === "now" ? `<em>peeling in!</em>` : ""}
        <figcaption>${NAMES[i]}</figcaption><div class="dots">${Array.from({ length: l.total }, (_, k) => `<i class="${k < l.done ? "on" : ""}"></i>`).join("")}</div></figure>`;
    };
    const next = here < 0 ? null : TITLES[PROJECTS[here].id][levels[here].done].replace(/`/g, "");
    root.innerHTML = `<div class="book">
        <section class="page"><header><h1>My computer<br>sticker book</h1><p>${done} of ${total} dots filled</p></header><div class="slots">${PROJECTS.slice(0, 4).map(slot).join("")}</div></section>
        <section class="page"><div class="slots six">${PROJECTS.slice(4).map((p, i) => slot(p, i + 4)).join("")}</div></section>
        <div class="spine"></div>
        ${next ? `<aside class="note"><b>Next sticker dot</b><p>${next}</p><button>Let's go!</button></aside>` : ""}
      </div>`;
  };
  draw();
  root.addEventListener("click", (e) => {
    if (e.target.closest(".note button")) {
      done = Math.min(total, done + 1);
      draw();
    }
  });
  addEventListener("keydown", (e) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (d) {
      done = Math.max(0, Math.min(total, done + d));
      draw();
    }
  });
}

const pip = (mood) => `<svg class="pip" viewBox="0 0 130 140">
  <path d="M65 8v18" stroke="#1c1a2b" stroke-width="5"/><circle cx="65" cy="9" r="8" fill="#ffd93d" stroke="#1c1a2b" stroke-width="4"/>
  <path d="M65 24c34 0 52 30 52 62 0 30-22 44-52 44S13 116 13 86c0-32 18-62 52-62z" fill="#ff6b57" stroke="#1c1a2b" stroke-width="5"/>
  <g stroke="#1c1a2b" stroke-width="4">${eyes(65, 66, 34, 14)}</g>
  <path d="${mood === "wow" ? "M56 94a9 10 0 1 0 18 0 9 10 0 1 0-18 0" : "M48 90q17 20 34 0"}" fill="${mood === "wow" ? "#7a1f2b" : "none"}" stroke="#1c1a2b" stroke-width="5" stroke-linecap="round"/>
  <path d="M38 128v8M92 128v8" stroke="#1c1a2b" stroke-width="9" stroke-linecap="round"/></svg>`;

const HUES = ["#4db8ff", "#ffd93d", "#5fd07a", "#c9a4ff", "#ff9d5c", "#ff7fb0"];
const STAGE = { w: 900, h: 560 };

// Watch it run: names are luggage tags, heap blocks are balloons, pointers are strings.
export function stickerWatch({ root, params }) {
  const trace = TRACES.playlist;
  // Every block keeps one place for the whole run, in the order it was made.
  const slots = [...new Set(trace.steps.flatMap((s) => s.heap.map((b) => b.address)))];
  const contents = {};
  for (const s of trace.steps) for (const b of s.heap) if (b.value) contents[b.address] = b.value;
  const place = (a) => ({ x: 150 + slots.indexOf(a) * (600 / Math.max(1, slots.length - 1)), y: 300 + (slots.indexOf(a) % 2) * 26 });
  const title = (a) => contents[a]?.fields.find((f) => f.value.text != null)?.value.text ?? "?";

  root.innerHTML = `<div class="sw-code"><h2>Pip runs your code</h2><div id="sw-code"></div></div>
    <div class="sw-wall"><svg viewBox="0 0 ${STAGE.w} ${STAGE.h}" id="sw-svg"></svg></div>
    <div class="sw-talk">${pip("happy")}<div class="bubble" id="sw-say"></div></div>
    <div class="receipt"><small>printed</small><pre id="sw-out"></pre></div>`;

  const draw = (k) => {
    const step = trace.steps[k];
    const live = new Set(step.heap.map((b) => b.address));
    const change = changes(trace, k);
    const popped = new Set(change.freed.map((b) => b.address));
    // Tags: every variable of every running function, the current one first.
    const rows = step.stack
      .map((frame, r) => ({ frame, r }))
      .reverse();
    let strings = "";
    let tags = "";
    let x = 40;
    for (const { frame, r } of rows) {
      const group = x;
      for (const v of frame.variables) {
        const isPointer = v.value.kind === "pointer" && v.value.text === undefined;
        const to = isPointer ? v.value.to : 0;
        const width = Math.max(96, (v.name.length + (isPointer ? 2 : show(v.value).length + 3)) * 11);
        const cx = x + width / 2;
        const hot = r === 0 && change.vars.has(v.name);
        tags += `<g class="tagv ${hot ? "hot" : ""}" transform="translate(${x} 54)"><path d="M10 0h${width - 20}q10 0 10 10v28q0 10-10 10H10Q0 48 0 38V10Q0 0 10 0z"/>
          <text x="${width / 2}" y="31">${isPointer ? v.name + (to ? "" : " = NULL") : `${v.name} = ${show(v.value).replace(/&/g, "&amp;")}`}</text></g>`;
        if (to) {
          const known = slots.includes(to);
          const p = known ? place(to) : { x: cx, y: 190 };
          const gone = !live.has(to);
          strings += `<path class="string ${gone ? "dead" : ""} ${hot ? "hot" : ""}" d="M${cx} 102C${cx} ${170 + r * 20} ${p.x} 160 ${p.x} ${p.y - 68}"/><circle class="knot" cx="${cx}" cy="102" r="5"/>`;
          if (gone) strings += `<text class="gone" x="${p.x}" y="${p.y - 40}">freed memory!</text>`;
        }
        x += width + 14;
      }
      tags += `<text class="frame" x="${group + 4}" y="40">${frame.function}()</text>`;
      x += 30;
    }
    let balloons = "";
    let links = "";
    for (const a of slots) {
      const p = place(a);
      if (popped.has(a)) {
        balloons += `<g class="pop" transform="translate(${p.x} ${p.y})"><path d="${Array.from({ length: 18 }, (_, i) => `${i ? "L" : "M"}${Math.cos((i * Math.PI) / 9) * (i % 2 ? 36 : 72)} ${Math.sin((i * Math.PI) / 9) * (i % 2 ? 36 : 72)}`).join("")}z"/><text y="8">POP!</text></g>`;
      }
      if (!live.has(a)) continue;
      const value = step.heap.find((b) => b.address === a).value ?? contents[a];
      const hue = HUES[slots.indexOf(a) % HUES.length];
      const next = value?.fields.find((f) => f.value.kind === "pointer" && f.value.text === undefined);
      balloons += `<g class="balloon" transform="translate(${p.x} ${p.y})"><ellipse rx="66" ry="68" fill="${hue}"/><path d="M-9 66h18l-9 14z" fill="${hue}"/>
        <path class="shine" d="M-44-22q8-28 34-36"/><text class="name" y="-2">${contents[a] ? title(a) : "new block"}</text>
        <text class="field" y="30">${next ? (next.value.to ? "next ●" : "next: NULL") : ""}</text></g>`;
      const to = next?.value.to;
      if (to && slots.includes(to)) {
        const q = place(to);
        const dead = !live.has(to);
        links += `<path class="link ${dead ? "dead" : ""}" marker-end="url(#tip)" d="M${p.x} ${p.y + 82}C${p.x} ${p.y + 190} ${q.x} ${q.y + 190} ${q.x} ${q.y + 88}"/>`;
      }
    }
    root.querySelector("#sw-svg").innerHTML = `<defs><marker id="tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0l10 5-10 5z" fill="#1c1a2b"/></marker></defs>${strings}${links}${balloons}${tags}`;
    root.querySelector("#sw-code").innerHTML = listing(trace, step.line, 26);
    root.querySelector("#sw-say").textContent = change.story;
    root.querySelector(".pip").outerHTML = pip(change.freed.length || change.made.length ? "wow" : "happy");
    root.querySelector("#sw-out").textContent = step.output || " ";
  };
  player(root, trace.steps.length, draw, Number(params.get("step") ?? 0));
}
