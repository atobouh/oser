// Exercise titles are read from the curriculum when the app is built.
import TITLES from "./titles.json";
export { TITLES };

// The Foundation track, in order. `n` is the number of exercise files in the repository.
export const PROJECTS = [
  { id: "unix", name: "Unix commands", n: 9 },
  { id: "text", name: "Text parsing", n: 6 },
  { id: "lru", name: "LRU cache", n: 5 },
  { id: "shell", name: "Unix shell", n: 10 },
  { id: "alloc", name: "Memory allocator", n: 6 },
  { id: "vm", name: "Virtual memory", n: 8 },
  { id: "broker", name: "Message broker", n: 5 },
  { id: "records", name: "Binary records", n: 8 },
  { id: "search", name: "Parallel search", n: 10 },
  { id: "tcp", name: "TCP server", n: 7 },
];

export function levelsFor(done) {
  let left = done;
  return PROJECTS.map((p) => {
    const d = Math.max(0, Math.min(p.n, left));
    left -= p.n;
    // A started project is half-painted; a finished one is fully alive.
    const level = d === 0 ? 0 : d === p.n ? 1 : 0.35 + (0.5 * d) / p.n;
    return { done: d, total: p.n, level };
  });
}
