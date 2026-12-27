// What is where in one recorded step, with no drawing.
const parts = (value, name, out, region) => {
  if (value.at !== undefined) out.push({ at: value.at, size: value.size, name, value, region });
  if (value.kind === "array") value.items.forEach((item, i) => parts(item, `${name}[${i}]`, out, region));
  if (value.kind === "struct") for (const f of value.fields) parts(f.value, `${name}.${f.name}`, out, region);
  return out;
};

// Heap blocks are numbered in the order the program first makes them.
export function blockNames(trace) {
  const names = new Map();
  for (const step of trace.steps) for (const b of step.heap) if (!names.has(b.address)) names.set(b.address, `block ${names.size + 1}`);
  return names;
}

// Every variable, element, field and heap block that has an address.
export function places(step, names) {
  const out = [];
  for (const frame of step.stack) for (const v of frame.variables) parts(v.value, v.name, out, "stack");
  for (const v of step.globals ?? []) parts(v.value, v.name, out, "global");
  for (const b of step.heap) {
    const name = names.get(b.address);
    out.push({ at: b.address, size: b.size, name, region: "heap", whole: true });
    if (b.value?.kind === "struct") for (const f of b.value.fields) parts(f.value, `${name}.${f.name}`, out, "heap");
    else if (b.value?.kind === "array") b.value.items.forEach((item, i) => parts(item, `${name}[${i}]`, out, "heap"));
    else if (b.value) out.push({ at: b.address, size: b.value.size ?? b.size, name, value: b.value, region: "heap" });
  }
  return out;
}

// The place an address lands: a whole heap block at its start, otherwise the
// smallest thing that covers it.
export function locate(step, names, address) {
  if (!address) return null;
  const covering = places(step, names).filter((p) => p.at <= address && address < p.at + Math.max(1, p.size));
  return covering.find((p) => p.whole && p.at === address) ?? covering.sort((a, b) => a.size - b.size || b.at - a.at)[0] ?? null;
}

// A pointer may rest one past the end of an array; that is allowed, not lost.
export function pastEnd(step, names, address) {
  return places(step, names).filter((p) => p.value?.kind === "array" && p.at + p.size === address).sort((a, b) => b.size - a.size)[0] ?? null;
}
