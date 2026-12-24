// Style two: every project is a hardware module you install, and pipes are cables.
import { PROJECTS, levelsFor } from "./projects.js";

const el = (html) => html.trim();
const knob = (deg, cls = "") => `<i class="knob ${cls}" style="--a:${deg}deg"></i>`;
const screws = `<i class="screw a"></i><i class="screw b"></i><i class="screw c"></i><i class="screw d"></i>`;

const UNIX = ["echo", "tests", "cat", "wc", "hex", "head", "cp", "grep", "all"];

// A plain bank of step lamps and the install button.
const bank = (l) => `<div class="steps">${Array.from({ length: l.total }, (_, k) => `<div><i class="led ${k < l.done ? "on" : k === l.done ? "blink" : ""}"></i>${k + 1}</div>`).join("")}</div>
  ${l.done < l.total ? `<button class="cap-btn">Install step ${l.done + 1}</button>` : `<p class="stencil">Installed</p>`}`;

const FACE = {
  unix: (l) => `<div class="strips">${UNIX.map((n, k) => `<div class="strip"><i class="led ${k < l.done ? "on" : ""}"></i><i class="toggle ${k < l.done ? "up" : ""}"></i><span>${n}</span><i class="jack" id="jack-${n}"></i></div>`).join("")}</div>`,
  text: () => `<div class="reels"><i class="reel"></i><i class="reel"></i></div><div class="lcd">[to][be][or][not]</div>`,
  lru: () => `<div class="ring">${[1, 0.72, 0.5, 0.32, 0.16].map((o, k) => `<i style="--k:${k};--o:${o}">${k + 1}</i>`).join("")}</div><div class="silk">newest to oldest</div>`,
  shell: () => `<div class="dial">${["fork", "exec", "wait", "pipe", "jobs"].map((s, k) => `<span style="--k:${k}">${s}</span>`).join("")}${knob(36, "huge")}</div>`,
  vm: (l) => bank(l), broker: (l) => bank(l), records: (l) => bank(l), search: (l) => bank(l), tcp: (l) => bank(l),
  alloc: (l) => `<div class="mem">${[3, 2, 4, 1, 2, 5, 3].map((w, k) => `<i class="m${k % 4}" style="flex:${w}"></i>`).join("")}</div>
    <div class="steps">${Array.from({ length: l.total }, (_, k) => `<div><i class="led ${k < l.done ? "on" : k === l.done ? "blink" : ""}"></i>${k + 1}</div>`).join("")}</div>
    ${l.done < l.total ? `<button class="cap-btn">Install step ${l.done + 1}</button>` : `<p class="stencil">Installed</p>`}`,
};

function panel(spec, l, i, here) {
  const state = l.done === l.total ? "in" : i === here ? "now" : "blank";
  const body =
    state === "blank"
      ? `<div class="ghost">${knob(0)}${knob(0)}${knob(0)}</div><p class="stencil">${l.total} steps to install</p>`
      : FACE[spec.id](l);
  return el(`<section class="mod ${spec.id} ${state}">${screws}<h2>${spec.name}</h2>${body}</section>`);
}

export function createRack(root, done) {
  const levels = levelsFor(done);
  const here = levels.findIndex((l) => l.done < l.total);
  const mods = Object.fromEntries(PROJECTS.map((p, i) => [p.id, panel(p, levels[i], i, here)]));
  const screen = el(`<section class="mod crt">${screws}
    <div class="tube"><p class="dim">your echo into your wc</p><p><em>$</em> say to be or not to be | count</p><p class="big">1 6 19</p><p class="dim">lines · words · bytes</p></div>
    <div class="crt-foot"><i class="jack" id="jack-screen"></i><span>screen in</span></div></section>`);
  const total = PROJECTS.reduce((n, p) => n + p.n, 0);

  root.innerHTML = `
    <header class="masthead"><h1>oser<span>rack</span></h1>
      <p>Patch your own programs together. The output is whatever your code really does.</p>
      <div class="vu"><span>${done} of ${total} installed</span><div>${Array.from({ length: 30 }, (_, k) => `<i class="${k < Math.round((done / total) * 30) ? "on" : ""}"></i>`).join("")}</div></div>
    </header>
    <div class="frame">
      <div class="row r1">${mods.unix}${mods.text}${mods.lru}${screen}</div>
      <div class="row r2">${mods.shell}${mods.alloc}${mods.vm}${mods.broker}</div>
      <div class="row r3">${mods.records}${mods.search}${mods.tcp}<section class="mod bay">${screws}<h2>Expansion bay</h2><p class="stencil">Networking, kernels and databases<br>slot in after these</p></section></div>
    </div>
    <svg class="cables"></svg>`;

  const svg = root.querySelector(".cables");
  const centre = (id) => {
    const r = root.querySelector(`#${id}`).getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  };
  const cable = (from, to, color, sag) => {
    const [x1, y1] = centre(from);
    const [x2, y2] = centre(to);
    const d = `M${x1} ${y1} C${x1 + 10} ${y1 + sag} ${x2 - 10} ${y2 + sag} ${x2} ${y2}`;
    const plug = (x, y) => `<circle cx="${x}" cy="${y}" r="13" fill="${color}"/><circle cx="${x}" cy="${y}" r="13" fill="none" stroke="rgb(0 0 0 / .35)" stroke-width="2"/><circle cx="${x - 3}" cy="${y - 3}" r="4" fill="rgb(255 255 255 / .5)"/>`;
    return `<path d="${d}" fill="none" stroke="rgb(0 0 0 / .28)" stroke-width="13" stroke-linecap="round" transform="translate(5 11)"/>
      <path d="${d}" fill="none" stroke="${color}" stroke-width="11" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="rgb(255 255 255 / .38)" stroke-width="3" stroke-linecap="round" transform="translate(-1 -3)"/>
      ${plug(x1, y1)}${plug(x2, y2)}`;
  };
  document.fonts.ready.then(() => {
    svg.innerHTML = cable("jack-echo", "jack-wc", "#ff4f1f", 92) + cable("jack-wc", "jack-screen", "#ffd21f", 56);
  });
}
