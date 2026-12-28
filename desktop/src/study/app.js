import LESSONS from "./lessons.json";
import COURSE from "./course.json";
import { EXERCISES } from "../sticker-art.js";
import { play } from "./memory.js";
import { PROGRAMS } from "./lab.js";
import { suite, verdict } from "../../../src/ide/workshop/cases.js";
import { parseArgs } from "../../../src/ide/editor/arguments.ts";
import { createEditor, paint } from "./editor.js";
import { today, addDays, addCards, due, grade } from "./review.js";
import { api } from "./bridge.js";
import { mac, KEY, icon } from "./ui.js";

const ALL = LESSONS.flatMap((p) => p.exercises.map((e, k) => ({ ...e, project: p, k, short: EXERCISES[p.id][k].name })));
// The C course. A lesson keeps its review questions the way the projects do.
const LEARN = { id: "c", name: "Learn C" };
const UNITS = COURSE.map((l, k) => ({ ...l, project: LEARN, k, short: l.title, concepts: [{ name: l.title, questions: l.questions, misconception: "" }] }));
const byId = Object.fromEntries([...ALL, ...UNITS].map((e) => [e.id, e]));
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
const nextUnit = () => UNITS.find((u) => !data.passed[u.id]);
const place = (id) => (id.startsWith("c-") ? { view: "learn", id } : { view: "exercise", id });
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
  const unit = nextUnit();
  const group = route.view === "learn" ? "c" : route.view === "exercise" ? byId[route.id].project.id : unit ? "c" : nextExercise().project.id;
  const count = dueNow().length;
  const branch = (id, name, items, short) => {
    const done = items.filter((e) => data.passed[e.id]).length;
    return `<details ${id === group ? "open" : ""}><summary><span>${name}</span><small>${done}/${items.length}</small></summary>
      ${items.map((e, k) => `<button data-open="${e.id}" class="${route.id === e.id ? "on" : ""} ${data.passed[e.id] ? "passed" : ""}" aria-label="${esc(e.title)}"><i>${data.passed[e.id] ? icon("check") : ""}</i><span>${esc(short(e, k))}</span></button>`).join("")}</details>`;
  };
  $("#rail").innerHTML = `<div class="brand" data-tauri-drag-region>OSER<small>Foundation</small></div>
    <nav><button data-go="today" class="${route.view === "today" ? "on" : ""}">${icon("today")}Today</button>
      <button data-go="review" class="${route.view === "review" ? "on" : ""}">${icon("review")}Review${count ? `<span>${count}</span>` : ""}</button>
      <button data-go="lab" class="${route.view === "lab" ? "on" : ""}">${icon("lab")}Lab</button>
      <button data-search>${icon("search")}Search<kbd>${KEY.find}</kbd></button></nav>
    <div class="tree"><p class="group">Start here</p>${branch("c", "Learn C", UNITS, (u) => u.title)}
      <p class="group">Then build</p>${LESSONS.map((p) => branch(p.id, p.name, p.exercises, (e, k) => EXERCISES[p.id][k].name)).join("")}</div>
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
  ({ today: todayView, review: reviewView, learn: learnView, exercise: exerciseView, lab: labView })[route.view]();
}

// ---------- today ----------
function todayView() {
  const unit = nextUnit();
  const count = dueNow().length;
  const exercises = ALL.filter((e) => data.passed[e.id]).length;
  const lessons = UNITS.filter((u) => data.passed[u.id]).length;
  const started = Boolean(data.last) || Object.keys(data.passed).length > 0;
  const unfinished = data.last && byId[data.last] && !data.passed[data.last] ? byId[data.last] : null;
  const resume = unfinished ?? unit ?? nextExercise();
  const learning = resume.project === LEARN;
  const week = Array.from({ length: 7 }, (_, i) => addDays(today(), i - 6));
  const intro = learning ? strip(resume.summary) : (new DOMParser().parseFromString(resume.intro, "text/html").querySelector("p")?.textContent ?? "");
  // Whichever of the course and the projects isn't on the big card stays one click away.
  const other = learning
    ? { title: "Already know C?", text: "The projects are open whenever you like.", id: nextExercise().id, action: "Go to projects" }
    : unit && { title: "Learn C", text: `Next: lesson ${unit.k + 1}, ${unit.title}.`, id: unit.id, action: "Open lesson" };
  $("#main").innerHTML = `<div class="page today">
    <p class="eyebrow">${new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p>
    <h1>${started ? "Pick up where you left off." : "Learn C, one small program at a time."}</h1>
    <section class="resume"><p class="eyebrow">${resume.project.name} · ${learning ? "lesson " : ""}${resume.k + 1} of ${learning ? UNITS.length : resume.project.exercises.length}</p>
      <h2>${esc(resume.title)}</h2><p>${esc(intro)}</p>
      <button class="primary" data-open="${resume.id}">${started ? "Continue" : "Begin"}</button></section>
    ${other ? `<section class="row"><div><h3>${other.title}</h3><p>${esc(other.text)}</p></div><button class="quiet" data-open="${other.id}">${other.action}</button></section>` : ""}
    <section class="row"><div><h3>Review</h3><p>${count ? `${count} question${count === 1 ? "" : "s"} waiting. About ${Math.max(1, Math.round(Math.min(count, SESSION) * 0.5))} min.` : Object.keys(data.cards).length ? "Nothing due today." : "Questions from what you study will come back here."}</p></div>
      ${count ? `<button class="quiet" data-go="review">Start review</button>` : ""}</section>
    <section class="row"><div><h3>This week</h3><p>${lessons} of ${UNITS.length} lessons · ${exercises} of ${ALL.length} project exercises</p></div>
      <ol class="week">${week.map((d) => `<li class="${data.days.includes(d) ? "on" : ""}" aria-label="${d}">${"SMTWTFS"[new Date(d + "T12:00").getDay()]}</li>`).join("")}</ol></section>
    <p class="credit">Project lessons from the OSER curriculum by Gabriel Sampson and contributors, CC BY 4.0. The C course was written for this app.</p>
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

// The right-hand half: the editor, and the console to run, test and step through.
// `spec` says which file it is, what it starts from and what counts as done.
async function workbench(spec) {
  const panel = $(".work");
  const main = $("#main");
  const mine = visit;
  const stored = await api.readCode(spec.id, spec.language);
  if (mine !== visit) return null;
  const file = spec.language === "cpp" ? "main.cpp" : "main.c";
  panel.innerHTML = `
    <header><b>${file}</b><span id="saved"></span><button class="link" data-reveal>Show file</button>${spec.restart ? `<button class="link" data-reset>Start over</button>` : ""}<i></i>
      <button class="quiet" data-run>${icon("run")}Run<kbd>${KEY.run}</kbd></button><button class="primary" data-check>${icon("check")}Check<kbd>${KEY.check}</kbd></button></header>
    <div id="editor"></div>
    <div class="console">
      <nav><button data-tab="try" class="on">Try it</button><button data-tab="tests">Tests</button><button data-tab="steps">Step through</button></nav>
      <div id="try" class="tab">
        <div class="inputs"><label>Arguments<input id="args" spellcheck="false" placeholder='hello "wide world"' value="${esc(spec.sample?.args ?? "")}"></label>
          <label>Input<textarea id="stdin" rows="2" spellcheck="false" placeholder="what the program reads">\n${esc(spec.sample?.stdin ?? "")}</textarea></label>
          <label>Before you run: what will it print?<textarea id="guess" rows="2" spellcheck="false" placeholder="your guess (optional)"></textarea></label></div>
        ${Object.entries(spec.sample?.files ?? {}).filter(([, text]) => text !== null).map(([name, text]) => `<p class="muted">Your program finds a file <code>${esc(name)}</code> holding <code>${visible(text)}</code></p>`).join("")}
        <div id="result"></div></div>
      <div id="tests" class="tab" hidden></div>
      <div id="steps" class="tab" hidden><p class="muted">Run your program first, then step through it line by line.</p></div>
    </div>`;

  let timer, pending = null;
  const write = () => {
    clearTimeout(timer);
    if (pending === null) return Promise.resolve();
    const text = pending;
    pending = null;
    return api.saveCode(spec.id, spec.language, text).then(() => $("#saved") && mine === visit && ($("#saved").textContent = "Saved"), () => $("#saved") && ($("#saved").textContent = "Couldn't save"));
  };
  flush = write;
  editor = createEditor($("#editor"), {
    doc: stored ?? spec.starter,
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
  if (stored === null) api.saveCode(spec.id, spec.language, spec.starter);

  let lastInput = null, busy = false, results = null;
  const cases = () => [...spec.tests, ...(data.cases[spec.id] ?? [])];

  function tab(name) {
    panel.querySelectorAll("[data-tab]").forEach((b) => b.classList.toggle("on", b.dataset.tab === name));
    panel.querySelectorAll(".tab").forEach((t) => (t.hidden = t.id !== name));
    editor.mark(name === "steps" && player ? player.line() : 0);
  }

  const prepare = (test) => ({ ...test, args: parseArgs(test.args) });
  const problem = (r) => (r.stopped === "timeout" ? "Stopped after 5 seconds. Is there a loop that never ends?" : r.stopped === "output" ? "Stopped: it printed more than 64 KB." : r.signal ? `Crashed (${r.signal}).` : "");

  async function execute(list, target) {
    if (busy) return null;
    busy = true;
    panel.querySelectorAll("[data-run], [data-check]").forEach((b) => (b.disabled = true));
    $(target).innerHTML = `<p class="muted">Compiling…</p>`;
    try {
      await write();
      const out = await api.run(editor.text(), spec.language, list.map(prepare));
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
      if (mine === visit) panel.querySelectorAll("[data-run], [data-check]").forEach((b) => (b.disabled = false));
    }
  }

  async function run() {
    tab("try");
    const input = { args: $("#args").value, stdin: $("#stdin").value };
    const guess = $("#guess").value;
    const out = await execute([{ ...input, files: spec.sample?.files }], "#result");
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
        const own = i >= list.length - (data.cases[spec.id]?.length ?? 0);
        return `<li class="${r ? (r.pass ? "pass" : "fail") : ""}"><details ${r && !r.pass && results.findIndex((x) => !x.pass) === i ? "open" : ""}><summary><i></i>${esc(c.name)}</summary>
          <p class="muted"><code>./program ${esc(c.args)}</code>${c.stdin ? ` reading <code>${visible(c.stdin)}</code>` : ""}</p>
          ${Object.entries(c.files ?? {}).filter(([, text]) => text !== null).map(([name, text]) => `<p class="muted">with a file <code>${esc(name)}</code> holding <code>${visible(text)}</code></p>`).join("")}
          <div class="compare"><figure><figcaption>Expected</figcaption><pre>${visible(c.stdout)}</pre></figure>${r ? `<figure><figcaption>Yours</figcaption><pre>${visible(r.actual.stdout)}</pre></figure>` : ""}</div>
          ${c.checkFile ? `<div class="compare"><figure><figcaption>${esc(c.checkFile)} should hold</figcaption><pre>${visible(c.file)}</pre></figure>${r ? `<figure><figcaption>Yours holds</figcaption><pre>${visible(r.actual.file)}</pre></figure>` : ""}</div>` : ""}
          ${r && !r.pass ? `<p class="bad">${problem(r.actual) || (r.actual.code !== c.code ? `Exit status ${r.actual.code}, expected ${c.code}.` : r.actual.stderr !== c.stderr ? `It wrote to error output: ${esc(r.actual.stderr)}` : "The output differs.")} <button class="link" data-investigate="${i}">Step through this one</button></p>` : ""}
          ${own ? `<button class="link" data-remove="${i - (list.length - data.cases[spec.id].length)}">Remove</button>` : ""}</details></li>`;
      }).join("")}</ul>
      <details class="add"><summary>Add a test</summary><form novalidate>
        <label>Name<input name="name" placeholder="Empty input"></label><label>Arguments<input name="args" spellcheck="false"></label>
        <label>Input<textarea name="stdin" rows="2" spellcheck="false"></textarea></label><label>Expected output<textarea name="stdout" rows="2" spellcheck="false"></textarea></label>
        <button class="quiet">Add</button><p class="bad error" role="alert"></p></form></details>
      ${data.passed[spec.id] || !spec.manual ? "" : `<p class="muted"><button class="link" data-complete>Mark complete without tests</button></p>`}`;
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
    drawTests(results.every((r) => r.pass) ? spec.complete("All tests pass.") : "");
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
      out = await api.trace(code, spec.language, { args: parseArgs(input.args), stdin: input.stdin, files: input.files ?? spec.sample?.files ?? {} });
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

  const click = (button) => {
    const d = button.dataset;
    if (d.tab) {
      tab(d.tab);
      if (d.tab === "tests" && !busy) drawTests();
    } else if ("run" in d) run();
    else if ("check" in d) check();
    else if ("reveal" in d) write().then(() => api.showCode(spec.id, spec.language));
    else if ("reset" in d) editor.replace(spec.starter); // Ctrl+Z brings the old code back
    else if ("steps" in d) record(lastInput);
    else if (d.investigate !== undefined) record(cases()[Number(d.investigate)]);
    else if (d.step) player?.move(Number(d.step));
    else if ("complete" in d) {
      drawTests(spec.complete("Marked complete."));
    } else if (d.remove !== undefined) {
      data.cases[spec.id].splice(Number(d.remove), 1);
      results = null;
      save();
      drawTests();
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
    (data.cases[spec.id] ??= []).push({ name: form.name, args: form.args, stdin: line(form.stdin), stdout: line(form.stdout), stderr: "", code: 0 });
    results = null;
    save();
    drawTests();
  };

  drawTests();
  return { click };
}

async function exerciseView() {
  const ex = byId[route.id];
  const mine = visit;
  data.last = ex.id;
  save();
  $("#main").innerHTML = `<div class="bench">
    <div class="read">${lessonHtml(ex)}</div>
    <div class="divider" role="separator" aria-label="Resize" tabindex="0"></div>
    <div class="work"></div></div>`;
  resizable();
  const bench = await workbench({
    id: ex.id,
    language: ex.language,
    starter: ex.language === "cpp" ? "#include <iostream>\n\nint main() {\n    return 0;\n}\n" : "#include <stdio.h>\n\nint main(void) {\n    return 0;\n}\n",
    tests: ex.suite ? suite(`/unix/${ex.suite}/`) : [],
    manual: true,
    complete(how) {
      const first = !data.passed[ex.id];
      data.passed[ex.id] ??= today();
      const added = addCards(data.cards, cardIds(ex));
      studied();
      save();
      rail();
      const next = ALL[ALL.indexOf(ex) + 1];
      return `<div class="done"><h3>${how}</h3><p>${first && added ? `${added} review questions added. ` : ""}${next ? `Next: ${esc(next.title)}` : "That was the last one."}</p>
        ${next ? `<button class="primary" data-open="${next.id}">Next exercise</button>` : ""}</div>`;
    },
  });
  if (!bench || mine !== visit) return;
  view.click = (t) => {
    const button = t.closest("button");
    if (!button) return;
    if (button.dataset.add !== undefined) {
      addCards(data.cards, cardIds(ex, Number(button.dataset.add)));
      save();
      button.textContent = "In your review";
      button.disabled = true;
      rail();
    } else bench.click(button);
  };
}

// ---------- course lesson ----------
const codeBlock = (code) => `<pre class="snippet"><code>${paint(code.replace(/\n$/, ""))}</code></pre>`;

function unitHtml(unit) {
  const given = (p) => [p.args && `with arguments <code>${esc(p.args)}</code>`, p.stdin && `reading <code>${visible(p.stdin)}</code>`].filter(Boolean).join(", ");
  const added = cardIds(unit).every((id) => data.cards[id]);
  return `<article class="lesson">
    <p class="eyebrow">Learn C · lesson ${unit.k + 1} of ${UNITS.length}</p>
    <h1>${esc(unit.title)}</h1><p class="platform">${unit.summary}</p>
    ${unit.ideas.map((idea, i) => `<section class="idea"><h3>${idea.title}</h3>${idea.parts.map((p, j) => (p.html ? `<div class="prose">${p.html}</div>`
      : `<div class="example">${codeBlock(p.code)}${p.run ? `<div><button class="quiet" data-example="${i}.${j}">${icon("run")}Watch it run</button><span>${given(p)}</span></div>` : ""}</div>`)).join("")}</section>`).join("")}
    <section class="predict"><h2 class="section">Predict</h2>${codeBlock(unit.predict.code)}
      <textarea id="predicted" rows="3" spellcheck="false" placeholder="What will it print? Type it exactly."></textarea>
      <div class="actions"><button class="quiet" data-predict>Check my answer</button><button class="link" data-example="predict">Watch it run</button></div>
      <div id="predicted-result"></div></section>
    <h2 class="section">Your turn</h2><ol class="tasks"></ol>
    ${unit.questions.length ? `<h2 class="section">Check yourself</h2>${unit.questions.map((q) => `<details class="qa"><summary>${q.q}</summary><p>${q.a}</p></details>`).join("")}
      <p><button class="link" data-add ${added ? "disabled" : ""}>${added ? "In your review" : "Add these to my review"}</button></p>` : ""}
    ${UNITS[unit.k + 1] ? `<p class="onward"><button class="quiet" data-open="${UNITS[unit.k + 1].id}">Next lesson: ${esc(UNITS[unit.k + 1].title)}</button></p>`
      : `<p class="onward"><button class="quiet" data-open="${ALL[0].id}">On to the first project</button></p>`}
  </article>`;
}

async function learnView() {
  const unit = byId[route.id];
  const spot = route;
  const found = unit.tasks.findIndex((t) => !data.passed[t.id]);
  let current = spot.task ?? Math.max(0, found);
  const help = {}; // how much help has been asked for, per exercise
  data.last = unit.id;
  save();
  const main = $("#main");
  main.innerHTML = `<div class="bench">
    <div class="read">${unitHtml(unit)}</div>
    <div class="divider" role="separator" aria-label="Resize" tabindex="0"></div>
    <div class="work"></div></div>`;
  $(".read").scrollTop = spot.scroll ?? 0;
  resizable();
  let bench = null;

  function drawTasks() {
    $(".tasks").innerHTML = unit.tasks.map((t, i) => {
      const asked = help[t.id] ?? 0;
      const passed = data.passed[t.id];
      return `<li class="${i === current ? "on" : ""} ${passed ? "passed" : ""}"><button data-task="${i}" aria-expanded="${i === current}"><i>${passed ? icon("check") : ""}</i>${esc(t.title)}</button>
        ${i === current ? `<div class="task"><div class="prose">${t.html}</div>
          ${t.hints.slice(0, asked).map((h) => `<p class="hint">${h}</p>`).join("")}
          ${asked > t.hints.length ? `<p class="hint">One way to write it. Read it, then close it and type your own.</p>${codeBlock(t.solution)}` : ""}
          ${asked <= t.hints.length ? `<button class="link" data-help>${asked < t.hints.length ? `Hint ${asked + 1} of ${t.hints.length}` : "Show a solution"}</button>` : ""}</div>` : ""}</li>`;
    }).join("");
  }

  async function openTask(i) {
    await flush();
    editor?.destroy();
    editor = null;
    player?.close();
    player = null;
    visit++;
    current = i;
    spot.task = i;
    bench = null;
    drawTasks();
    const t = unit.tasks[i];
    bench = await workbench({
      id: t.id,
      language: "c",
      starter: t.starter,
      tests: t.tests,
      sample: t.tests.find((c) => c.stdin || c.args),
      restart: true,
      complete() {
        const first = !data.passed[t.id];
        data.passed[t.id] ??= today();
        const whole = unit.tasks.every((x) => data.passed[x.id]);
        let added = 0;
        if (whole) {
          data.passed[unit.id] ??= today();
          added = addCards(data.cards, cardIds(unit));
        }
        studied();
        save();
        rail();
        drawTasks();
        const left = unit.tasks.findIndex((x) => !data.passed[x.id]);
        const next = UNITS[unit.k + 1];
        const onward = !whole ? `<button class="primary" data-task="${left}">Next exercise</button>`
          : next ? `<button class="primary" data-open="${next.id}">Next lesson</button>` : `<button class="primary" data-open="${ALL[0].id}">On to the first project</button>`;
        return `<div class="done"><h3>${whole ? "Lesson complete." : "All tests pass."}</h3><p>${whole && first && added ? `${added} review questions added. ` : ""}${whole ? (next ? `Next: ${esc(next.title)}` : "That was the whole course.") : "On to the next one."}</p>${onward}</div>`;
      },
    });
  }

  view.click = (target) => {
    const button = target.closest("button");
    if (!button) return;
    const d = button.dataset;
    if (d.task !== undefined) openTask(Number(d.task));
    else if ("help" in d) {
      const id = unit.tasks[current].id;
      help[id] = (help[id] ?? 0) + 1;
      drawTasks();
    } else if (d.example !== undefined) {
      const [i, j] = d.example.split(".");
      const example = d.example === "predict" ? { code: unit.predict.code } : unit.ideas[i].parts[j];
      go({ view: "lab", example, back: { view: "learn", id: unit.id, task: current, scroll: $(".read").scrollTop } });
    } else if ("predict" in d) {
      const guess = $("#predicted").value;
      const tidy = (s) => s.replace(/[ \t]+$/gm, "").replace(/\n+$/, "");
      const called = tidy(guess) === tidy(unit.predict.output);
      $("#predicted-result").innerHTML = guess.trim()
        ? `<h4 class="${called ? "good" : "bad"}">${called ? "You called it." : "Not quite. It prints:"}</h4>${called ? "" : `<pre class="snippet">${visible(unit.predict.output)}</pre>`}<div class="prose">${unit.predict.why}</div>`
        : `<p class="muted">Type your guess first. Being wrong here is how it sticks.</p>`;
    } else if ("add" in d) {
      addCards(data.cards, cardIds(unit));
      save();
      button.textContent = "In your review";
      button.disabled = true;
      rail();
    } else bench?.click(button);
  };
  view.key = () => {};
  await openTask(current);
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
  // An example opened from a lesson starts fresh each time and has a way back.
  const { example, back } = route;
  const program = example ? { id: "lab-99", code: example.code } : (PROGRAMS.find((p) => p.id === data.lab) ?? PROGRAMS[1]);
  const mine = visit;
  const stored = example ? null : await api.readCode(program.id, "c");
  if (mine !== visit) return;
  const main = $("#main");
  main.innerHTML = `<div class="bench lab">
    <div class="read code">
      <header>${example ? `<button class="quiet" data-back>${icon("back")}Back to the lesson</button>`
        : `<div class="chips" role="radiogroup" aria-label="Program">${PROGRAMS.map((p) => `<button role="radio" aria-checked="${p === program}" data-program="${p.id}">${p.name}</button>`).join("")}</div>`}</header>
      <div id="editor"></div>
      <div class="inputs"><label>Arguments<input id="args" spellcheck="false" placeholder="none" value="${esc(example?.args ?? "")}"></label>
        <label>Input<textarea id="stdin" rows="1" spellcheck="false" placeholder="what it reads">\n${esc(example?.stdin ?? "")}</textarea></label></div>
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
      const out = await api.trace(code, "c", { ...input, files: {} });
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
  if (stored === null && !example) api.saveCode(program.id, "c", program.code);

  view.click = (t) => {
    const button = t.closest("button");
    if (!button) return;
    const d = button.dataset;
    if (d.program) {
      data.lab = d.program;
      save();
      go({ view: "lab" });
    } else if ("back" in d) go(back);
    else if ("watch" in d) watch();
    else if ("reveal" in d) write().then(() => api.saveCode(program.id, "c", editor.text())).then(() => api.showCode(program.id, "c"));
    else if (d.step) player?.move(Number(d.step));
  };
  view.key = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && !e.defaultPrevented) return watch();
    const typing = e.target.closest("input, textarea, .cm-editor");
    if (!typing && player && (e.key === "ArrowRight" || e.key === "ArrowLeft")) player.move(e.key === "ArrowRight" ? 1 : -1);
  };
  resizable();
  if (example) watch();
}

// ---------- search ----------
function openSearch() {
  const box = $("#palette");
  const input = $("input", box);
  let hits = [], cursor = 0;
  const draw = () => {
    const q = input.value.trim().toLowerCase();
    hits = [...UNITS, ...ALL].filter((e) => `${e.title} ${e.short} ${e.project.name} ${(e.ideas ?? e.concepts).map((c) => strip(c.title ?? c.name)).join(" ")}`.toLowerCase().includes(q)).slice(0, 8);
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
      go(place(hits[cursor].id));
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
    if (open) go(place(open.dataset.open));
  } else if (e.target.closest("[data-theme]")) {
    data.theme = e.target.closest("[data-theme]").dataset.theme;
    save();
    applyTheme();
    api.setTheme(data.theme);
    $(".themes").querySelectorAll("button").forEach((b) => b.setAttribute("aria-checked", b.dataset.theme === data.theme));
  } else if (open) go(place(open.dataset.open));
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
