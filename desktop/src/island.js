// Island: the computer you are building, as a little world.
import { createWorld, ISLANDS, HORIZON } from "./world.js";
import { createReplay } from "./replay.js";
import { PROJECTS } from "./projects.js";
import { TRACES, locals, changes } from "./trace.js";
import { listing } from "./code.js";
import { player } from "./player.js";

const LESSONS = ["echo", "tests for say", "cat", "wc", "hexdump", "head", "cp", "grep", "all seven together"];
const $ = (s) => document.querySelector(s);

export function islandHome({ done: start, total, go, params, width, height }) {
  const world = createWorld($("#map"), width, height);
  let done = start;
  let selected;

  const current = () => {
    const i = world.levels().findIndex((l) => l.done < l.total);
    return i < 0 ? PROJECTS.length - 1 : i;
  };

  function card(i) {
    selected = i;
    const spec = PROJECTS[i];
    const l = world.levels()[i];
    const here = current();
    const finished = l.done === l.total;
    const locked = i > here;
    $("#card-state").textContent = finished ? "Running" : locked ? "Not built yet" : "Building now";
    $("#card").dataset.state = finished ? "done" : locked ? "locked" : "now";
    $("#card-title").textContent = spec.id === "unix" && !finished ? `Build ${LESSONS[l.done]}` : spec.name;
    $("#card-body").textContent = finished
      ? "Traffic is flowing. Open it to review or improve your code."
      : locked
        ? `Finish ${PROJECTS[here].name.toLowerCase()} first, or peek ahead.`
        : l.done
          ? `${l.total - l.done} more ${l.total - l.done === 1 ? "step" : "steps"} and this island comes fully alive.`
          : spec.id === "unix" ? "Your first part. It prints the words you give it." : "The road is open. Start the first part.";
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
    if (PROJECTS[selected].id === "unix") go({ screen: "watch" });
    else update(done + 1);
  });
  addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") update(done + 1);
    if (e.key === "ArrowLeft") update(done - 1);
  });

  if (params.has("still")) return world.render(2);
  let t0;
  requestAnimationFrame(function loop(now) {
    t0 ??= now;
    world.render((now - t0) / 1000);
    requestAnimationFrame(loop);
  });
}

// Watch it run: argv rides a belt through the loop, moved by the recording.
export function islandWatch({ root, params }) {
  const trace = TRACES.say;
  const args = trace.steps[0].stack[0].variables.find((v) => v.name === "argv").value.items;
  const real = args.slice(1).join(" ");
  root.innerHTML = `<div class="iw-side"><h2>Watch your program run</h2>
      <p>Each box is one argument. The arch is your loop.</p><div id="iw-code"></div><div class="iw-say" id="iw-say"></div></div>
    <div id="stage"><canvas id="belt"></canvas><div id="belt-tags"></div>
      <div class="output"><div><small>Your output</small><p id="iw-out"></p></div><div><small>Real echo</small><p id="iw-real"></p></div></div></div>`;
  const stage = root.querySelector("#stage");
  const replay = createReplay(root.querySelector("#belt"), stage.clientWidth, stage.clientHeight, args);
  const spaced = (s) => [...s.replace(/\n$/, "")].map((c) => (c === " " ? "<u> </u>" : c)).join("");

  // Which argument was the loop on at each step, and did anything come out for it?
  const at = trace.steps.map((s) => locals(s).i?.n ?? null);
  const printedFor = new Set(trace.steps.map((s, k) => (k && s.output !== trace.steps[k - 1].output ? at[k - 1] : null)));
  const passed = [];
  let furthest = 0;
  for (const i of at) passed.push((furthest = Math.max(furthest, i ?? furthest)));
  const skipLine = trace.source.findIndex((l) => /continue;/.test(l)) + 1;

  let state = { i: 1, binned: [], rejecting: false };
  const draw = (k) => {
    const step = trace.steps[k];
    const i = at[k] ?? (passed[k] ? args.length : 1);
    const rejecting = step.line === skipLine && args[i] === "" && /continue/.test(trace.source[step.line - 1]);
    // An argument goes in the bin once the loop has passed it without printing anything.
    const binned = args.map((_, a) => a > 0 && a < i && !printedFor.has(a));
    if (rejecting) binned[i] = true;
    state = { i, binned, rejecting };
    root.querySelector("#iw-code").innerHTML = listing(trace, step.line);
    root.querySelector("#iw-out").innerHTML = spaced(step.output) || "<em>nothing yet</em>";
    root.querySelector("#iw-real").innerHTML = spaced(real);
    const bad = binned.indexOf(true);
    root.querySelector("#iw-say").classList.toggle("bad", bad >= 0);
    root.querySelector("#iw-say").innerHTML =
      bad >= 0
        ? `<b>Line ${skipLine} threw a box away.</b><span>An empty argument is still an argument. <code>echo</code> keeps it, so you should see two spaces.</span>`
        : `<b>${changes(trace, k).story}</b>`;
    if (params.has("still")) paint(0, 1);
  };

  function paint(time, ease) {
    replay.render(state, time, ease);
    root.querySelector("#belt-tags").innerHTML = args
      .map((a, n) => {
        const p = replay.anchor(n);
        const label = `argv[${n}]${n ? "" : " · not printed"}`;
        return `<span class="arg ${state.binned[n] ? "bad" : n === state.i ? "cur" : ""}" style="left:${p.x}px;top:${p.y}px"><small>${label}</small>${a ? `"${a}"` : "&quot;&quot;  empty"}</span>`;
      })
      .join("");
  }

  player(stage, trace.steps.length, draw, Number(params.get("step") ?? 0));
  if (params.has("still")) return paint(0, 1);
  requestAnimationFrame(function loop(now) {
    paint(now / 1000, 0.12);
    requestAnimationFrame(loop);
  });
}
