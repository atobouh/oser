// A recording made by tracer/tracer.py, read the same way by every style.
import { blockNames, locate, pastEnd, places } from "./memory-model.js";
import say from "../tracer/examples/say.json";
import count from "../tracer/examples/count.json";
import playlist from "../tracer/examples/playlist.json";

export const TRACES = { say, count, playlist };

export const show = (v) => {
  if (!v) return "";
  if (v.kind === "number") return String(v.n);
  if (v.kind === "char") return v.code === 0 ? "'\\0'" : `'${String.fromCharCode(v.code)}'`;
  if (v.kind === "pointer") return !v.to ? "NULL" : v.text != null ? `"${v.text}"` : "→";
  if (v.kind === "strings") return `${v.items.length} strings`;
  if (v.kind === "array") return `[${v.items.length}]`;
  return v.type;
};

export const charName = (code) => (code === 10 ? "\\n" : code === 32 ? "space" : String.fromCharCode(code));

// Variables of the running function, by name.
export const locals = (step) => Object.fromEntries(step.stack[0].variables.map((v) => [v.name, v.value]));

// What an address holds, in words.
function target(step, names, address) {
  if (!address) return "NULL";
  const place = locate(step, names, address);
  const past = !place && pastEnd(step, names, address);
  if (past) return `just past the end of ${past.name}`;
  if (!place) return "memory that isn't there any more";
  const block = place.whole && step.heap.find((b) => b.address === place.at);
  const label = block?.value?.fields?.find((f) => f.value.kind === "pointer" && f.value.text != null)?.value.text;
  return label ? `"${label}"` : place.name;
}

const scalar = (v) => v && (v.kind === "number" || v.kind === "char");

// A node with a word in it is better known by that word than by its number.
const labelled = (step, names, name) => name.replace(/^block \d+/, (block) => {
  const found = step.heap.find((b) => names.get(b.address) === block);
  const word = found?.value?.fields?.find((f) => f.value.kind === "pointer" && f.value.text != null)?.value.text;
  return word ? `"${word}"` : block;
});

// Pointers that were aimed somewhere new, including struct fields.
function rewired(before, now, names) {
  const said = [];
  const old = new Map(places(before, names).filter((p) => p.value?.kind === "pointer").map((p) => [`${p.name}@${p.at}`, p.value.to]));
  const mine = new Set(now.stack[0].variables.map((v) => v.name));
  for (const p of places(now, names)) {
    if (p.value?.kind !== "pointer" || p.value.text !== undefined) continue;
    // Other functions' variables can't have been aimed by this line, except through a pointer.
    if (p.region === "stack" && !mine.has(p.name.split(/[.[]/)[0])) continue;
    const key = `${p.name}@${p.at}`;
    // What a brand new block happens to start with isn't news.
    if (p.region === "heap" && !old.has(key) && !p.value.to) continue;
    if (old.has(key) ? old.get(key) !== p.value.to : !p.value.to || p.value.label || locate(now, names, p.value.to)) {
      const name = labelled(now, names, p.name);
      said.push(p.value.to ? `${name} now points at ${p.value.label ?? target(now, names, p.value.to)}` : `${name} ${old.has(key) ? "is now" : "starts as"} NULL`);
    }
  }
  return said;
}

// Memory from malloc holds leftovers until something is stored there, so the
// first store into it isn't a change from anything.
function untouched(trace, i, names, place) {
  for (let j = i - 2; j >= 0; j--) {
    const then = places(trace.steps[j], names).find((p) => p.at === place.at && scalar(p.value));
    if (!then) return true;
    if (show(then.value) !== show(place.value)) return false;
  }
  return true;
}

// A line like *p = 100 or n->value = i changes something by way of a pointer.
function followed(trace, i, names, source) {
  const before = trace.steps[i - 1];
  const now = trace.steps[i];
  const via = source.match(/^\(?\s*\*+\s*\(?\s*([A-Za-z_]\w*)/)?.[1] ?? source.match(/^([A-Za-z_]\w*)\s*->/)?.[1];
  if (!via) return "";
  const old = new Map(places(before, names).filter((p) => scalar(p.value)).map((p) => [p.at, p.value]));
  const changed = places(now, names).filter((p) => scalar(p.value) && p.name !== via && old.has(p.at) && show(old.get(p.at)) !== show(p.value));
  return changed.map((p) => {
    const was = { ...p, value: old.get(p.at) };
    return p.region === "heap" && untouched(trace, i, names, was)
      ? `Followed ${via} and set ${p.name} to ${show(p.value)}.`
      : `Followed ${via} and changed ${p.name} from ${show(was.value)} to ${show(p.value)}.`;
  }).join(" ");
}

// What the line that just ran did, worked out by comparing two steps.
export function changes(trace, i) {
  const now = trace.steps[i];
  const before = trace.steps[i - 1];
  const out = { vars: new Set(), printed: "", made: [], freed: [], story: "" };
  if (!before) return { ...out, story: "The program is about to start." };
  const names = blockNames(trace);
  const old = locals(before);
  // A recursive call has the same name but is not the same call.
  const same = now.stack.length === before.stack.length && now.stack[0].function === before.stack[0].function;
  for (const v of now.stack[0].variables) {
    if (!same || !old[v.name] || JSON.stringify(old[v.name]) !== JSON.stringify(v.value)) out.vars.add(v.name);
  }
  out.printed = now.output.slice(before.output.length);
  const had = new Set(before.heap.map((b) => b.address));
  const has = new Set(now.heap.map((b) => b.address));
  out.made = now.heap.filter((b) => !had.has(b.address));
  out.freed = before.heap.filter((b) => !has.has(b.address));

  const source = trace.source[before.line - 1].trim();
  const set = [...out.vars].filter((n) => same && old[n] && scalar(locals(now)[n]) && show(old[n]) !== show(locals(now)[n]));
  // A new variable is only news if this line gave it its value.
  const born = same ? [...out.vars].filter((n) => !old[n] && (scalar(locals(now)[n]) || locals(now)[n].kind === "array") && new RegExp(`\\b${n}\\s*(\\[[^\\]]*\\]\\s*)?=(?!=)`).test(source)) : [];
  // Characters in a row read as text, up to the zero that ends it; long rows are cut short.
  const holds = (v) => {
    if (v.kind !== "array") return show(v);
    if (v.items[0]?.kind === "char") return JSON.stringify(String.fromCharCode(...v.items.map((c) => c.code)).split("\0")[0]);
    return v.items.slice(0, 8).map(show).join(", ") + (v.items.length > 8 ? ", …" : "");
  };
  const took = /getchar/.test(source) && [...out.vars].find((n) => new RegExp(`\\b${n}\\s*=\\s*getchar`).test(source));
  const test = /^(\}\s*)?(else\s+)?(if|while|for)\b/.test(source);
  const through = same ? followed(trace, i, names, source) : "";
  const aimed = same ? rewired(before, now, names) : [];
  const n = locals(now)[took];
  if (took) out.story = (n.n ?? n.code) < 0 ? "No input left." : `Took the next character: ${charName(n.n ?? n.code)}.`;
  else if (out.printed) out.story = `It printed ${JSON.stringify(out.printed)}.`;
  else if (out.freed.length) out.story = `${out.freed.map((b) => names.get(b.address)).join(" and ")} was handed back to the heap.`.replace(/^b/, "B");
  else if (out.made.length) out.story = `A new block appeared on the heap${aimed.length ? `, and ${aimed.join(", ")}` : ""}.`;
  else if (through) out.story = through;
  else if (/\bcontinue;/.test(source) && /^if/.test(source) && now.line < before.line) out.story = "Skipped the rest and went round the loop again.";
  else if (aimed.length) out.story = aimed.join(", ") + ".";
  else if (set.length) out.story = set.map((name) => `${name} went from ${show(old[name])} to ${show(locals(now)[name])}`).join(", ") + ".";
  else if (!same) out.story = now.stack.length > before.stack.length ? `Stepped into ${now.stack[0].function}.` : `Back in ${now.stack[0].function}.`;
  else if (born.length) out.story = born.map((name) => `${name} now holds ${holds(locals(now)[name])}`).join(", ") + ".";
  else if (test && source.endsWith("{")) out.story = now.line === before.line + 1 ? "The test was true, so it went in." : "The test was false, so it jumped past.";
  else if (test) out.story = "The test was false, so nothing happened.";
  else if (/^\w[\w\s*]*\([^;=]*\)\s*\{$/.test(source)) out.story = "Got ready to run.";
  else out.story = `Ran: ${source}`;
  return out;
}
