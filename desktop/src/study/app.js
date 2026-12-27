import LESSONS from "./lessons.json";
import { EXERCISES } from "../sticker-art.js";
import { play } from "./memory.js";
import { PROGRAMS } from "./lab.js";
import { suite, verdict } from "../../../src/ide/workshop/cases.js";
import { parseArgs } from "../../../src/ide/editor/arguments.ts";
import { createEditor } from "./editor.js";
import { today, addDays, addCards, due, grade } from "./review.js";
import { api } from "./bridge.js";
import { mac, KEY, icon } from "./ui.js";

const ALL = LESSONS.flatMap((p) => p.exercises.map((e, k) => ({ ...e, project: p, k, short: EXERCISES[p.id][k].name })));
const byId = Object.fromEntries(ALL.map((e) => [e.id, e]));
const SESSION = 12;

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Spaces and line endings matter in these exercises, so draw them.
const visible = (s) => (s === null ? "<em>no file</em>" : s === "" ? "<em>nothing</em>" : esc(s).replace(/ /g, "<i>·</i>").replace(/\t/g, "<i>→</i>\t").replace(/\0/g, "<i>\\0</i>").replace(/\r/g, "<i>␍</i>").replace(/\n/g, "<i>↵</i>\n"));
const strip = (html) => new DOMParser().parseFromString(html, "text/html").body.textContent;

let data;
let route = { view: "today" };
let editor = null;
let player = null; // the recording on screen, if any
let flush = () => Promise.resolve();
let visit = 0; // lets slow results notice that the screen has moved on

const save = () => api.saveProgress(data);
const nextExercise = () => ALL.find((e) => !data.passed[e.id]) ?? ALL[0];
const cardIds = (ex, concept) => ex.concepts.flatMap((c, i) => (concept === undefined || concept === i ? c.questions.map((_, q) => `${ex.id}/${i}/${q}`) : []));
const cardOf = (id) => {
  const [ex, c, q] = id.split("/");
  const concept = byId[ex]?.concepts[c];
  return concept?.questions[q] && { exercise: byId[ex], concept, ...concept.questions[q] };
};
const dueNow = () => due(data.cards).filter(cardOf);

function studied() {
  if (data.days.includes(today())) return;
  data.days.push(today());
  save();
}

// ---------- frame ----------
function rail() {
  const here = route.view === "exercise" ? byId[route.id] : nextExercise();
  const count = dueNow().length;
  $("#rail").innerHTML = `<div class="brand" data-tauri-drag-region>OSER<small>Foundation</small></div>
    <nav><button data-go="today" class="${route.view === "today" ? "on" : ""}">${icon("today")}Today</button>
      <button data-go="review" class="${route.view === "review" ? "on" : ""}">${icon("review")}Review${count ? `<span>${count}</span>` : ""}</button>
      <button data-go="lab" class="${route.view === "lab" ? "on" : ""}">${icon("lab")}Lab</button>
      <button data-search>${icon("search")}Search<kbd>${KEY.find}</kbd></button></nav>
    <div class="tree">${LESSONS.map((p) => {
      const done = p.exercises.filter((e) => data.passed[e.id]).length;
      return `<details ${p.id === here.project.id ? "open" : ""}><summary><span>${p.name}</span><small>${done}/${p.exercises.length}</small></summary>
        ${p.exercises.map((e, k) => `<button data-open="${e.id}" class="${route.id === e.id ? "on" : ""} ${data.passed[e.id] ? "passed" : ""}" aria-label="${esc(e.title)}"><i>${data.passed[e.id] ? icon("check") : ""}</i>${EXERCISES[p.id][k].name}</button>`).join("")}</details>`;
    }).join("")}</div>
    <div class="themes" role="radiogroup" aria-label="Appearance">${[["light", "Light"], ["dark", "Dark"], ["system", "Auto"]].map(([id, name]) => `<button role="radio" aria-checked="${(data.theme ?? "system") === id}" data-theme="${id}">${icon(id)}${name}</button>`).join("")}</div>`;
}

async function go(next) {
  await flush();
  flush = () => Promise.resolve();
  editor?.destroy();
  editor = null;
  player?.close();
  player = null;
  route = next;
  visit++;
  rail();
  ({ today: todayView, review: reviewView, exercise: exerciseView, lab: labView })[route.view]();
}

// ---------- today ----------
function todayView() {
  const ex = nextExercise();
  const count = dueNow().length;
  const passed = Object.keys(data.passed).length;
  const started = data.last || passed;
  const resume = data.last && !data.passed[data.last] ? byId[data.last] : ex;
  const week = Array.from({ length: 7 }, (_, i) => addDays(today(), i - 6));
  const intro = new DOMParser().parseFromString(resume.intro, "text/html").querySelector("p")?.textContent ?? "";
  $("#main").innerHTML = `<div class="page today">
    <p class="eyebrow">${new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p>
    <h1>${started ? "Pick up where you left off." : "Start with one small program."}</h1>
    <section class="resume"><p class="eyebrow">${resume.project.name} · ${resume.k + 1} of ${resume.project.exercises.length}</p>
      <h2>${esc(resume.title)}</h2><p>${esc(intro)}</p>
      <button class="primary" data-open="${resume.id}">${started ? "Continue" : "Begin"}</button></section>
    <section class="row"><div><h3>Review</h3><p>${count ? `${count} question${count === 1 ? "" : "s"} waiting. About ${Math.max(1, Math.round(Math.min(count, SESSION) * 0.5))} min.` : Object.keys(data.cards).length ? "Nothing due today." : "Questions from what you study will come back here."}</p></div>
      ${count ? `<button class="quiet" data-go="review">Start review</button>` : ""}</section>
    <section class="row"><div><h3>This week</h3><p>${passed} of ${ALL.length} exercises complete</p></div>
      <ol class="week">${week.map((d) => `<li class="${data.days.includes(d) ? "on" : ""}" aria-label="${d}">${"SMTWTFS"[new Date(d + "T12:00").getDay()]}</li>`).join("")}</ol></section>
    <p class="credit">Lessons from the OSER curriculum by Gabriel Sampson and contributors, CC BY 4.0.</p>
  </div>`;
}

// ---------- review ----------
function reviewView() {
  const queue = dueNow().slice(0, SESSION);
  const total = queue.length;
  const again = new Set();
  let answered = 0, right = 0, shown = false;
  const main = $("#main");

  function ask() {
    shown = false;
    if (!queue.length) {
      main.innerHTML = `<div class="page card-page"><h1>${total ? "Done for today." : "Nothing to review."}</h1>
        <p class="lead">${total ? `You knew ${right} of ${total} on the first try.` : "Finish an exercise, or add a concept's questions from its lesson."}</p>
        <button class="primary" data-open="${nextExercise().id}">Back to the work</button></div>`;
      return;
    }
    const card = cardOf(queue[0]);
    main.innerHTML = `<div class="page card-page">
      <div class="progress"><i style="width:${(answered / (answered + queue.length)) * 100}%"></i></div>
      <p class="eyebrow">${card.concept.name} · <button class="link" data-open="${card.exercise.id}">${card.exercise.project.name}, ${card.exercise.short}</button></p>
      <h2 class="question">${card.q}</h2>
      <textarea id="mine" rows="3" spellcheck="false" placeholder="Answer in your own words first (optional)"></textarea>
      <div id="answer" hidden><p class="answer">${card.a}</p>${card.concept.misconception ? `<p class="trap">Common trap: “${card.concept.misconception}”</p>` : ""}</div>
      <div class="actions"><button class="primary" data-show>Show answer <kbd>${KEY.run}</kbd></button>
        <button class="quiet" data-grade="0" hidden>Missed it <kbd>1</kbd></button><button class="primary" data-grade="1" hidden>Got it <kbd>2</kbd></button></div></div>`;
    $("#mine").focus();
  }
  function reveal() {
    if (shown || !queue.length) return;
    shown = true;
    $("#answer").hidden = false;
    $("[data-show]").hidden = true;
    main.querySelectorAll("[data-grade]").forEach((b) => (b.hidden = false));
    $("#mine").blur();
  }
  function mark(got) {
    if (!shown) return;
    const id = queue.shift();
    // Only the first answer of the day moves the card; a repeat is just practice.
    if (!again.has(id)) {
      data.cards[id] = grade(data.cards[id], got);
      if (got) right++;
      answered++;
      if (!got) {
        again.add(id);
        queue.push(id);
      }
    }
    studied();
    save();
    rail();
    ask();
  }
  view.key = (e) => {
    if (!queue.length) return;
    if (!shown && (e.metaKey || e.ctrlKey) && e.key === "Enter") reveal();
    else if (!shown && e.key === " " && e.target.id !== "mine") {
      e.preventDefault();
      reveal();
    } else if (shown && (e.key === "1" || e.key === "2")) mark(e.key === "2");
  };
  view.click = (t) => {
    if (t.closest("[data-show]")) reveal();
    else if (t.closest("[data-grade]")) mark(t.closest("[data-grade]").dataset.grade === "1");
  };
  ask();
}

// ---------- exercise ----------
function lessonHtml(ex) {
  return `<article class="lesson">
    <p class="eyebrow">${ex.project.name} · ${ex.k + 1} of ${ex.project.exercises.length}</p>
    <h1>${esc(ex.title)}</h1><p class="platform">${esc(ex.platform)}</p>
    <div class="prose">${ex.intro}</div>
    <h2 class="section">Concepts</h2>
    ${ex.concepts.map((c, i) => {
      const added = cardIds(ex, i).every((id) => data.cards[id]);
      return `<section class="concept"><h3>${c.name}</h3><div class="prose">${c.text}</div>
        ${c.reading.length ? `<details class="reading"><summary>Reading</summary>${c.reading.map((r) => `<p>${r}</p>`).join("")}</details>` : ""}
        ${c.questions.length ? `<details class="check"><summary>Check yourself</summary>
          ${c.questions.map((q) => `<details class="qa"><summary>${q.q}</summary><p>${q.a}</p></details>`).join("")}
          ${c.misconception ? `<p class="trap">Common trap: “${c.misconception}”</p>` : ""}
          <button class="link" data-add="${i}" ${added ? "disabled" : ""}>${added ? "In your review" : "Add to my review"}</button></details>` : ""}</section>`;
    }).join("")}
    ${ex.scope ? `<aside class="scope"><b>Scope</b> ${ex.scope}</aside>` : ""}
  </article>`;
}

async function exerciseView() {
  const ex = byId[route.id];
  const mine = visit;
  const file = ex.language === "cpp" ? "main.cpp" : "main.c";
  const starter = ex.language === "cpp" ? "#include <iostream>\n\nint main() {\n    return 0;\n}\n" : "#include <stdio.h>\n\nint main(void) {\n    return 0;\n}\n";
  const stored = await api.readCode(ex.id, ex.language);
  if (mine !== visit) return;
  data.last = ex.id;
  save();

  const main = $("#main");
  main.innerHTML = `<div class="bench">
    <div class="read">${lessonHtml(ex)}</div>
    <div class="divider" role="separator" aria-label="Resize" tabindex="0"></div>
    <div class="work">
      <header><b>${file}</b><span id="saved"></span><button class="link" data-reveal>Show file</button><i></i>
        <button class="quiet" data-run>${icon("run")}Run<kbd>${KEY.run}</kbd></button><button class="primary" data-check>${icon("check")}Check<kbd>${KEY.check}</kbd></button></header>
      <div id="editor"></div>
      <div class="console">
        <nav><button data-tab="try" class="on">Try it</button><button data-tab="tests">Tests</button><button data-tab="steps">Step through</button></nav>
        <div id="try" class="tab">
          <div class="inputs"><label>Arguments<input id="args" spellcheck="false" placeholder='hello "wide world"'></label>
            <label>Input<textarea id="stdin" rows="2" spellcheck="false" placeholder="what the program reads"></textarea></label>
            <label>Before you run: what will it print?<textarea id="guess" rows="2" spellcheck="false" placeholder="your guess (optional)"></textarea></label></div>
          <div id="result"></div></div>
        <div id="tests" class="tab" hidden></div>
        <div id="steps" class="tab" hidden><p class="muted">Run your program first, then step through it line by line.</p></div>
      </div></div></div>`;

  let timer, pending = null;
  const write = () => {
    clearTimeout(timer);
    if (pending === null) return Promise.resolve();
    const text = pending;
    pending = null;
    return api.saveCode(ex.id, ex.language, text).then(() => $("#saved") && mine === visit && ($("#saved").textContent = "Saved"), () => $("#saved") && ($("#saved").textContent = "Couldn't save"));
  };
  flush = write;
  editor = createEditor($("#editor"), {
    doc: stored ?? starter,
    onChange(text) {
      pending = text;
      $("#saved").textContent = "";
      clearTimeout(timer);
      timer = setTimeout(write, 400);
      if (results) {
        results = null;
        drawTests();
      }
      // A recording of older code would point at the wrong lines.
      if (player) {
        player.close();
        player = null;
        editor.mark(0);
        $("#steps").innerHTML = `<p class="muted">You changed the code. Run it again to step through it.</p>`;
      }
    },
    onRun: () => run(),
    onCheck: () => check(),
  });
  if (stored === null) api.saveCode(ex.id, ex.language, starter);

  let lastInput = null, busy = false, results = null;
  const cases = () => [...(ex.suite ? suite(`/unix/${ex.suite}/`) : []), ...(data.cases[ex.id] ?? [])];

  function tab(name) {
    main.querySelectorAll("[data-tab]").forEach((b) => b.classList.toggle("on", b.dataset.tab === name));
    main.querySelectorAll(".tab").forEach((t) => (t.hidden = t.id !== name));
    editor.mark(name === "steps" && player ? player.line() : 0);
  }

  const prepare = (test) => ({ ...test, args: parseArgs(test.args) });
  const problem = (r) => (r.stopped === "timeout" ? "Stopped after 5 seconds. Is there a loop that never ends?" : r.stopped === "output" ? "Stopped: it printed more than 64 KB." : r.signal ? `Crashed (${r.signal}).` : "");

  async function execute(list, target) {
    if (busy) return null;
    busy = true;
    main.querySelectorAll("[data-run], [data-check]").forEach((b) => (b.disabled = true));
    $(target).innerHTML = `<p class="muted">Compiling…</p>`;
    try {
      await write();
      const out = await api.run(editor.text(), ex.language, list.map(prepare));
      if (mine !== visit) return null;
      if (!out.compiled.ok) {
        $(target).innerHTML = `<h4 class="bad">It didn't compile.</h4><pre class="messages">${esc(out.compiled.messages)}</pre>`;
        return null;
      }
      return out;
    } catch (error) {
      if (mine === visit) $(target).innerHTML = `<h4 class="bad">${esc(error.message.replace(/^.*?Error: /, ""))}</h4>`;
      return null;
    } finally {
      busy = false;
      if (mine === visit) main.querySelectorAll("[data-run], [data-check]").forEach((b) => (b.disabled = false));
    }
  }

  async function run() {
    tab("try");
    const input = { args: $("#args").value, stdin: $("#stdin").value };
    const guess = $("#guess").value;
    const out = await execute([input], "#result");
    if (!out) return;
    studied();
    lastInput = input;
    const r = out.results[0];
    // Typing a final newline into a box is easy to forget, so it isn't held against a guess.
    const called = guess && guess.replace(/\n$/, "") === r.stdout.replace(/\n$/, "");
    $("#result").innerHTML = `${problem(r) ? `<h4 class="bad">${problem(r)}</h4>` : ""}
      ${guess ? `<h4 class="${called ? "good" : "bad"}">${called ? "You called it." : "Not what you guessed. Why?"}</h4>` : ""}
      <div class="compare">${guess && !called ? `<figure><figcaption>Your guess</figcaption><pre>${visible(guess)}</pre></figure>` : ""}
        <figure><figcaption>It printed</figcaption><pre>${visible(r.stdout)}</pre></figure></div>
      ${r.stderr ? `<figure><figcaption>Error output</figcaption><pre>${esc(r.stderr)}</pre></figure>` : ""}
      ${out.compiled.messages ? `<details><summary>Compiler warnings</summary><pre class="messages">${esc(out.compiled.messages)}</pre></details>` : ""}
      <p class="muted">Exit status ${r.code ?? "none"} · <button class="link" data-steps>Step through this run</button></p>`;
  }

  function drawTests(message = "") {
    const list = cases();
    const passedCount = results?.filter((r) => r.pass).length;
    $("#tests").innerHTML = `${message}
      ${list.length ? `<h4>${results ? `${passedCount} of ${list.length} passing` : `${list.length} test${list.length === 1 ? "" : "s"}`}</h4>` : `<p>This exercise has no built-in tests. Write your own: choose an input and say what should come out.</p>`}
      <ul class="cases">${list.map((c, i) => {
        const r = results?.[i];
        const own = i >= list.length - (data.cases[ex.id]?.length ?? 0);
        return `<li class="${r ? (r.pass ? "pass" : "fail") : ""}"><details ${r && !r.pass && results.findIndex((x) => !x.pass) === i ? "open" : ""}><summary><i></i>${esc(c.name)}</summary>
          <p class="muted"><code>./program ${esc(c.args)}</code>${c.stdin ? ` reading <code>${visible(c.stdin)}</code>` : ""}</p>
          <div class="compare"><figure><figcaption>Expected</figcaption><pre>${visible(c.stdout)}</pre></figure>${r ? `<figure><figcaption>Yours</figcaption><pre>${visible(r.actual.stdout)}</pre></figure>` : ""}</div>
          ${c.checkFile ? `<div class="compare"><figure><figcaption>${esc(c.checkFile)} should hold</figcaption><pre>${visible(c.file)}</pre></figure>${r ? `<figure><figcaption>Yours holds</figcaption><pre>${visible(r.actual.file)}</pre></figure>` : ""}</div>` : ""}
          ${r && !r.pass ? `<p class="bad">${problem(r.actual) || (r.actual.code !== c.code ? `Exit status ${r.actual.code}, expected ${c.code}.` : r.actual.stderr !== c.stderr ? `It wrote to error output: ${esc(r.actual.stderr)}` : "The output differs.")} <button class="link" data-investigate="${i}">Step through this one</button></p>` : ""}
          ${own ? `<button class="link" data-remove="${i - (list.length - data.cases[ex.id].length)}">Remove</button>` : ""}</details></li>`;
      }).join("")}</ul>
      <details class="add"><summary>Add a test</summary><form novalidate>
        <label>Name<input name="name" placeholder="Empty input"></label><label>Arguments<input name="args" spellcheck="false"></label>
        <label>Input<textarea name="stdin" rows="2" spellcheck="false"></textarea></label><label>Expected output<textarea name="stdout" rows="2" spellcheck="false"></textarea></label>
        <button class="quiet">Add</button><p class="bad error" role="alert"></p></form></details>
      ${data.passed[ex.id] ? "" : `<p class="muted"><button class="link" data-complete>Mark complete without tests</button></p>`}`;
  }

  function complete(how) {
    const first = !data.passed[ex.id];
    data.passed[ex.id] ??= today();
    const added = addCards(data.cards, cardIds(ex));
    studied();
    save();
    rail();
    const next = ALL[ALL.indexOf(byId[ex.id]) + 1];
    return `<div class="done"><h3>${how}</h3><p>${first && added ? `${added} review questions added. ` : ""}${next ? `Next: ${esc(next.title)}` : "That was the last one."}</p>
      ${next ? `<button class="primary" data-open="${next.id}">Next exercise</button>` : ""}</div>`;
  }

  async function check() {
    tab("tests");
    const list = cases();
    if (!list.length) {
      drawTests();
      $(".add").open = true;
      return;
    }
    results = null;
    const out = await execute(list, "#tests");
    if (!out) return;
    studied();
    results = out.results.map((actual, i) => ({ actual, pass: !actual.stopped && !actual.signal && verdict(list[i], { ...actual, file: actual.file }) }));
    drawTests(results.every((r) => r.pass) ? complete("All tests pass.") : "");
  }

  async function record(input) {
    tab("steps");
    const panel = $("#steps");
    panel.innerHTML = `<p class="muted">Recording your program, one line at a time…</p>`;
    player?.close();
    player = null;
    let out;
    try {
      await write();
      const code = editor.text();
      out = await api.trace(code, ex.language, { args: parseArgs(input.args), stdin: input.stdin });
      if (mine !== visit || code !== editor.text()) return;
    } catch (error) {
      out = { error: error.message };
    }
    if (!out.trace?.steps.length) {
      panel.innerHTML = `<h4 class="bad">${esc(out.error ?? "Nothing to step through.")}</h4>`;
      return;
    }
    player = play(panel, out.trace, (s) => !panel.hidden && editor.mark(s.line));
  }

  view.click = (t) => {
    const button = t.closest("button");
    if (!button) return;
    const d = button.dataset;
    if (d.tab) {
      tab(d.tab);
      if (d.tab === "tests" && !busy) drawTests();
    } else if ("run" in d) run();
    else if ("check" in d) check();
    else if ("reveal" in d) write().then(() => api.showCode(ex.id, ex.language));
    else if ("steps" in d) record(lastInput);
    else if (d.investigate !== undefined) record(cases()[Number(d.investigate)]);
    else if (d.step) player?.move(Number(d.step));
    else if ("complete" in d) {
      drawTests(complete("Marked complete."));
    } else if (d.remove !== undefined) {
      data.cases[ex.id].splice(Number(d.remove), 1);
      results = null;
      save();
      drawTests();
    } else if (d.add !== undefined) {
      addCards(data.cards, cardIds(ex, Number(d.add)));
      save();
      button.textContent = "In your review";
      button.disabled = true;
      rail();
    }
  };
  view.key = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && !e.defaultPrevented) return e.shiftKey ? check() : run();
    const typing = e.target.closest("input, textarea, .cm-editor");
    if (!typing && player && !$("#steps").hidden && (e.key === "ArrowRight" || e.key === "ArrowLeft")) player.move(e.key === "ArrowRight" ? 1 : -1);
  };
  main.onsubmit = (e) => {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.target));
    const say = (text) => ($(".error", e.target).textContent = text);
    if (!form.name.trim()) return say("Give the test a name.");
    try {
      parseArgs(form.args);
    } catch (error) {
      return say(error.message);
    }
    // A text box drops the final newline that printed lines end with.
    const line = (s) => (s && !s.endsWith("\n") ? s + "\n" : s);
    (data.cases[ex.id] ??= []).push({ name: form.name, args: form.args, stdin: line(form.stdin), stdout: line(form.stdout), stderr: "", code: 0 });
    results = null;
    save();
    drawTests();
  };

  resizable();
  drawTests();
}

// Drag to share the width between the two halves of a bench.
function resizable() {
  const divider = $(".divider");
  const width = (px) => {
    const bench = $(".bench").getBoundingClientRect();
    $(".read").style.flexBasis = `${Math.max(300, Math.min(bench.width - 420, px - bench.left))}px`;
  };
  divider.onpointerdown = (e) => {
    divider.setPointerCapture(e.pointerId);
    divider.onpointermove = (m) => width(m.clientX);
  };
  divider.onpointerup = () => (divider.onpointermove = null);
  divider.onkeydown = (e) => {
    const d = e.key === "ArrowLeft" ? -40 : e.key === "ArrowRight" ? 40 : 0;
    if (d) width($(".read").getBoundingClientRect().right + d);
  };
}

// ---------- lab ----------
async function labView() {
  const program = PROGRAMS.find((p) => p.id === data.lab) ?? PROGRAMS[1];
  const mine = visit;
  const stored = await api.readCode(program.id, "c");
  if (mine !== visit) return;
  const main = $("#main");
  main.innerHTML = `<div class="bench lab">
    <div class="read code">
      <header><div class="chips" role="radiogroup" aria-label="Program">${PROGRAMS.map((p) => `<button role="radio" aria-checked="${p === program}" data-program="${p.id}">${p.name}</button>`).join("")}</div></header>
      <div id="editor"></div>
      <div class="inputs"><label>Arguments<input id="args" spellcheck="false" placeholder="none"></label>
        <label>Input<textarea id="stdin" rows="1" spellcheck="false" placeholder="what it reads"></textarea></label></div>
    </div>
    <div class="divider" role="separator" aria-label="Resize" tabindex="0"></div>
    <div class="work">
      <header><b>Memory</b><span id="saved"></span><button class="link" data-reveal>Show file</button><i></i>
        <button class="primary" data-watch>${icon("run")}Watch it run<kbd>${KEY.run}</kbd></button></header>
      <div class="stage tab"></div></div></div>`;
  const stage = $(".stage");
  const invite = `<div class="invite"><h2>See what each line does to memory.</h2><p>Press <b>Watch it run</b>, then step through with the arrow keys. Change the program and watch again.</p></div>`;
  stage.innerHTML = invite;

  let timer, pending = null, busy = false;
  const write = () => {
    clearTimeout(timer);
    if (pending === null) return Promise.resolve();
    const text = pending;
    pending = null;
    return api.saveCode(program.id, "c", text).then(() => mine === visit && ($("#saved").textContent = "Saved"), () => mine === visit && ($("#saved").textContent = "Couldn't save"));
  };
  flush = write;

  async function watch() {
    if (busy) return;
    busy = true;
    const button = $("[data-watch]");
    button.disabled = true;
    player?.close();
    player = null;
    editor.mark(0);
    stage.innerHTML = `<p class="muted">Recording your program, one line at a time…</p>`;
    try {
      await write();
      const code = editor.text();
      const input = { args: parseArgs($("#args").value), stdin: $("#stdin").value };
      // Compile first, so mistakes show the compiler's own words.
      const built = await api.run(code, "c", [input]);
      if (mine !== visit) return;
      if (!built.compiled.ok) {
        stage.innerHTML = `<h4 class="bad">It didn't compile.</h4><pre class="messages">${esc(built.compiled.messages)}</pre>`;
        return;
      }
      const out = await api.trace(code, "c", input);
      if (mine !== visit || code !== editor.text()) return;
      if (!out.trace?.steps.length) stage.innerHTML = `<h4 class="bad">${esc(out.error ?? "Nothing to step through.")}</h4>`;
      else {
        player = play(stage, out.trace, (s) => editor.mark(s.line));
        studied();
      }
    } catch (error) {
      if (mine === visit) stage.innerHTML = `<h4 class="bad">${esc(error.message ?? error)}</h4>`;
    } finally {
      busy = false;
      if (mine === visit) button.disabled = false;
    }
  }

  editor = createEditor($("#editor"), {
    doc: stored ?? program.code,
    onChange(text) {
      pending = text;
      $("#saved").textContent = "";
      clearTimeout(timer);
      timer = setTimeout(write, 400);
      // A recording of older code would point at the wrong lines.
      if (player) {
        player.close();
        player = null;
        editor.mark(0);
        stage.innerHTML = `<p class="muted">You changed the code. Watch it run again.</p>`;
      }
    },
    onRun: () => watch(),
    onCheck: () => watch(),
  });
  if (stored === null) api.saveCode(program.id, "c", program.code);

  view.click = (t) => {
    const button = t.closest("button");
    if (!button) return;
    const d = button.dataset;
    if (d.program) {
      data.lab = d.program;
      save();
      go({ view: "lab" });
    } else if ("watch" in d) watch();
    else if ("reveal" in d) write().then(() => api.showCode(program.id, "c"));
    else if (d.step) player?.move(Number(d.step));
  };
  view.key = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && !e.defaultPrevented) return watch();
    const typing = e.target.closest("input, textarea, .cm-editor");
    if (!typing && player && (e.key === "ArrowRight" || e.key === "ArrowLeft")) player.move(e.key === "ArrowRight" ? 1 : -1);
  };
  resizable();
}

// ---------- search ----------
function openSearch() {
  const box = $("#palette");
  const input = $("input", box);
  let hits = [], cursor = 0;
  const draw = () => {
    const q = input.value.trim().toLowerCase();
    hits = ALL.filter((e) => `${e.title} ${e.short} ${e.project.name} ${e.concepts.map((c) => strip(c.name)).join(" ")}`.toLowerCase().includes(q)).slice(0, 8);
    cursor = Math.min(cursor, Math.max(0, hits.length - 1));
    $("ul", box).innerHTML = hits.map((e, n) => `<li class="${n === cursor ? "on" : ""}" data-open="${e.id}"><span>${esc(e.title)}</span><small>${e.project.name}</small></li>`).join("") || `<li>Nothing matches.</li>`;
  };
  box.hidden = false;
  input.value = "";
  input.oninput = () => {
    cursor = 0;
    draw();
  };
  input.onkeydown = (e) => {
    e.stopPropagation();
    if (e.key === "Escape") box.hidden = true;
    else if (e.key === "Enter" && hits[cursor]) {
      box.hidden = true;
      go({ view: "exercise", id: hits[cursor].id });
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      cursor = (cursor + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % Math.max(1, hits.length);
      draw();
    }
  };
  draw();
  input.focus();
}

// ---------- events ----------
const view = { click: () => {}, key: () => {} };
addEventListener("click", (e) => {
  const open = e.target.closest("[data-open]");
  const to = e.target.closest("[data-go]");
  if (e.target.closest("#palette")) {
    $("#palette").hidden = true;
    if (open) go({ view: "exercise", id: open.dataset.open });
  } else if (e.target.closest("[data-theme]")) {
    data.theme = e.target.closest("[data-theme]").dataset.theme;
    save();
    applyTheme();
    api.setTheme(data.theme);
    $(".themes").querySelectorAll("button").forEach((b) => b.setAttribute("aria-checked", b.dataset.theme === data.theme));
  } else if (open) go({ view: "exercise", id: open.dataset.open });
  else if (to) go({ view: to.dataset.go });
  else if (e.target.closest("[data-search]")) openSearch();
  else if (e.target.closest("#main")) view.click(e.target);
});
addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    openSearch();
  } else if ($("#palette").hidden) view.key(e);
});
// Leaving the window writes anything still waiting.
addEventListener("blur", () => flush());
addEventListener("pagehide", () => flush());

// Reading links open in the system browser.
document.addEventListener("click", (e) => {
  const link = e.target.closest("a[href]");
  if (!link) return;
  e.preventDefault();
  api.openLink(link.href);
});
// A choice made here wins over the system's light or dark.
const applyTheme = () => (document.documentElement.dataset.appearance = data.theme ?? "system");

document.body.classList.toggle("mac", mac);
api.load().then(async (loaded) => {
  data = loaded;
  applyTheme();
  await go({ view: "today" });
  window.ready = true;
  api.ready();
});
