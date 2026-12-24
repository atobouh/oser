// A recording made by tracer/tracer.py, read the same way by every style.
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

// Pointers that were re-aimed and struct fields that were rewritten.
function rewired(before, now) {
  const value = (b) => Object.fromEntries((b.value?.fields ?? []).map((f) => [f.name, f.value]));
  const name = (step, address) => {
    if (!address) return "NULL";
    const block = step.heap.find((b) => b.address === address);
    const text = block?.value?.fields.find((f) => f.value.text != null)?.value.text;
    return text ? `"${text}"` : block ? "a heap block" : "freed memory";
  };
  const said = [];
  const old = locals(before);
  for (const [n, v] of Object.entries(locals(now))) {
    if (v.kind === "pointer" && v.text === undefined && old[n] && old[n].to !== v.to) said.push(v.to ? `${n} now points at ${name(now, v.to)}` : `${n} is now NULL`);
  }
  for (const block of now.heap) {
    const prev = before.heap.find((b) => b.address === block.address);
    if (!prev?.value) continue;
    const was = value(prev);
    for (const [field, v] of Object.entries(value(block))) {
      if (v.kind === "pointer" && v.text === undefined && was[field]?.to !== v.to) said.push(`${name(now, block.address)}.${field} now points at ${name(now, v.to)}`);
    }
  }
  return said;
}

// What the line that just ran did, worked out by comparing two steps.
export function changes(trace, i) {
  const now = trace.steps[i];
  const before = trace.steps[i - 1];
  const out = { vars: new Set(), printed: "", made: [], freed: [], story: "" };
  if (!before) return { ...out, story: "The program is about to start." };
  const old = locals(before);
  const same = now.stack[0].function === before.stack[0].function;
  for (const v of now.stack[0].variables) {
    if (!same || !old[v.name] || JSON.stringify(old[v.name]) !== JSON.stringify(v.value)) out.vars.add(v.name);
  }
  out.printed = now.output.slice(before.output.length);
  const had = new Set(before.heap.map((b) => b.address));
  const has = new Set(now.heap.map((b) => b.address));
  out.made = now.heap.filter((b) => !had.has(b.address));
  out.freed = before.heap.filter((b) => !has.has(b.address));

  const source = trace.source[before.line - 1].trim();
  const set = [...out.vars].filter((n) => same && old[n] && locals(now)[n].kind === "number");
  const took = /getchar/.test(source) && [...out.vars].find((n) => new RegExp(`\\b${n}\\s*=\\s*getchar`).test(source));
  const test = /^(\}\s*)?(else\s+)?(if|while|for)\b/.test(source);
  if (took) out.story = locals(now)[took].n < 0 ? "No input left." : `Took the next character: ${charName(locals(now)[took].n)}.`;
  else if (out.printed) out.story = `It printed ${JSON.stringify(out.printed)}.`;
  else if (out.freed.length) out.story = "That block of memory was handed back.";
  else if (out.made.length) out.story = "A new block of memory appeared on the heap.";
  else if (/\bcontinue;/.test(source) && /^if/.test(source) && now.line < before.line) out.story = "Skipped the rest and went round the loop again.";
  else if (same && rewired(before, now).length) out.story = rewired(before, now).join(", ") + ".";
  else if (set.length) out.story = set.map((n) => `${n} went from ${show(old[n])} to ${show(locals(now)[n])}`).join(", ") + ".";
  else if (!same) out.story = now.stack.length > before.stack.length ? `Stepped into ${now.stack[0].function}.` : `Back in ${now.stack[0].function}.`;
  else if (test && source.endsWith("{")) out.story = now.line === before.line + 1 ? "The test was true, so it went in." : "The test was false, so it jumped past.";
  else if (test) out.story = "The test was false, so nothing happened.";
  else out.story = `Ran: ${source}`;
  return out;
}
