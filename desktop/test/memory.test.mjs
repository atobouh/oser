// What the Lab says about each line, on a small hand-written recording.
import assert from "node:assert/strict";
import { test } from "node:test";
import { build } from "esbuild";

const bundle = await build({
  stdin: { contents: `export { changes } from "./src/trace.js"; export { blockNames, locate, pastEnd } from "./src/memory-model.js";`, resolveDir: "." },
  bundle: true, format: "esm", write: false, loader: { ".json": "json", ".c": "text" },
});
const { changes, blockNames, locate, pastEnd } = await import(`data:text/javascript,${encodeURIComponent(bundle.outputFiles[0].text)}`);

const int = (at, n) => ({ kind: "number", n, at, size: 4 });
const ptr = (at, to) => ({ kind: "pointer", to, at, size: 8 });
const step = (line, variables, heap = []) => ({ line, output: "", heap, stack: [{ function: "main", line, variables: variables.map(([name, value]) => ({ name, value })) }] });

test("writing through a pointer is told as what it changed", () => {
  const trace = {
    source: ["int x = 42;", "int *p = &x;", "*p = 100;", "return 0;"],
    steps: [
      step(1, []),
      step(2, [["x", int(1000, 42)]]),
      step(3, [["x", int(1000, 42)], ["p", ptr(1008, 1000)]]),
      step(4, [["x", int(1000, 100)], ["p", ptr(1008, 1000)]]),
    ],
  };
  assert.deepEqual([1, 2, 3].map((i) => changes(trace, i).story), ["x now holds 42.", "p now points at x.", "Followed p and changed x from 42 to 100."]);
});

test("an address is found in the stack, in a heap block, and just past an array", () => {
  const marks = { kind: "array", at: 2000, size: 8, items: [int(2000, 3), int(2004, 1)] };
  const now = step(1, [["marks", marks]], [{ address: 9000, size: 8, value: { kind: "array", at: 9000, size: 8, items: [int(9000, 0), int(9004, 0)] } }]);
  const names = blockNames({ steps: [now] });
  assert.equal(locate(now, names, 2004).name, "marks[1]");
  assert.equal(locate(now, names, 9000).name, "block 1");
  assert.equal(locate(now, names, 9004).name, "block 1[1]");
  assert.equal(locate(now, names, 2008), null);
  assert.equal(pastEnd(now, names, 2008).name, "marks");
});

test("a variable left unset is not announced", () => {
  const trace = { source: ["int inside = 0, c;", "return 0;"], steps: [step(1, []), step(2, [["inside", int(1000, 0)], ["c", int(1004, 32767)]])] };
  assert.equal(changes(trace, 1).story, "inside now holds 0.");
});

test("the first store into a new block is not a change from its leftovers", () => {
  const node = (n) => [{ address: 9000, size: 4, value: int(9000, n) }];
  const n = ["n", ptr(1000, 9000)];
  const trace = {
    source: ["int *n = malloc(sizeof *n);", "*n = 10;", "*n = 11;", "return 0;"],
    steps: [step(1, []), step(2, [n], node(-1163005939)), step(3, [n], node(10)), step(4, [n], node(11))],
  };
  assert.deepEqual([2, 3].map((i) => changes(trace, i).story), ["Followed n and set block 1 to 10.", "Followed n and changed block 1 from 10 to 11."]);
});
