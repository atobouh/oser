import { createWorld, ISLANDS, HORIZON } from "./world.js";
import { PROJECTS } from "./projects.js";
import { createRack } from "./rack.js";
import { createSky } from "./sky.js";
import { createReplay, ARGS } from "./replay.js";

const $ = (s) => document.querySelector(s);
const params = new URLSearchParams(location.search);
const W = innerWidth;
const H = innerHeight;
let view = params.get("view") || "map";
let done = Number(params.get("done") ?? 33);
const still = params.has("still");

document.body.dataset.view = view;

const total = PROJECTS.reduce((n, p) => n + p.n, 0);
let world, replay, selected;

const LESSONS = ["echo", "tests for say", "cat", "wc", "hexdump", "head", "cp", "grep", "all seven together"];

function current() {
  const i = world.levels().findIndex((l) => l.done < l.total);
  return i < 0 ? PROJECTS.length - 1 : i;
}

function card(i) {
  selected = i;
  const spec = PROJECTS[i];
  const l = world.levels()[i];
  const here = current();
  const finished = l.done === l.total;
  const locked = i > here;
  $("#card-state").textContent = finished ? "Running" : locked ? "Not built yet" : "Building now";
  $("#card").dataset.state = finished ? "done" : locked ? "locked" : "now";
  const title = $("#card-title");
  title.textContent = spec.id === "unix" && !finished ? `Build ${LESSONS[l.done]}` : spec.name;
  $("#card-body").textContent = finished
    ? "Traffic is flowing. Open it to review or improve your code."
    : locked
      ? `Finish ${PROJECTS[here].name.toLowerCase()} first, or peek ahead.`
      : l.done
        ? `${l.total - l.done} more ${l.total - l.done === 1 ? "step" : "steps"} and this island comes fully alive.`
        : spec.id === "unix"
          ? "Your first part. It prints the words you give it."
          : "The road is open. Start the first part.";
  $("#card-pips").innerHTML = Array.from({ length: l.total }, (_, k) => `<i class="${k < l.done ? "on" : ""}"></i>`).join("");
  $("#card-go").textContent = "Start building";
  $("#card-go").hidden = i !== here || finished;
}

function labels() {
  const levels = world.levels();
  const here = current();
  $("#labels").innerHTML =
    ISLANDS.map((s, i) => {
      const p = world.project(s.u, s.v, s.top + 1.6);
      const l = levels[i];
      const cls = l.done === l.total ? "done" : i === here ? "now" : "todo";
      const sub = cls === "done" ? "running" : `${l.done} of ${l.total}`;
      return `<button class="tag ${cls}" data-i="${i}" style="left:${p.x}px;top:${p.y}px"><b>${s.name}</b><span>${sub}</span></button>`;
    }).join("") +
    HORIZON.map((h) => {
      const p = world.project(h.u, h.v + 3.6, 0.6);
      return `<span class="far" style="left:${p.x}px;top:${p.y}px">${h.name} <i>later</i></span>`;
    }).join("");
  $("#count").textContent = done;
  $("#total").textContent = total;
  $("#meter").style.width = `${(done / total) * 100}%`;
}

function update(n) {
  done = Math.max(0, Math.min(total, n));
  world.setDone(done);
  labels();
  card(current());
}

function startMap() {
  world = createWorld($("#map"), W, H);
  update(done);
  $("#labels").addEventListener("click", (e) => {
    const b = e.target.closest("[data-i]");
    if (b) card(Number(b.dataset.i));
  });
  $("#map").addEventListener("click", (e) => {
    const i = world.pick(e.clientX, e.clientY);
    if (i !== null) card(i);
  });
  $("#card-go").addEventListener("click", () => {
    if (PROJECTS[selected].id === "unix") location.search = `?view=replay&done=${done}`;
    else update(done + 1);
  });
  addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") update(done + 1);
    if (e.key === "ArrowLeft") update(done - 1);
  });
}

function startReplay() {
  const stage = $("#stage");
  replay = createReplay($("#belt"), stage.clientWidth, stage.clientHeight);
  replay.render(0);
  $("#belt-tags").innerHTML = ARGS.map((a, i) => {
    const p = replay.anchor(i);
    return `<span class="arg ${i === 2 ? "bad" : ""}" style="left:${p.x}px;top:${p.y}px"><small>argv[${i}]${i ? "" : " · not printed"}</small>${a ? `"${a}"` : "&quot;&quot;  empty"}</span>`;
  }).join("");
  $("#back").addEventListener("click", () => (location.search = `?done=${done}`));
}

// 1, 2 and 3 switch between the three styles.
addEventListener("keydown", (e) => {
  const next = { 1: "map", 2: "rack", 3: "sky" }[e.key];
  if (next) location.search = `?view=${next}&done=${done}`;
});

// In the rack and the sky, the main button and the arrow keys move progress on.
function startBoard(draw, root, button) {
  const show = (n) => {
    done = Math.max(0, Math.min(total - 1, n));
    draw(done);
  };
  show(done);
  root.addEventListener("click", (e) => {
    if (e.target.closest(button)) show(done + 1);
  });
  addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") show(done + 1);
    if (e.key === "ArrowLeft") show(done - 1);
  });
}

const VIEWS = {
  map: startMap,
  replay: startReplay,
  rack: () => startBoard((n) => createRack($("#rack-view"), n), $("#rack-view"), ".cap-btn"),
  sky: () => startBoard((n) => createSky($("#sky-view"), n, W, H), $("#sky-view"), "aside button"),
};
VIEWS[view]();
const animated = () => world || replay;

let t0;
function loop(now) {
  t0 ??= now;
  animated().render((now - t0) / 1000);
  requestAnimationFrame(loop);
}
if (animated()) {
  if (still) animated().render(Number(params.get("t") || 2));
  else requestAnimationFrame(loop);
}

// Used to record a clip frame by frame.
window.frame = (t) => animated()?.render(t);
window.setDone = update;
window.ready = document.fonts.ready;
