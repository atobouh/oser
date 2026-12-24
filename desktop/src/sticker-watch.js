// Watch it run: Pip walks to whatever the last line changed. Works from any recording.
import { TRACES, locals, changes, show, charName } from "./trace.js";
import { listing } from "./code.js";
import { player } from "./player.js";
import { badge, DEFS, HUES, confetti } from "./sticker-art.js";

const W = 900;
const H = 790;
const PROGRAMS = { playlist: "linked list", say: "echo", count: "wc" };
// Which sticker each recording is for.
const AWARD = { playlist: ["lru", 0], say: ["unix", 0], count: ["unix", 3] };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

// Pip, with whatever the job needs in hand.
function pip(pose) {
  const prop = {
    point: `<path d="M106 80l24-22" stroke-width="10"/><circle cx="132" cy="55" r="8" fill="#ff6b57"/>`,
    pin: `<path d="M106 80l20-16" stroke-width="10"/><path d="M124 66l26-28" stroke-width="4"/><circle cx="152" cy="36" r="7" fill="#ffd93d"/>`,
    pump: `<path d="M108 86l20 4" stroke-width="10"/><rect x="126" y="70" width="22" height="56" rx="6" fill="#ffd93d"/><path d="M137 70V52M126 52h22" stroke-width="6"/>`,
    shout: `<path d="M106 84l16-4" stroke-width="10"/><path d="M120 70l32-18v54l-32-18z" fill="#ffd93d"/><path d="M158 64l10-6M159 80h12M158 94l10 6" stroke-width="4"/>`,
    cheer: `<path d="M24 66L6 36M106 66l18-30" stroke-width="10"/>`,
    shrug: `<path d="M22 84L2 70M108 84l20-14" stroke-width="10"/>`,
    idle: "",
  }[pose];
  const mouth = {
    pin: `<path d="M52 96h26" fill="none"/>`,
    pump: `<path d="M56 96a9 10 0 1 0 18 0 9 10 0 1 0-18 0" fill="#7a1f2b"/>`,
    shout: `<path d="M54 92a11 13 0 1 0 22 0 11 13 0 1 0-22 0" fill="#7a1f2b"/>`,
    shrug: `<path d="M52 98q13-10 26 0" fill="none"/>`,
  }[pose] ?? `<path d="M48 90q17 20 34 0" fill="none"/>`;
  const eye = (x) => `<circle cx="${x}" cy="66" r="15" fill="#fff"/><circle cx="${x + (pose === "idle" ? 0 : 4)}" cy="68" r="8" fill="#1c1a2b" stroke="none"/><circle cx="${x + 7}" cy="64" r="2.800" fill="#fff" stroke="none"/>`;
  return `<svg viewBox="-4 -4 180 150" stroke="#1c1a2b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M65 8v18"/><circle cx="65" cy="9" r="8" fill="#ffd93d" stroke-width="4"/>
    <path d="M46 126v12M84 126v12" stroke-width="10"/>
    <path d="M65 24c34 0 52 30 52 62 0 30-22 44-52 44S13 116 13 86c0-32 18-62 52-62z" fill="#ff6b57"/>
    <path d="M30 52q10-18 28-20" fill="none" stroke="#fff" opacity=".6"/>
    ${eye(48)}${eye(84)}${mouth}
    <ellipse cx="30" cy="92" rx="8" ry="5" fill="#ffb3c0" stroke="none"/><ellipse cx="102" cy="92" rx="8" ry="5" fill="#ffb3c0" stroke="none"/>
    ${prop}</svg>`;
}

const burst = (r1, r2, n = 22) => `M${Array.from({ length: n }, (_, i) => `${(Math.cos((i * 2 * Math.PI) / n) * (i % 2 ? r2 : r1)).toFixed(1)} ${(Math.sin((i * 2 * Math.PI) / n) * (i % 2 ? r2 : r1)).toFixed(1)}`).join("L")}z`;

export function stickerWatch({ root, params, go }) {
  const id = TRACES[params.get("program")] ? params.get("program") : "playlist";
  const trace = TRACES[id];
  const usesHeap = trace.steps.some((s) => s.heap.length);

  // Every heap block keeps one place for the whole run, in the order it was made.
  const slots = [...new Set(trace.steps.flatMap((s) => s.heap.map((b) => b.address)))];
  const contents = {};
  for (const s of trace.steps) for (const b of s.heap) if (b.value) contents[b.address] = b.value;
  const place = (a) => ({ x: 170 + slots.indexOf(a) * (560 / Math.max(1, slots.length - 1)), y: 272 + (slots.indexOf(a) % 2) * 26 });
  const title = (a) => contents[a]?.fields.find((f) => f.value.text != null)?.value.text ?? "?";

  // For argument programs: which word was the loop on, and did anything come out for it?
  const index = trace.steps.map((s) => locals(s).i?.n ?? null);
  const printedFor = new Set(trace.steps.map((s, k) => (k && s.output !== trace.steps[k - 1].output ? index[k - 1] : null)));
  let taken = 0;
  const reads = trace.steps.map((_, k) => (taken += k && /getchar/.test(trace.source[trace.steps[k - 1].line - 1]) ? 1 : 0));

  root.innerHTML = `${DEFS}<div class="sw-code"><h2>Pip runs your code</h2>
      <nav>${Object.entries(PROGRAMS).map(([k, name]) => `<button data-program="${k}" class="${k === id ? "on" : ""}">${name}</button>`).join("")}</nav><div id="sw-code"></div></div>
    <div class="sw-wall"><svg viewBox="0 0 ${W} ${H}" id="sw-svg"></svg>
      <div class="actor"><div class="body"></div><div class="bubble"></div></div>
      <div class="receipt"><small>printed</small><pre id="sw-out"></pre></div></div>`;
  const wall = root.querySelector(".sw-wall");
  const actor = root.querySelector(".actor");
  let spot = { x: 30, y: 600 };
  let previous = -1;
  let seek;

  root.querySelector("nav").addEventListener("click", (e) => {
    const b = e.target.closest("[data-program]");
    if (b) go({ program: b.dataset.program });
  });
  wall.addEventListener("click", (e) => {
    if (e.target.closest("[data-again]")) seek(0);
    else if (e.target.closest("[data-close]")) wall.querySelector(".prize").remove();
    else if (e.target.closest("[data-keep]")) {
      const [page, slap] = AWARD[id];
      go({ screen: "home", page, slap });
    }
  });

  function draw(k) {
    const step = trace.steps[k];
    const change = changes(trace, k);
    const vars = locals(step);
    const live = new Set(step.heap.map((b) => b.address));
    const popped = new Set(change.freed.map((b) => b.address));
    const made = new Set(change.made.map((b) => b.address));
    // Only animate when stepping forwards, so scrubbing back stays calm.
    const forward = k === previous + 1;
    previous = k;
    const bob = `style="animation-delay:-${(performance.now() / 1000).toFixed(2)}s"`;
    let art = "";
    let focus = null;
    let pose = "idle";
    const look = (x, y, how) => {
      if (focus) return;
      focus = { x, y };
      pose = how;
    };

    // Freed and new blocks are the most interesting thing that can happen.
    const under = (a) => place(a).x - 58;
    const floor = 478;
    for (const a of popped) look(under(a), floor, "pin");
    for (const a of made) look(under(a), floor, "pump");

    // Names: luggage tags for heap programs, big round counters otherwise.
    let strings = "";
    if (usesHeap) {
      let x = 30;
      for (let r = step.stack.length - 1; r >= 0; r--) {
        const frame = step.stack[r];
        art += `<text class="frame" x="${x + 4}" y="34">${frame.function}()</text>`;
        for (const v of frame.variables) {
          const pointer = v.value.kind === "pointer" && v.value.text === undefined;
          const to = pointer ? v.value.to : 0;
          const label = pointer ? v.name + (to ? "" : " = NULL") : `${v.name} = ${show(v.value)}`;
          const width = Math.max(92, label.length * 10 + 30);
          const cx = x + width / 2;
          const hot = r === 0 && change.vars.has(v.name);
          art += `<g transform="translate(${x} 46)"><g class="tagv ${hot ? "hot" : ""} ${hot && forward ? "wiggle" : ""}"><rect width="${width}" height="46" rx="12"/><circle cx="${width / 2}" cy="46" r="5"/><text x="${width / 2}" y="30">${esc(label)}</text></g></g>`;
          if (to) {
            const known = slots.includes(to);
            const p = known ? place(to) : { x: cx, y: 200 };
            const gone = !live.has(to);
            const end = gone ? p.y - 96 : p.y - 68;
            strings += `<path pathLength="1" class="string ${gone ? "dead" : ""} ${hot ? "hot" : ""} ${hot && forward && !gone ? "drawn" : ""}" d="M${cx} 94C${cx} ${170 + r * 20} ${p.x} 160 ${p.x} ${end}"/>`;
            if (gone) strings += `<g transform="translate(${p.x} ${p.y - 74})"><text class="gone">nothing here!</text></g>`;
          }
          if (hot) look(slots.includes(to) ? under(to) : Math.min(cx - 58, 760), floor, "point");
          x += width + 12;
        }
        x += 30;
      }
    } else {
      const counters = step.stack[0].variables.filter((v) => v.value.kind === "number");
      const gap = Math.min(168, 840 / Math.max(1, counters.length));
      counters.forEach((v, n) => {
        const x = W / 2 + (n - (counters.length - 1) / 2) * gap;
        const hot = change.vars.has(v.name);
        const letter = /getchar/.test(trace.source.join("")) && v.name === "c" && v.value.n >= 0;
        art += `<g transform="translate(${x} 150)"><g class="cap ${hot ? "hot" : ""} ${hot && forward ? "bump" : ""}"><circle r="62" fill="${HUES[n % HUES.length]}"/><circle r="49"/>
          <text class="v" y="14">${letter ? esc(v.value.n === 32 ? "␣" : charName(v.value.n)) : v.value.n}</text></g><text class="label" y="92">${v.name}</text></g>`;
        if (hot) look(x + 20, 252, "point");
      });
    }

    // Command-line words hang on a washing line.
    const argv = vars.argv?.items;
    if (argv) {
      const i = vars.i?.n ?? null;
      art += `<path class="line" d="M20 430Q450 464 880 430"/>`;
      argv.forEach((word, n) => {
        const x = 130 + n * (640 / Math.max(1, argv.length - 1));
        const skipped = n > 0 && i !== null && !printedFor.has(n) && (n < i || (n === i && /continue/.test(trace.source[trace.steps[Math.max(0, k - 1)].line - 1])));
        const printed = n > 0 && i !== null && n < i && printedFor.has(n);
        const state = skipped ? "skipped" : n === i ? "cur" : printed ? "done" : "";
        const y = 430 + Math.sin((n / Math.max(1, argv.length - 1)) * Math.PI) * 17;
        art += `<g transform="translate(${x} ${y})"><g class="peg ${state}"><rect x="-66" y="6" width="132" height="104" rx="14"/><path class="clip" d="M-9-12h18v30H-9z"/>
          <text class="v" y="68">${word === "" ? "empty" : esc(`"${word}"`)}</text><text class="label" y="95">argv[${n}]</text>
          ${skipped ? `<g transform="rotate(-9)"><rect class="stamp" x="-62" y="6" width="124" height="30" rx="7"/><text class="stamp" y="28">skipped!</text></g>` : printed ? `<circle class="tick" cx="56" cy="14" r="16"/><path class="tickmark" d="M48 14l6 6 11-12"/>` : ""}</g></g>`;
        if (n === i && skipped) look(x - 58, 576, "shrug");
      });
    }

    // Typed input waits as a row of letter stickers.
    if (trace.stdin) {
      const at = reads[k] - 1;
      const first = Math.max(0, Math.min(at - 6, trace.stdin.length - 13));
      [...trace.stdin].slice(first, first + 13).forEach((c, n) => {
        const j = first + n;
        const x = 66 + n * 64;
        const state = j === at ? "cur" : j < at ? "read" : "";
        art += `<g transform="translate(${x} 430) rotate(${((j * 7) % 9) - 4})"><g class="tile ${state} ${j === at && change.vars.has("c") && forward ? "bump" : ""}"><rect x="-27" y="-32" width="54" height="64" rx="10"/><text y="9">${esc(c === " " ? "␣" : charName(c.charCodeAt(0)))}</text></g></g>`;
        if (j === at && change.vars.has("c")) look(x + 6, 490, "point");
      });
    }

    // Heap blocks are balloons; a pointer in a block is an arrow to another.
    let balloons = "";
    let links = "";
    for (const a of slots) {
      const p = place(a);
      if (popped.has(a)) balloons += `<g transform="translate(${p.x} ${p.y})"><g class="pop ${forward ? "burst" : ""}"><path d="${burst(84, 42)}"/><text y="10">POP!</text></g></g>`;
      if (!live.has(a)) continue;
      const value = step.heap.find((b) => b.address === a).value ?? contents[a];
      const hue = HUES[slots.indexOf(a) % HUES.length];
      const next = value?.fields.find((f) => f.value.kind === "pointer" && f.value.text === undefined);
      balloons += `<g transform="translate(${p.x} ${p.y})"><g class="balloon ${made.has(a) && forward ? "inflate" : "bob"}" ${made.has(a) && forward ? "" : bob}><ellipse rx="70" ry="72" fill="${hue}"/><path d="M-10 70h20l-10 15z" fill="${hue}"/>
        <path class="shine" d="M-46-22q8-30 36-38"/><text class="name" y="0">${contents[a] ? esc(title(a)) : "new!"}</text>
        <text class="field" y="32">${next ? (next.value.to ? "next ●" : "next: NULL") : ""}</text></g></g>`;
      const to = next?.value.to;
      if (to && slots.includes(to)) {
        const q = place(to);
        links += `<path class="link ${live.has(to) ? "" : "dead"}" marker-end="url(#tip)" d="M${p.x} ${p.y + 88}C${p.x} ${p.y + 196} ${q.x} ${q.y + 196} ${q.x} ${q.y + 94}"/>`;
      }
      const before = trace.steps[k - 1]?.heap.find((b) => b.address === a)?.value;
      if (before && JSON.stringify(before) !== JSON.stringify(value)) look(under(a), floor, "point");
    }

    root.querySelector("#sw-svg").innerHTML = `<defs><marker id="tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0l10 5-10 5z" fill="#1c1a2b"/></marker></defs>${strings}${links}${balloons}${art}`;
    root.querySelector("#sw-code").innerHTML = listing(trace, step.line, 34);
    const out = root.querySelector("#sw-out");
    out.textContent = step.output || " ";
    out.classList.toggle("feed", forward && !!change.printed);
    if (change.printed) look(540, 665, "shout");

    spot = focus ?? spot;
    actor.style.transform = `translate(${spot.x}px, ${spot.y}px)`;
    actor.querySelector(".body").innerHTML = pip(pose);
    const bubble = actor.querySelector(".bubble");
    bubble.textContent = change.story;
    // Keep the speech bubble on the wall and off the balloons.
    bubble.className = `bubble ${spot.y < 240 || spot.y > 560 ? (spot.x > 470 ? "left" : "right") : spot.x > 620 ? "under end" : "under"}`;

    wall.querySelector(".prize")?.remove();
    if (k === trace.steps.length - 1) finish(step);
  }

  function finish(step) {
    const [page, n] = AWARD[id];
    const argv = trace.args.length ? trace.args.join(" ") + "\n" : null;
    const right = argv === null || step.output === argv;
    const card = document.createElement("div");
    card.className = `prize ${right ? "" : "not-yet"}`;
    card.innerHTML = right
      ? `<button class="x" data-close aria-label="Close">×</button><div class="slap">${badge(page, n, "gold")}</div><h3>New sticker!</h3><p>It ran to the end and printed what it should.</p><button data-keep>Stick it in the book</button>`
      : `<button class="x" data-close aria-label="Close">×</button><div class="ghost">${badge(page, n, "empty")}</div><h3>So close!</h3><p>A space went missing, so this sticker stays in the sheet.</p>
         <dl><dt>yours</dt><dd>${esc(step.output.trimEnd()).replace(/ /g, "<u></u>")}</dd><dt>echo's</dt><dd>${esc(argv.trimEnd()).replace(/ /g, "<u></u>")}</dd></dl><button data-again>Watch again</button>`;
    wall.append(card);
    if (right) confetti(wall);
  }

  seek = player(root, trace.steps.length, draw, Number(params.get("step") ?? 0));
}
