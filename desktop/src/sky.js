// Style three: an engraved star atlas. Each exercise is a star, each project a figure.
import { PROJECTS, TITLES, levelsFor } from "./projects.js";
import { rng } from "./random.js";

const TAU = Math.PI * 2;
const ring = (n, r, from = -Math.PI / 2) => Array.from({ length: n }, (_, k) => [Math.cos(from + (k * TAU) / n) * r, Math.sin(from + (k * TAU) / n) * r]);
const chain = (n) => Array.from({ length: n - 1 }, (_, k) => [k, k + 1]);

// stars in local pixels, the lines joining them, and the engraved figure behind them.
const FIGURES = {
  unix: { // a hammer, for the toolbox
    stars: [[-78, -66], [-20, -92], [46, -70], [58, -38], [2, -34], [-52, -22], [8, 4], [26, 46], [44, 88]],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [4, 6], [6, 7], [7, 8]],
    art: (c) => { c.moveTo(-90, -62); c.quadraticCurveTo(-40, -112, 52, -84); c.lineTo(70, -36); c.quadraticCurveTo(20, -52, 8, -28); c.lineTo(58, 90); c.lineTo(34, 100); c.lineTo(-14, -22); c.quadraticCurveTo(-50, -10, -90, -62); },
  },
  text: { // a quill
    stars: [[-70, 70], [-34, 36], [-2, 4], [30, -28], [60, -62], [6, -44]],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 2]],
    art: (c) => { c.moveTo(-82, 82); c.quadraticCurveTo(0, 6, 72, -76); c.quadraticCurveTo(-4, -70, -30, -16); c.lineTo(-18, -14); c.quadraticCurveTo(-44, 8, -46, 36); c.lineTo(-32, 32); c.quadraticCurveTo(-60, 54, -82, 82); c.moveTo(72, -76); c.quadraticCurveTo(54, -4, -30, 40); },
  },
  lru: { // a serpent eating its tail: what leaves comes round again
    stars: ring(5, 58), edges: [...chain(5), [4, 0]],
    art: (c) => { c.arc(0, 0, 68, -1.2, 4.6); c.moveTo(0, -46); c.arc(0, 0, 46, -1.57, 4.5); c.moveTo(-6, -70); c.quadraticCurveTo(30, -88, 34, -56); c.quadraticCurveTo(20, -40, -2, -46); },
  },
  shell: { // a nautilus
    stars: Array.from({ length: 10 }, (_, k) => { const t = k * 0.78; const r = 100 * Math.exp(-0.2 * t); return [Math.cos(t + 2.4) * r, Math.sin(t + 2.4) * r]; }),
    edges: chain(10),
    art: (c) => { for (let t = 0; t < 10; t += 0.05) { const r = 116 * Math.exp(-0.2 * t); c.lineTo(Math.cos(t + 2.4) * r, Math.sin(t + 2.4) * r); } for (let k = 0; k < 12; k++) { const t = k * 0.55, r = 116 * Math.exp(-0.2 * t), r2 = 116 * Math.exp(-0.2 * (t + TAU)); c.moveTo(Math.cos(t + 2.4) * r, Math.sin(t + 2.4) * r); c.quadraticCurveTo(Math.cos(t + 2.75) * r * 0.66, Math.sin(t + 2.75) * r * 0.66, Math.cos(t + 2.4) * r2, Math.sin(t + 2.4) * r2); } },
  },
  alloc: { // stacked blocks
    stars: [[-70, 52], [-70, 8], [-22, 8], [-22, -36], [28, -36], [28, -80]],
    edges: chain(6),
    art: (c) => { c.rect(-74, 10, 48, 44); c.rect(-26, -34, 48, 88); c.rect(24, -78, 48, 132); c.moveTo(-90, 56); c.lineTo(90, 56); },
  },
  vm: { // a cube of pages
    stars: [[-54, -20], [20, -20], [20, 54], [-54, 54], [-20, -54], [54, -54], [54, 20], [-20, 20]],
    edges: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]],
    art: (c) => { for (const k of [-29, -4, 21]) { c.moveTo(k, -20); c.lineTo(k, 54); c.lineTo(k + 34, 20); c.moveTo(-54, k + 8); c.lineTo(20, k + 8); c.lineTo(54, k - 26); } },
  },
  broker: { // a herald's horn
    stars: [[-64, 14], [-4, 0], [52, -52], [66, 4], [44, 50]],
    edges: [[0, 1], [1, 2], [1, 3], [1, 4]],
    art: (c) => { c.moveTo(-78, 8); c.lineTo(-20, -6); c.quadraticCurveTo(30, -20, 54, -66); c.quadraticCurveTo(92, -6, 52, 62); c.quadraticCurveTo(30, 18, -20, 12); c.lineTo(-76, 24); c.closePath(); c.moveTo(54, -66); c.quadraticCurveTo(28, -2, 52, 62); },
  },
  records: { // an open book
    stars: [[-66, -32], [-32, -44], [0, -26], [32, -44], [66, -32], [66, 32], [0, 40], [-66, 32]],
    edges: [...chain(7), [6, 7], [7, 0], [2, 6]],
    art: (c) => { for (const s of [-1, 1]) { c.moveTo(0, -30); c.quadraticCurveTo(s * 36, -58, s * 76, -38); c.lineTo(s * 76, 36); c.quadraticCurveTo(s * 36, 20, 0, 46); for (let y = -18; y < 24; y += 11) { c.moveTo(s * 14, y + 2); c.quadraticCurveTo(s * 38, y - 12, s * 62, y - 4); } } c.moveTo(0, -30); c.lineTo(0, 46); },
  },
  search: { // a looking glass
    stars: [...ring(8, 46).map(([x, y]) => [x - 18, y - 18]), [36, 36], [70, 70]],
    edges: [...chain(8), [7, 0], [3, 8], [8, 9]],
    art: (c) => { c.arc(-18, -18, 57, 0, TAU); c.moveTo(20, -18); c.arc(-18, -18, 38, 0, TAU); c.moveTo(22, 30); c.lineTo(70, 82); c.lineTo(82, 70); c.lineTo(30, 22); },
  },
  tcp: { // a beacon
    stars: [[-44, 70], [-18, 10], [0, -34], [18, 10], [44, 70], [-44, -62], [44, -62]],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [1, 3], [2, 5], [2, 6]],
    art: (c) => { c.moveTo(-52, 76); c.lineTo(0, -44); c.lineTo(52, 76); c.moveTo(-34, 36); c.lineTo(34, 36); c.lineTo(-18, 2); c.moveTo(34, 36); c.lineTo(18, 2); c.lineTo(-34, 36); for (const r of [22, 40]) { c.moveTo(Math.cos(-0.7) * r, -44 + Math.sin(-0.7) * r); c.arc(0, -44, r, -0.7, 0.7); c.moveTo(Math.cos(2.45) * r, -44 + Math.sin(2.45) * r); c.arc(0, -44, r, 2.45, 3.85); } },
  },
};

const PLACE = { unix: [215, 650], text: [480, 730], lru: [690, 590], shell: [965, 690], alloc: [850, 410], vm: [580, 330], broker: [250, 350], records: [465, 130], search: [790, 150], tcp: [1075, 230] };

export function createSky(root, done, width, height) {
  const levels = levelsFor(done);
  const here = levels.findIndex((l) => l.done < l.total);
  const spec = PROJECTS[here];
  const sx = width / 1440;
  const sy = height / 900;
  const k = Math.min(sx, sy);
  const l = levels[here];
  // A window of four exercises around the next one.
  const first = Math.max(0, Math.min(l.done - 2, l.total - 4));
  const steps = TITLES[spec.id].slice(first, first + 4).map((t) => t.replace(/^(Implement|Build) (an? )?/, "").replace(/^./, (c) => c.toUpperCase()));

  root.innerHTML = `<canvas></canvas>
    <header><h1>Your sky</h1><p>${done} stars lit. Every one is a program you wrote.</p></header>
    ${PROJECTS.map((p, i) => { const [x, y] = PLACE[p.id]; const n = levels[i]; return `<div class="name ${n.done === n.total ? "lit" : i === here ? "now" : ""}" style="left:${x * sx}px;top:${(y + (p.id === "shell" ? 108 : 98)) * sy}px">${p.name}<small>${n.done} of ${n.total}</small></div>`; }).join("")}
    <aside><p class="lead">You are charting</p><h2>${spec.name}</h2>
      <ol>${steps.map((t, i) => `<li class="${i + first < l.done ? "lit" : i + first === l.done ? "next" : ""}">${t}</li>`).join("")}</ol>
      <button>Light the next star</button></aside>`;

  const canvas = root.querySelector("canvas");
  const dpr = Math.max(devicePixelRatio, 1.5);
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  const c = canvas.getContext("2d");
  c.scale(dpr, dpr);

  const sky = c.createRadialGradient(width * 0.45, height * 0.55, 60, width * 0.5, height * 0.5, width * 0.75);
  sky.addColorStop(0, "#1b2a63");
  sky.addColorStop(0.55, "#0d153a");
  sky.addColorStop(1, "#050818");
  c.fillStyle = sky;
  c.fillRect(0, 0, width, height);

  const random = rng(11);
  // Milky way: soft clouds along a diagonal, then dust.
  c.globalCompositeOperation = "screen";
  for (let i = 0; i < 90; i++) {
    const t = random();
    const x = t * width * 1.1 + (random() - 0.5) * 220;
    const y = height * (0.98 - t * 0.9) + (random() - 0.5) * 220;
    const r = 60 + random() * 130;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, ["rgb(95 80 190 / .10)", "rgb(50 130 180 / .09)", "rgb(170 90 140 / .06)"][i % 3]);
    g.addColorStop(1, "rgb(0 0 0 / 0)");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 2600; i++) {
    const near = i < 1700;
    const t = random();
    const x = near ? random() * width : t * width + (random() - 0.5) * 260;
    const y = near ? random() * height : height * (0.98 - t * 0.9) + (random() - 0.5) * 240;
    c.fillStyle = `rgb(225 232 255 / ${0.12 + random() ** 3 * 0.75})`;
    c.beginPath();
    c.arc(x, y, 0.35 + random() ** 6 * 1.5, 0, TAU);
    c.fill();
  }
  c.globalCompositeOperation = "source-over";

  // Atlas grid.
  c.strokeStyle = "rgb(214 178 106 / .13)";
  c.lineWidth = 1;
  const ox = width * 0.42, oy = height * 1.28;
  for (let r = 240; r < 1500; r += 170) { c.beginPath(); c.arc(ox, oy, r, 0, TAU); c.stroke(); }
  for (let a = Math.PI; a < TAU; a += Math.PI / 14) { c.beginPath(); c.moveTo(ox + Math.cos(a) * 240, oy + Math.sin(a) * 240); c.lineTo(ox + Math.cos(a) * 1700, oy + Math.sin(a) * 1700); c.stroke(); }

  // The route between figures.
  c.setLineDash([2, 8]);
  c.lineCap = "round";
  c.strokeStyle = "rgb(232 200 130 / .55)";
  c.lineWidth = 2;
  c.beginPath();
  PROJECTS.forEach((p, i) => {
    const [x, y] = PLACE[p.id];
    if (!i) return c.moveTo(x * sx, y * sy);
    const [px, py] = PLACE[PROJECTS[i - 1].id];
    c.quadraticCurveTo(((px + x) / 2) * sx, ((py + y) / 2 + 55) * sy, x * sx, y * sy);
  });
  c.stroke();
  c.setLineDash([]);

  PROJECTS.forEach((p, i) => {
    const fig = FIGURES[p.id];
    const n = levels[i];
    const full = n.done === n.total;
    c.save();
    c.translate(PLACE[p.id][0] * sx, PLACE[p.id][1] * sy);
    c.scale(k, k);
    // Dim the route and dust under each figure so it reads cleanly.
    const veil = c.createRadialGradient(0, 0, 0, 0, 0, 125);
    veil.addColorStop(0, "rgb(9 14 40 / .82)");
    veil.addColorStop(1, "rgb(9 14 40 / 0)");
    c.fillStyle = veil;
    c.fillRect(-125, -125, 250, 250);

    // The engraving appears once its stars do.
    const ink = full ? 0.72 : i === here ? 0.38 : 0.13;
    c.beginPath();
    fig.art(c);
    if (full) {
      c.save();
      c.clip("evenodd");
      c.strokeStyle = "rgb(230 190 110 / .2)";
      c.lineWidth = 0.8;
      for (let h = -240; h < 240; h += 6) { c.beginPath(); c.moveTo(h, -130); c.lineTo(h + 130, 130); c.stroke(); }
      c.restore();
      c.beginPath();
      fig.art(c);
    }
    c.strokeStyle = `rgb(235 196 116 / ${ink})`;
    c.lineWidth = 1.3;
    c.lineJoin = "round";
    c.stroke();

    for (const [a, b] of fig.edges) {
      const on = a < n.done && b < n.done;
      c.beginPath();
      c.moveTo(...fig.stars[a]);
      c.lineTo(...fig.stars[b]);
      c.strokeStyle = on ? "rgb(255 236 190 / .9)" : "rgb(160 178 235 / .28)";
      c.lineWidth = on ? 1.6 : 1;
      c.shadowColor = "#ffc766";
      c.shadowBlur = on ? 10 : 0;
      c.stroke();
    }
    c.shadowBlur = 0;

    fig.stars.forEach(([x, y], s) => {
      if (s < n.done) {
        const glow = c.createRadialGradient(x, y, 0, x, y, 22);
        glow.addColorStop(0, "rgb(255 214 138 / .95)");
        glow.addColorStop(0.25, "rgb(255 180 90 / .35)");
        glow.addColorStop(1, "rgb(255 180 90 / 0)");
        c.fillStyle = glow;
        c.fillRect(x - 22, y - 22, 44, 44);
        c.fillStyle = "#fff8e6";
        c.beginPath();
        for (let q = 0; q < 8; q++) c.lineTo(x + Math.cos((q * TAU) / 8) * (q % 2 ? 2.2 : 11), y + Math.sin((q * TAU) / 8) * (q % 2 ? 2.2 : 11));
        c.fill();
      } else {
        const next = i === here && s === n.done;
        c.fillStyle = "#0d153a";
        c.strokeStyle = next ? "#ff9d6e" : "rgb(190 205 255 / .75)";
        c.lineWidth = next ? 2 : 1.2;
        c.beginPath();
        c.arc(x, y, next ? 6 : 3.6, 0, TAU);
        c.fill();
        c.stroke();
        if (next) for (const [r, o] of [[14, 0.7], [23, 0.35], [34, 0.15]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.strokeStyle = `rgb(255 157 110 / ${o})`; c.stroke(); }
      }
    });
    c.restore();
  });
}
