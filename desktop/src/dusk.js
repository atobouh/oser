// Dusk: a walk at the end of the day. Every finished exercise is a lantern in the sky.
import { PROJECTS, TITLES, levelsFor } from "./projects.js";
import { TRACES, locals, changes, charName } from "./trace.js";
import { listing } from "./code.js";
import { player } from "./player.js";
import { rng } from "./random.js";

const ridge = (x, base, a, b, phase) => base + Math.sin(x / a + phase) * b + Math.sin(x / (a * 0.43) + phase * 2.3) * b * 0.4;
const hill = (base, a, b, phase, fill) => {
  let d = "M0 900";
  for (let x = 0; x <= 1440; x += 12) d += `L${x} ${ridge(x, base, a, b, phase).toFixed(1)}`;
  return `<path d="${d}L1440 900z" fill="${fill}"/>`;
};

function sky() {
  const random = rng(5);
  const stars = Array.from({ length: 90 }, () => `<circle cx="${(random() * 1440).toFixed(0)}" cy="${(random() ** 2 * 330).toFixed(0)}" r="${(0.5 + random()).toFixed(1)}" fill="#fff" opacity="${(0.25 + random() * 0.5).toFixed(2)}"/>`).join("");
  return `<defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d1b4e"/><stop offset=".34" stop-color="#57397a"/><stop offset=".56" stop-color="#c95f7c"/><stop offset=".7" stop-color="#ff9a6b"/><stop offset=".8" stop-color="#ffd08a"/></linearGradient>
      <radialGradient id="glow"><stop offset="0" stop-color="#ffd27a" stop-opacity=".95"/><stop offset=".35" stop-color="#ffa04d" stop-opacity=".4"/><stop offset="1" stop-color="#ff8a3d" stop-opacity="0"/></radialGradient>
      <linearGradient id="paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".55" stop-color="#ffc15a"/><stop offset="1" stop-color="#f06a3c"/></linearGradient>
      <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9868a"/><stop offset=".3" stop-color="#8a5285"/><stop offset="1" stop-color="#1c1a47"/></linearGradient>
    </defs><rect width="1440" height="900" fill="url(#sky)"/>${stars}`;
}

const lantern = (x, y, s, cls = "") =>
  `<g class="lantern ${cls}" transform="translate(${x} ${y}) scale(${s})"><circle r="38" fill="url(#glow)"/><path d="M-9-13q9-5 18 0l3 20q-12 5-24 0z" fill="url(#paper)"/><path d="M-6 9h12" stroke="#a23b2a" stroke-width="2.5"/></g>`;

export function duskHome({ root, done: start, total }) {
  let done = start;
  const draw = () => {
    const levels = levelsFor(done);
    const here = levels.findIndex((l) => l.done < l.total);
    const random = rng(23);
    const camp = (i) => {
      const x = 92 + i * 139;
      return { x, y: ridge(x, 712, 150, 26, 2.2) };
    };
    let lanterns = "";
    let camps = "";
    let trail = `M-20 ${ridge(-20, 712, 150, 26, 2.2) + 8}`;
    for (let x = 0; x <= 1460; x += 12) trail += `L${x} ${ridge(x, 712, 150, 26, 2.2) + 8}`;
    PROJECTS.forEach((p, i) => {
      const l = levels[i];
      const { x, y } = camp(i);
      for (let k = 0; k < p.n; k++) {
        const t = random();
        const lx = x + (random() - 0.5) * 150;
        const ly = y - 100 - ((k + random()) / p.n) * 330;
        if (k < l.done) lanterns += lantern(lx.toFixed(0), ly.toFixed(0), (0.5 + t * 0.55).toFixed(2), `d${k % 3}`);
      }
      const lit = l.done > 0;
      camps += `<g transform="translate(${x} ${y})">${lit ? `<circle cy="-8" r="62" fill="url(#glow)" opacity=".65"/>` : ""}
        <path d="M-30 4L0-40 30 4z" fill="${lit ? "#f4a259" : "#2b2350"}"/><path d="M-9 4L0-20 9 4z" fill="${lit ? "#fff0b8" : "#16123a"}"/><path d="M0-40l-7-9M0-40l7-9" stroke="${lit ? "#f4a259" : "#2b2350"}" stroke-width="2.5"/></g>`;
      if (i === here) camps += `<g transform="translate(${x + 46} ${ridge(x + 46, 712, 150, 26, 2.2) + 4})"><circle cx="11" cy="-20" r="30" fill="url(#glow)"/><path d="M-6 0l4-16M4 0l-3-16" stroke="#0e0b28" stroke-width="4" stroke-linecap="round"/><path d="M-9-15q1-18 9-18t7 18z" fill="#0e0b28"/><circle cy="-38" r="6.500" fill="#0e0b28"/><rect x="-13" y="-31" width="8" height="13" rx="3" fill="#0e0b28"/><path d="M3-27l9 6" stroke="#0e0b28" stroke-width="3"/><circle cx="12" cy="-18" r="4" fill="#ffe39a"/></g>`;
      camps += `<text class="camp ${l.done === l.total ? "lit" : i === here ? "now" : ""}" x="${x}" y="${y + (i % 2 ? 66 : 42)}">${p.name}</text>`;
    });
    const next = here < 0 ? "" : TITLES[PROJECTS[here].id][levels[here].done].replace(/`/g, "");
    root.innerHTML = `<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">${sky()}
        <circle cx="1085" cy="600" r="150" fill="url(#glow)"/><circle cx="1085" cy="600" r="54" fill="#fff0c2"/>
        ${hill(580, 190, 46, 0.4, "#a9577f")}${hill(628, 140, 34, 3.1, "#713f73")}${hill(668, 210, 28, 1.3, "#46306a")}${hill(712, 150, 26, 2.2, "#1b1643")}
        <path d="${trail}" fill="none" stroke="#ffd59a" stroke-width="3" stroke-dasharray="1 11" stroke-linecap="round" opacity=".75"/>
        ${lanterns}${camps}</svg>
      <header><h1>${done} lanterns up</h1><p>One for every program you have finished. ${total - done} to go.</p></header>
      ${next ? `<aside><small>Tonight</small><p>${next}</p><button>Walk on</button></aside>` : ""}`;
  };
  draw();
  root.addEventListener("click", (e) => {
    if (e.target.closest("aside button")) {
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

// Watch it run: input floats down a river, one character at a time, under your loop.
export function duskWatch({ root, params }) {
  const trace = TRACES.count;
  const chars = [...trace.stdin].map((c) => c.charCodeAt(0));
  // Characters taken so far: one each time a line that calls getchar has run.
  let taken = 0;
  const reads = trace.steps.map((_, k) => (taken += k && /getchar/.test(trace.source[trace.steps[k - 1].line - 1]) ? 1 : 0));
  // Integers that are only ever 0 or 1 become lamps; the rest become hanging signs.
  const seen = {};
  for (const s of trace.steps) for (const [n, v] of Object.entries(locals(s))) if (n !== "c") (seen[n] ??= new Set()).add(v.n);
  const counters = Object.keys(seen).filter((n) => [...seen[n]].some((v) => v > 1));
  const flags = Object.keys(seen).filter((n) => !counters.includes(n));

  root.innerHTML = `<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice"></svg>
    <div class="dw-code"><div id="dw-code"></div></div><p class="dw-say" id="dw-say"></p>`;
  const svg = root.querySelector("svg");

  const draw = (k) => {
    const step = trace.steps[k];
    const vars = locals(step);
    const change = changes(trace, k);
    const current = reads[k] - 1;
    const BX = 960;
    let boats = "";
    chars.forEach((code, i) => {
      const x = BX + (i - Math.max(0, current)) * 74 + (current < 0 ? 190 : 0);
      if (x < -40 || x > 1480) return;
      const state = i === current ? "cur" : i < current ? "past" : "";
      const y = 652 + Math.sin(i * 1.7) * 6;
      const label = code === 32 ? "␣" : charName(code);
      boats += `<g class="boat ${state}" transform="translate(${x} ${y})">${i === current ? `<circle cy="-16" r="66" fill="url(#glow)"/>` : ""}
        <path d="M-22-38q22-7 44 0l5 38q-27 8-54 0z" fill="url(#paper)"/><ellipse cy="3" rx="31" ry="6" fill="#2a1d4f"/>
        <text y="-11">${label}</text><path class="ref" d="M-20 14h40M-13 24h26M-7 34h14"/></g>`;
    });
    const signs = counters
      .map((n, i) => {
        const x = BX - 190 + i * 190;
        const v = vars[n];
        return `<g class="sign ${change.vars.has(n) ? "hot" : ""}" transform="translate(${x} 418)"><path d="M-44-54v30M44-54v30" stroke="#1b1236" stroke-width="3"/>
          <rect x="-66" y="-26" width="132" height="94" rx="14"/><text class="v" y="30">${v ? v.n : "–"}</text><text class="n" y="55">${n}</text></g>`;
      })
      .join("");
    const lamps = flags
      .map((n, i) => {
        const on = vars[n]?.n === 1;
        return `<g transform="translate(${BX + i * 120} 292)">${on ? `<circle r="90" fill="url(#glow)"/>` : ""}<path d="M0 22v78" stroke="#1b1236" stroke-width="6"/>
          <path d="M-16-18h32l-6 40h-20z" fill="${on ? "#fff0b0" : "#3b2a5e"}" stroke="#1b1236" stroke-width="4"/><text class="flag" y="-32">${n}: ${on ? "yes" : "no"}</text></g>`;
      })
      .join("");
    const out = step.output.trim();
    svg.innerHTML = `${sky()}<circle cx="1260" cy="470" r="110" fill="url(#glow)"/>
      ${hill(540, 190, 30, 0.4, "#9a5180")}${hill(566, 130, 22, 3.1, "#5d386f")}
      <rect y="575" width="1440" height="325" fill="url(#water)"/>
      ${Array.from({ length: 26 }, (_, i) => `<path d="M${(i * 397) % 1440} ${590 + ((i * 83) % 250)}h${40 + ((i * 37) % 80)}" stroke="#ffd9a0" stroke-width="2" opacity="${0.34 - i * 0.01}"/>`).join("")}
      ${boats}
      <path d="M${BX - 300} 590Q${BX} 260 ${BX + 300} 590" fill="none" stroke="#1b1236" stroke-width="20"/><path d="M${BX - 300} 566Q${BX} 236 ${BX + 300} 566" fill="none" stroke="#1b1236" stroke-width="4"/>
      ${lamps}${signs}
      ${out ? `<text class="printed" x="${BX}" y="130">${out}</text><text class="printed-label" x="${BX}" y="166">printed to the screen</text>` : ""}`;
    root.querySelector("#dw-code").innerHTML = listing(trace, step.line, 22);
    root.querySelector("#dw-say").textContent = change.story;
  };
  player(root, trace.steps.length, draw, Number(params.get("step") ?? 0));
}
