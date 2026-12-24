// The city: every project is a district, every exercise a building. Roads open as districts finish.
import { PROJECTS, TITLES, levelsFor } from "./projects.js";
import { EXERCISES } from "./sticker-art.js";

// Where each district sits, how many lots wide it is, its colour and its short code.
const DISTRICTS = [
  [540, 190, 3, "#f0526b", "UNX"], [850, 150, 3, "#4aa3e8", "TXT"], [1185, 195, 3, "#ffc445", "LRU"],
  [1265, 440, 4, "#48cb8e", "SH"], [1000, 480, 3, "#a283f5", "MEM"], [755, 440, 4, "#ff8f50", "VM"],
  [515, 545, 3, "#3cc9c3", "MSG"], [620, 740, 4, "#f0526b", "REC"], [915, 720, 4, "#4aa3e8", "SRCH"],
  [1235, 730, 4, "#ffc445", "TCP"],
].map(([x, y, cols, color, code], i) => {
  const rows = Math.ceil(PROJECTS[i].n / cols);
  return { x, y, cols, color, code, w: cols * 40 + 22, h: rows * 40 + 22 };
});

const TREES = [[400, 120], [420, 142], [398, 160], [690, 250], [712, 262], [1010, 90], [1032, 104], [1350, 110], [1372, 132], [1352, 150], [405, 430], [425, 448], [880, 570], [868, 594], [894, 592], [1110, 640], [1132, 622], [455, 815], [478, 826], [770, 830], [1080, 835], [1385, 560], [1395, 300], [640, 610]];
const RIVER = "M300 350C520 295 640 335 780 315S920 300 1010 335S1095 595 1460 590";

const clean = (title) => title.replace(/`/g, "").replace(/ · Optional$/, "");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

// Roads only turn at 45 degrees.
function route(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, sx = Math.sign(dx), sy = Math.sign(dy);
  const ax = Math.abs(dx), ay = Math.abs(dy);
  const [p, q] = ax > ay
    ? [[a.x + (sx * (ax - ay)) / 2, a.y], [b.x - (sx * (ax - ay)) / 2, b.y]]
    : [[a.x, a.y + (sy * (ay - ax)) / 2], [b.x, b.y - (sy * (ay - ax)) / 2]];
  return `M${a.x} ${a.y}L${p}L${q}L${b.x} ${b.y}`;
}

const lot = (d, k) => ({ x: d.x - d.w / 2 + 17 + (k % d.cols) * 40, y: d.y - d.h / 2 + 17 + Math.floor(k / d.cols) * 40 });

function status(kind) {
  if (kind === "done") return `<svg class="st done" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7"/><path d="M4.8 8.2l2.2 2.2 4.2-4.4"/></svg>`;
  if (kind === "next") return `<svg class="st next" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.2"/><path d="M8 4.5a3.5 3.5 0 0 1 0 7z"/></svg>`;
  return `<svg class="st todo" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.2"/></svg>`;
}

export function metroHome({ root, done: start, total, params }) {
  let done = start;
  const levels = () => levelsFor(done);
  const current = () => {
    const i = levels().findIndex((l) => l.done < l.total);
    return i < 0 ? PROJECTS.length - 1 : i;
  };
  const nextIn = (p) => Math.min(PROJECTS[p].n - 1, levels()[p].done);
  let sel = { p: current(), k: nextIn(current()) };
  let zoomed = params.has("zoom");
  let fresh = null; // the building that was just earned
  let opened = null; // the road that was just opened
  let waiting;

  root.innerHTML = `<svg class="city" viewBox="0 0 1440 900"></svg>
    <aside class="panel"></aside>
    <div class="tip" hidden></div>
    <div class="toast" hidden></div>
    <div class="palette" hidden><div><input placeholder="Jump to an exercise…" spellcheck="false"><ul></ul></div></div>`;
  const svg = root.querySelector(".city");
  const panel = root.querySelector(".panel");
  const tip = root.querySelector(".tip");
  const toast = root.querySelector(".toast");
  const palette = root.querySelector(".palette");
  const input = palette.querySelector("input");

  // --- the map ---
  function drawMap() {
    const all = levels();
    const here = current();
    let roads = "", pads = "", labels = "";
    DISTRICTS.forEach((d, i) => {
      const next = DISTRICTS[i + 1];
      if (next) {
        const path = route(d, next);
        roads += all[i].done === all[i].total
          ? `<g class="road ${opened === i ? "opening" : ""}"><path class="case" pathLength="1" d="${path}"/><path class="tar" pathLength="1" d="${path}" id="road-${i}"/></g>`
          : `<path class="plan" d="${path}"/>`;
      }
      const l = all[i];
      const state = l.done === l.total ? "full" : i === here ? "here" : l.done ? "part" : "future";
      let shadows = "", buildings = "";
      for (let k = 0; k < PROJECTS[i].n; k++) {
        const { x, y } = lot(d, k);
        const kind = k < l.done ? "done" : i === here && k === l.done ? "next" : "todo";
        const picked = sel.p === i && sel.k === k ? `<rect class="picked" x="${x - 5}" y="${y - 5}" width="38" height="38" rx="9"/>` : "";
        const isNew = fresh && fresh[0] === i && fresh[1] === k;
        if (kind === "done") shadows += `<path class="shadow ${isNew ? "rise-shadow" : ""}" d="M${x + 26} ${y + 3}l20 20v24q0 5-5 5h-16l-21-21z"/>`;
        const body = kind === "done"
          ? `<rect x="${x}" y="${y + 1}" width="28" height="29" rx="6" fill="${d.color}"/><rect x="${x}" y="${y + 1}" width="28" height="29" rx="6" class="side"/><rect x="${x}" y="${y - 4}" width="28" height="28" rx="6" fill="${d.color}"/><rect class="roof" x="${x + 7}" y="${y + 3}" width="14" height="14" rx="3"/>`
          : kind === "next"
            ? `<rect class="site" x="${x}" y="${y}" width="28" height="28" rx="6" stroke="${d.color}"/><circle class="pulse" cx="${x + 14}" cy="${y + 14}" r="14" stroke="${d.color}"/><path class="pin" d="M${x + 14} ${y + 12}c-7-9-11-14-11-20a11 11 0 0 1 22 0c0 6-4 11-11 20z" fill="${d.color}"/><circle class="pin" cx="${x + 14}" cy="${y - 9}" r="4.500" fill="#fff"/>`
            : `<rect class="empty" x="${x}" y="${y}" width="28" height="28" rx="6"/>`;
        buildings += `<g class="lot ${kind}" data-p="${i}" data-k="${k}">${picked}<g class="${isNew ? "rise" : ""}">${body}</g>${isNew ? `<circle class="boom" cx="${x + 14}" cy="${y + 10}" r="16" stroke="${d.color}"/>` : ""}</g>`;
      }
      pads += `<g class="district ${state}" data-p="${i}"><rect class="pad" x="${d.x - d.w / 2}" y="${d.y - d.h / 2}" width="${d.w}" height="${d.h}" rx="18"/>${shadows}${buildings}</g>`;
      const text = `${PROJECTS[i].name}`, count = `${l.done}/${l.total}`;
      const width = text.length * 7.1 + count.length * 7 + 40;
      // A road arrives from above at these two, so their names go underneath.
      const under = PROJECTS[i].id === "shell" || PROJECTS[i].id === "records";
      const at = under ? d.y + d.h / 2 + 24 : d.y - d.h / 2 - 24;
      labels += `<g class="label ${state}" data-p="${i}" transform="translate(${d.x} ${at})"><g class="grow"><g transform="translate(${-width / 2} -12.500)"><rect width="${width}" height="25" rx="12.500"/><circle cx="13" cy="12.500" r="4" fill="${d.color}"/><text x="23" y="17">${text}</text><text class="n" x="${width - 11}" y="17">${count}</text></g></g></g>`;
    });
    svg.innerHTML = `<path class="river" d="${RIVER}"/><path class="river-in" d="${RIVER}"/>
      ${TREES.map(([x, y], i) => `<g class="tree"><circle class="shadow" cx="${x + 5}" cy="${y + 6}" r="${8 + (i % 3) * 2}"/><circle cx="${x}" cy="${y}" r="${8 + (i % 3) * 2}"/></g>`).join("")}
      ${roads}<g class="cars"></g>${pads}${labels}`;
    buildCars();
    fresh = opened = null;
  }

  // --- traffic on finished roads ---
  let cars = [];
  function buildCars() {
    const layer = svg.querySelector(".cars");
    cars = [...svg.querySelectorAll(".tar")].flatMap((path) => {
      const i = Number(path.id.split("-")[1]);
      const length = path.getTotalLength();
      return [0, 1, 2].map((n) => {
        const el = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        el.setAttribute("x", -7);
        el.setAttribute("y", -4.5);
        el.setAttribute("width", 14);
        el.setAttribute("height", 9);
        el.setAttribute("rx", 3);
        el.setAttribute("fill", DISTRICTS[i].color);
        if (opened === i) el.classList.add("late");
        layer.append(el);
        return { el, path, length, offset: (n / 3 + i * 0.13) % 1 };
      });
    });
    drive(performance.now());
  }
  function drive(now) {
    for (const car of cars) {
      const at = (car.offset * car.length + now * 0.034) % car.length;
      const a = car.path.getPointAtLength(at);
      const b = car.path.getPointAtLength(Math.min(car.length, at + 2));
      const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      car.el.setAttribute("transform", `translate(${a.x} ${a.y}) rotate(${angle})`);
    }
  }
  const moving = !params.has("still") && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (moving) requestAnimationFrame(function tick(now) {
    drive(now);
    requestAnimationFrame(tick);
  });

  // --- camera ---
  const box = { x: 0, y: 0, w: 1440, h: 900 };
  let flight = 0;
  function frame() {
    if (!zoomed) return { x: 0, y: 0, w: 1440, h: 900 };
    // Centre the district in the space beside the panel.
    const d = DISTRICTS[sel.p];
    return { x: d.x - (892 * 700) / 1440, y: d.y - 232, w: 700, h: 437.5 };
  }
  function fly() {
    const from = { ...box }, to = frame(), begin = performance.now(), id = ++flight;
    const step = (now) => {
      if (id !== flight) return;
      const t = moving ? Math.min(1, (now - begin) / 520) : 1;
      const e = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
      for (const key of ["x", "y", "w", "h"]) box[key] = from[key] + (to[key] - from[key]) * e;
      svg.setAttribute("viewBox", `${box.x} ${box.y} ${box.w} ${box.h}`);
      // Names grow more slowly than the map does.
      svg.style.setProperty("--grow", Math.sqrt(box.w / 1440));
      if (t < 1) requestAnimationFrame(step);
    };
    step(begin);
  }

  // --- the panel ---
  function drawPanel() {
    const p = PROJECTS[sel.p], d = DISTRICTS[sel.p], l = levels()[sel.p], here = current();
    const kind = (k) => (k < l.done ? "done" : sel.p === here && k === l.done ? "next" : "todo");
    const state = kind(sel.k);
    const rows = Array.from({ length: p.n }, (_, k) => `<li class="${kind(k)} ${k === sel.k ? "on" : ""}" data-k="${k}">${status(kind(k))}<code>${d.code}-${k + 1}</code><span>${EXERCISES[p.id][k].name}</span>${TITLES[p.id][k].endsWith("Optional") ? "<em>optional</em>" : ""}</li>`).join("");
    const action = state === "next"
      ? `<button class="primary" data-pass>Mark as passed <kbd>↵</kbd></button><p class="fine">Sample progress. Real tests need the editor, which isn't built yet.</p>`
      : done < total ? `<button data-current>Go to my current exercise <kbd>G</kbd></button>` : "";
    panel.innerHTML = `<header><i></i><b>OSER</b><span>Foundation</span><button data-search aria-label="Search">Search <kbd>⌘K</kbd></button></header>
      <div class="head"><i style="background:${d.color}"></i><h1>${p.name}</h1><span>${l.done} of ${l.total}</span></div>
      <div class="bar"><i style="width:${(l.done / l.total) * 100}%;background:${d.color}"></i></div>
      <ul>${rows}</ul>
      <section><small>${d.code}-${sel.k + 1} · ${state === "done" ? "Passed" : state === "next" ? "In progress" : "Not started"}</small>
        <h2>${esc(clean(TITLES[p.id][sel.k]))}</h2>${action}</section>
      <footer><span>${done} of ${total} built</span><div class="bar"><i style="width:${(done / total) * 100}%"></i></div></footer>`;
  }

  function update({ move = false } = {}) {
    drawMap();
    drawPanel();
    if (move) fly();
  }

  function select(p, k = nextIn(p), zoom = zoomed) {
    clearTimeout(waiting);
    tip.hidden = true;
    const move = zoom !== zoomed || p !== sel.p;
    sel = { p, k };
    zoomed = zoom;
    update({ move });
  }

  function pass() {
    const here = current();
    if (done >= total || sel.p !== here || sel.k !== levels()[here].done) return;
    fresh = [sel.p, sel.k];
    done++;
    const next = new URLSearchParams(location.search);
    next.set("done", done);
    history.replaceState(null, "", `?${next}`);
    const finished = levels()[here].done === levels()[here].total;
    if (finished) {
      if (here < PROJECTS.length - 1) opened = here;
      say(here < PROJECTS.length - 1 ? `${PROJECTS[here].name} complete. The road to ${PROJECTS[here + 1].name} is open.` : "The city is complete.");
      update();
      if (here < PROJECTS.length - 1) waiting = setTimeout(() => select(here + 1), 2200);
    } else {
      sel.k++;
      update();
    }
  }

  let fading;
  function say(text) {
    toast.textContent = text;
    toast.hidden = false;
    clearTimeout(fading);
    fading = setTimeout(() => (toast.hidden = true), 3600);
  }

  // --- search ---
  const everything = PROJECTS.flatMap((p, i) => EXERCISES[p.id].map((e, k) => ({ p: i, k, code: `${DISTRICTS[i].code}-${k + 1}`, name: e.name, title: clean(TITLES[p.id][k]) })));
  let hits = [], cursor = 0;
  function search() {
    const q = input.value.trim().toLowerCase();
    hits = everything.filter((e) => `${e.code} ${e.name} ${e.title} ${PROJECTS[e.p].name}`.toLowerCase().includes(q)).slice(0, 8);
    cursor = Math.min(cursor, Math.max(0, hits.length - 1));
    palette.querySelector("ul").innerHTML = hits.map((e, n) => `<li class="${n === cursor ? "on" : ""}" data-n="${n}"><code>${e.code}</code><span>${esc(e.title)}</span><small>${PROJECTS[e.p].name}</small></li>`).join("") || `<li class="none">Nothing matches.</li>`;
  }
  function openSearch() {
    palette.hidden = false;
    input.value = "";
    cursor = 0;
    search();
    input.focus();
  }
  function choose(n) {
    const hit = hits[n];
    if (!hit) return;
    palette.hidden = true;
    select(hit.p, hit.k, true);
  }
  input.addEventListener("input", () => {
    cursor = 0;
    search();
  });
  input.addEventListener("keydown", (e) => {
    e.stopPropagation(); // digits typed here must not switch looks
    if (e.key === "Escape") palette.hidden = true;
    else if (e.key === "Enter") choose(cursor);
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      cursor = (cursor + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % Math.max(1, hits.length);
      search();
    }
  });

  root.addEventListener("click", (e) => {
    const t = e.target;
    if (!palette.hidden) {
      const row = t.closest("[data-n]");
      if (row) choose(Number(row.dataset.n));
      else if (t === palette) palette.hidden = true;
      return;
    }
    if (t.closest("[data-search]")) openSearch();
    else if (t.closest("[data-pass]")) pass();
    else if (t.closest("[data-current]")) select(current(), nextIn(current()), true);
    else if (t.closest("li[data-k]")) select(sel.p, Number(t.closest("li").dataset.k));
    else if (t.closest(".lot")) {
      const { p, k } = t.closest(".lot").dataset;
      select(Number(p), Number(k), true);
    } else if (t.closest("[data-p]")) select(Number(t.closest("[data-p]").dataset.p), undefined, true);
    else if (t.closest(".city") && zoomed) select(sel.p, sel.k, false);
  });
  svg.addEventListener("pointermove", (e) => {
    const hit = e.target.closest(".lot");
    tip.hidden = !hit;
    if (!hit) return;
    const p = Number(hit.dataset.p), k = Number(hit.dataset.k);
    tip.innerHTML = `<code>${DISTRICTS[p].code}-${k + 1}</code> ${EXERCISES[PROJECTS[p].id][k].name}`;
    // The window may be zoomed to fit a small screen, so work in page units.
    tip.style.left = `${(e.clientX / innerWidth) * root.clientWidth + 14}px`;
    tip.style.top = `${(e.clientY / innerHeight) * root.clientHeight + 14}px`;
  });
  svg.addEventListener("pointerleave", () => (tip.hidden = true));

  addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();
    if (((e.metaKey || e.ctrlKey) && key === "k") || key === "/") {
      e.preventDefault();
      return openSearch();
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (key === "escape") select(sel.p, sel.k, false);
    else if (key === "enter" && e.target === document.body) pass();
    else if (key === "g") select(current(), nextIn(current()), true);
    else if (key === "j" || key === "arrowdown") select(sel.p, Math.min(PROJECTS[sel.p].n - 1, sel.k + 1));
    else if (key === "k" || key === "arrowup") select(sel.p, Math.max(0, sel.k - 1));
    else if (key === "arrowright") select(Math.min(PROJECTS.length - 1, sel.p + 1));
    else if (key === "arrowleft") select(Math.max(0, sel.p - 1));
  });

  update({ move: zoomed });
}
