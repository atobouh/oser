import { test } from "node:test";
import assert from "node:assert/strict";
import "fake-indexeddb/auto";
import { readFileSync } from "node:fs";
import { parseArgs } from "../src/ide/editor/arguments.ts";
import { suite, verdict } from "../src/ide/workshop/cases.js";
import { findExercise, snippet } from "../src/ide/workshop/links.js";
import { records } from "../src/ide/workshop/store.js";
import { search } from "../src/ide/workshop/search.js";
import {
  decode,
  display,
  demo,
  instrument,
} from "../src/ide/workshop/trace.js";
import { compare, restore } from "../src/ide/workshop/versions.js";

const { pages } = JSON.parse(readFileSync("dist/lab.json", "utf8"));
const catalog = {
  pages,
  ordered: Object.keys(pages).filter((path) => pages[path].thread),
};

test("all seven Unix command suites match current exercise routes", () => {
  const combined = suite("/unix/command-suite/");
  assert.equal(combined.length, 7);
  for (const item of combined) {
    const [command, ...args] = parseArgs(item.args);
    const route = "/unix/" + command + "/";
    assert.ok(pages[route]?.thread);
    assert.ok(
      suite(route).some(
        (test) =>
          JSON.stringify(parseArgs(test.args)) === JSON.stringify(args) &&
          test.stdout === item.stdout,
      ),
    );
  }
  assert.deepEqual(suite("/unix/tests/"), []);
  for (const test of suite("/unix/echo/")) {
    assert.equal(test.stdout, parseArgs(test.args).join(" ") + "\n");
    assert.equal(
      verdict(test, { ...test, stdout: test.stdout.slice(0, -1) }),
      false,
    );
    assert.equal(verdict(test, { ...test, stderr: "diagnostic" }), false);
    assert.equal(verdict(test, { ...test, code: 1 }), false);
  }
  const cp = suite("/unix/cp/").at(-1);
  assert.equal(verdict(cp, { ...cp, file: null }), false);
  assert.equal(verdict(cp, { ...cp, file: cp.files["source.txt"] }), true);
});

test("search ranks exercises by exact slug, filters by kind and accepts skipped letters", () => {
  const rows = [
    { kind: "Man", title: "echo(1)", detail: "" },
    {
      kind: "Exercise",
      title: "Implement echo",
      slug: "echo",
      detail: "/unix/echo/",
    },
    { kind: "Command", title: "Memory visualizer", detail: "" },
    { kind: "Note", title: "Notes", detail: "", keywords: "word count" },
  ];
  assert.equal(search(rows, "echo")[0], rows[1]);
  assert.deepEqual(search(rows, "ECHO", "Man"), [rows[0]]);
  assert.deepEqual(search(rows, "memviz"), [rows[2]]);
  assert.deepEqual(search(rows, "word count"), [rows[3]]);
});

test("C probes respect shadowing, initialization, argument evaluation and literal text", () => {
  assert.throws(() => instrument("int answer;"), /main/);
  const source = instrument(
    'int main(void){int n; n = 1; {int n=2; n++;} char *p=malloc(n++); free(p); puts("free(p)"); return n;}',
  ).split('#line 1 "main.c"')[1];
  assert.doesNotMatch(
    source.slice(0, source.indexOf("n = 1")),
    /ws_value\("n"/,
  );
  assert.match(source, /n = 1;.*ws_value\("n"/);
  assert.equal(source.match(/ws_malloc\(n\+\+\)/g).length, 1);
  assert.equal(source.match(/ws_free\(p\)/g).length, 1);
  assert.ok(source.includes('puts("free(p)")'));
  assert.match(instrument(demo), /ws_calloc\(2, sizeof \*items\)/);
});

test("Wasm trace decoding preserves stderr and identifies live and freed pointer targets", () => {
  const trace = [
    "L|2",
    "V|count|int|48|4|07000000",
    "V|alias|int*|64|4|30000000",
    "V|@|heap|96|8|070000000c000000",
    "V|p|int*|80|4|64000000",
    "L|3",
    "V|@|freed|96|8|",
    "V|p|int*|80|4|60000000",
    "L|4",
    "V|p|int*|80|4|00000000",
  ]
    .map((x) => "\x1e" + x + "\x1f")
    .join("");
  const { frames, errors } = decode("keep\n" + trace);
  assert.equal(errors, "keep\n");
  assert.equal(frames[0].locals[1].target, "count");
  assert.equal(frames[0].locals[2].target, "heap + 4 · 12");
  assert.equal(frames[1].locals[0].target, "freed");
  assert.equal(frames[2].locals[0].value, "NULL");
  assert.equal(display("int", "ffffffff"), "-1");
  assert.equal(display("unsigned int", "ffffffff"), "4294967295");
  assert.equal(display("float", "0000803f"), "1");
});

test("snapshots and cases are isolated by device account, exercise and language", async () => {
  const open = (userId = "", thread = "unix", lang = "c", kind = "snapshots") =>
    records({ storage: { userId }, page: { thread }, editor: { lang } }, kind);
  const db = open();
  const item = await db.add({ name: "v1", source: "hello" });
  assert.deepEqual(await open().list(), [item]);
  for (const other of [
    open("other"),
    open("", "os"),
    open("", "unix", "cpp"),
    open("", "unix", "c", "cases"),
  ])
    assert.deepEqual(await other.list(), []);
  await db.remove(item.id);
  assert.deepEqual(await db.list(), []);
});

test("restoring a snapshot must save a fallback before replacing the draft", async () => {
  const editor = {
    source: "today",
    editingLesson: true,
    replaceSource(text) {
      this.source = text;
    },
  };
  const target = { source: "yesterday", name: "First pass" };
  await assert.rejects(
    restore(
      {
        async add() {
          throw Error("full");
        },
      },
      editor,
      target,
    ),
    /full/,
  );
  assert.equal(editor.source, "today");
  const backup = await restore(
    {
      async add(data) {
        return data;
      },
    },
    editor,
    target,
  );
  assert.equal(backup.source, "today");
  assert.equal(editor.source, "yesterday");
  assert.deepEqual(
    compare("a\nb\n", "a\nc\n").map((row) => [row.from, row.to]),
    [
      [1, 1],
      [2, ""],
      ["", 2],
    ],
  );
});

test("changing exercises during a snapshot backup cannot replace another draft", async () => {
  let active = "echo";
  const db = {
    async add(data) {
      active = "cat";
      return data;
    },
  };
  const editor = {
    editingLesson: true,
    source: "same starter",
    replaceSource() {
      assert.fail("replaced a different exercise");
    },
  };
  await assert.rejects(
    restore(
      db,
      editor,
      { name: "v1", source: "old draft" },
      () => active === "echo",
    ),
    /draft changed/,
  );
});

test("note links accept titles, stable IDs and paths, and snippets preserve nested fences", () => {
  const page = pages["/unix/echo/"];
  for (const ref of ["unix/echo", "/unix/echo/", page.title, page.thread]) {
    assert.equal(findExercise(catalog, ref), "/unix/echo/");
  }
  assert.equal(findExercise(catalog, "not-a-real-lesson"), undefined);
  const ticks = "\x60".repeat(3);
  const code = 'puts("' + ticks + '");';
  assert.equal(
    snippet(code, "c"),
    "\n" + ticks + "\x60c\n" + code + "\n" + ticks + "\x60\n",
  );
});

test("project examples in the reader also run as independent Workshop cases", () => {
  const projects = new Set();
  for (const [route, page] of Object.entries(pages)) {
    if (!page.checks) continue;
    projects.add(page.project);
    const rows = suite(route, page.checks);
    const lesson = readFileSync("dist" + route + "index.html", "utf8");
    assert.ok(page.thread && page.checks.length > 0);
    assert.ok(page.body.includes('id="workshop-tests"'));
    for (const item of page.checks) {
      const match = rows.find((row) => row.name === item.name);
      assert.equal(match.stdin, item.stdin);
      assert.ok(lesson.includes(item.name) && page.body.includes(item.name));
      assert.ok(verdict(match, { stdout: item.stdout, stderr: "", code: 0 }));
      assert.equal(
        verdict(match, { stdout: item.stdout.trimEnd(), stderr: "", code: 0 }),
        false,
      );
    }
  }
  for (const project of [
    "cpu",
    "linker",
    "pipeline",
    "interpreter",
    "bytecode",
    "collector",
    "bplus",
    "query",
    "transactions",
  ])
    assert.ok(projects.has("/" + project + "/"), project);
});
