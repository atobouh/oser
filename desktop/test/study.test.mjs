import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { lessons } from "../lessons.mjs";
import { suite, verdict } from "../../src/ide/workshop/cases.js";
import { addCards, due, grade } from "../src/study/review.js";

const require = createRequire(import.meta.url);
const runner = require("../runner.cjs");
const makeStore = require("../store.cjs");

test("every Foundation lesson parses with concepts and answered questions", () => {
  const all = lessons().flatMap((p) => p.exercises);
  assert.equal(all.length, 74);
  for (const e of all) {
    assert.ok(e.title && e.intro.includes("Description"), e.id);
    assert.ok(e.concepts.length, `${e.id} has no concepts`);
    for (const c of e.concepts) {
      assert.ok(c.questions.length, `${e.id} ${c.name} has no questions`);
      assert.ok(c.text, `${e.id} ${c.name} has no text`);
    }
  }
});

const ECHO = `#include <stdio.h>
int main(int argc, char **argv) {
    for (int i = 1; i < argc; i++) {
        if (i > 1) putchar(' ');
        fputs(argv[i], stdout);
    }
    putchar('\\n');
    return 0;
}
`;
const split = (c) => ({ ...c, args: c.args ? (c.args.match(/"[^"]*"|\S+/g) ?? []).map((a) => a.replace(/"/g, "")) : [] });
const passes = async (source, cases) => (await runner.run(source, "c", cases.map(split))).results.map((r, i) => verdict(cases[i], r));

test("a correct echo passes the Workshop cases and a wrong one does not", async () => {
  const cases = suite("/unix/echo/");
  assert.deepEqual(await passes(ECHO, cases), cases.map(() => true));
  const skipsEmpty = ECHO.replace("if (i > 1)", "if (argv[i][0] == '\\0') continue;\n        if (i > 1)");
  assert.deepEqual(await passes(skipsEmpty, cases), [true, true, true, false, true]);
});

test("compile errors, endless loops and crashes are reported", async () => {
  const broken = await runner.run("int main(void) { return x; }", "c", [{ args: [], stdin: "" }]);
  assert.equal(broken.compiled.ok, false);
  const loop = await runner.run("int main(void) { for (;;) {} }", "c", [{ args: [], stdin: "" }]);
  assert.equal(loop.results[0].stopped, "timeout");
  const crash = await runner.run("int main(void) { volatile int *p = 0; return *p; }", "c", [{ args: [], stdin: "" }]);
  assert.equal(crash.results[0].signal, "SIGSEGV");
});

test("code and progress survive a restart and reject bad ids", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "oser-store-"));
  try {
    const store = makeStore(dir);
    store.saveCode("unix-1", "c", "int x;");
    store.saveProgress({ ...store.load(), last: "unix-1" });
    assert.equal(makeStore(dir).readCode("unix-1", "c"), "int x;");
    assert.equal(makeStore(dir).load().last, "unix-1");
    assert.throws(() => store.saveCode("../x", "c", ""));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("review spaces out what you know and brings back what you miss", () => {
  const cards = {};
  assert.equal(addCards(cards, ["a", "b"], "2026-03-01"), 2);
  assert.equal(addCards(cards, ["a"], "2026-03-09"), 0);
  cards.a = grade(cards.a, true, "2026-03-01");
  assert.equal(cards.a.due, "2026-03-02");
  cards.a = grade(cards.a, true, "2026-03-02");
  assert.equal(cards.a.due, "2026-03-05");
  assert.deepEqual(due(cards, "2026-03-04"), ["b"]);
  assert.deepEqual(grade(cards.a, false, "2026-03-05"), { box: 0, due: "2026-03-06" });
});
