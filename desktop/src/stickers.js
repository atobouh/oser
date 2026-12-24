// The sticker book: a cover spread of characters, and a page of stickers for each project.
import { PROJECTS, TITLES, levelsFor } from "./projects.js";
import { character, badge, DEFS, confetti } from "./sticker-art.js";
export { stickerWatch } from "./sticker-watch.js";

const TILT = [-5, 4, -3, 6, -4, 3, -6, 5, -2, 4];
const NAMES = ["Unix commands", "Text parsing", "LRU cache", "Unix shell", "Allocator", "Virtual memory", "Message broker", "Binary records", "Parallel search", "TCP server"];
// Projects with a recorded run Pip can act out.
const RECORDED = { unix: [["echo", "say"], ["wc", "count"]], lru: [["playlist", "playlist"]] };
const clean = (title) => title.replace(/`/g, "").replace(/ · Optional$/, "");

export function stickerHome({ root, done: start, total, params, go }) {
  let done = start;
  let open = PROJECTS.findIndex((p) => p.id === params.get("page"));
  // The sticker to animate on the next draw, as [project, exercise].
  let fresh = params.has("slap") && open >= 0 ? [open, Number(params.get("slap"))] : null;

  const levels = () => levelsFor(done);
  const current = () => levels().findIndex((l) => l.done < l.total);

  function cover() {
    const all = levels();
    const here = current();
    const slot = (p, i) => {
      const l = all[i];
      const state = l.done === l.total ? "gold" : i === here ? "now" : l.done ? "" : "empty";
      return `<button class="slot ${state}" data-open="${i}" style="--t:${TILT[i]}deg">${character(p.id, state)}${i === here ? `<em>you are here</em>` : ""}
        <b>${NAMES[i]}</b><span class="meter"><i style="width:${(l.done / l.total) * 100}%"></i></span></button>`;
    };
    const note = here < 0
      ? `<aside class="note"><b>The book is full!</b><p>Every sticker is in. You built the whole thing.</p></aside>`
      : `<aside class="note"><b>Up next</b><p>${clean(TITLES[PROJECTS[here].id][all[here].done])}</p><button data-open="${here}">Open the page</button></aside>`;
    return `<section class="page left"><header><div><h1>My computer<br>sticker book</h1><p>${done} of ${total} stickers</p></div>${note}</header>
        <div class="slots">${PROJECTS.slice(0, 4).map(slot).join("")}</div></section>
      <section class="page right"><div class="slots six">${PROJECTS.slice(4).map((p, i) => slot(p, i + 4)).join("")}</div></section>`;
  }

  function spread(i) {
    const p = PROJECTS[i];
    const l = levels()[i];
    const here = current();
    const gold = l.done === l.total;
    const next = gold ? "" : clean(TITLES[p.id][l.done]);
    const runs = (RECORDED[p.id] ?? []).map(([name, program]) => `<button class="quiet" data-watch="${program}">Watch Pip run ${name}</button>`).join("");
    const stickers = Array.from({ length: p.n }, (_, k) => {
      const state = k < l.done ? "got" : k === l.done && i === here ? "next" : "empty";
      const slap = fresh && fresh[0] === i && fresh[1] === k ? "slap" : "";
      const bonus = TITLES[p.id][k].endsWith("Optional");
      return `<figure class="cell ${state} ${slap}" style="--t:${((k * 7) % 11) - 5}deg" title="${clean(TITLES[p.id][k])}">${badge(p.id, k, state)}${state === "next" ? "<em>stick me!</em>" : ""}${bonus ? "<small>bonus</small>" : ""}</figure>`;
    }).join("");
    return `<section class="page left project"><button class="back" data-back>‹ Back to the book</button>
        <div class="hero ${gold ? "gold" : ""} ${fresh && fresh[0] === i && gold ? "slap" : ""}" style="--t:${TILT[i] / 2}deg">${character(p.id, gold ? "gold" : l.done ? "" : "empty")}</div>
        <h2>${NAMES[i]}</h2><p class="count">${gold ? "Page complete!" : `${l.done} of ${l.total} stickers`}</p>
        ${next ? `<div class="card"><b>${i === here ? "Up next" : "Coming later"}</b><p>${next}</p>${i === here ? `<button data-stick>Pretend I passed it</button>` : ""}</div>` : ""}
        <div class="runs">${runs}</div></section>
      <section class="page right"><div class="cells ${p.n <= 6 ? "two" : ""} ${p.n > 9 ? "four" : ""}">${stickers}</div></section>`;
  }

  function draw(turn) {
    root.innerHTML = `${DEFS}<div class="book ${turn ? "turn" : ""}">${open < 0 ? cover() : spread(open)}<div class="spine"></div></div>`;
    fresh = null;
  }

  function remember() {
    const next = new URLSearchParams(location.search);
    next.set("done", done);
    if (open < 0) next.delete("page");
    else next.set("page", PROJECTS[open].id);
    next.delete("slap");
    history.replaceState(null, "", `?${next}`);
  }

  function turnTo(i) {
    open = i;
    remember();
    draw(true);
  }

  root.addEventListener("click", (e) => {
    const target = e.target.closest("button");
    if (!target) return;
    if (target.dataset.open) turnTo(Number(target.dataset.open));
    else if ("back" in target.dataset) turnTo(-1);
    else if (target.dataset.watch) go({ screen: "watch", program: target.dataset.watch });
    else if ("stick" in target.dataset) {
      fresh = [open, levels()[open].done];
      done = Math.min(total, done + 1);
      remember();
      const finished = levels()[open].done === levels()[open].total;
      draw(false);
      if (finished) confetti(root);
    }
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && open >= 0) return turnTo(-1);
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    done = Math.max(0, Math.min(total, done + d));
    remember();
    draw(false);
  });
  draw(false);
}
