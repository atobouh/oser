import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { test } from "node:test";
import { parseArgs } from "../src/ide/editor/arguments.ts";
import { samples, examples } from "../src/ide/editor/examples.js";
import { openWorkspaces, starters } from "./workspaces.js";

const { tracks, pages, home } = JSON.parse(
  readFileSync("dist/lab.json", "utf8"),
);
const lessons = new Set(
  tracks.flatMap((t) => t.projects.flatMap((p) => p.lessons)),
);

test("every exercise has one static Astro entry per layout sharing the Svelte client", () => {
  const components = new Set();
  for (const route of lessons) {
    for (const layout of ["split", "guided", "tabs"]) {
      const html = readFileSync(
        "dist/" + layout + route + "index.html",
        "utf8",
      );
      const entry = html.match(
        /<astro-island [^>]*component-url="([^"]+)"/,
      )?.[1];
      assert.ok(entry && existsSync("dist" + entry), layout + route);
      assert.doesNotMatch(html, /directory\.html|\/lab\.js|\/pane\.js/);
      components.add(entry);
    }
  }
  assert.equal(components.size, 1);
});

test("the Svelte directory and exercise tree share every published project", () => {
  const listed = home.sections.flatMap((section) =>
    section.entries.filter((e) => e.kind === "project").map((e) => e.route),
  );
  assert.deepEqual(
    listed,
    tracks.flatMap((t) => t.projects.map((p) => p.route)),
  );
  const ids = new Set();
  for (const route of lessons) {
    const page = pages[route];
    assert.ok(page.thread && !ids.has(page.thread), route);
    ids.add(page.thread);
    assert.ok(pages[page.project], route);
    for (const section of ['id="description"', 'id="concepts-to-learn"'])
      assert.ok(page.body.includes(section), route);
    assert.match(page.body, /id="(example|expected-behavior)"/, route);
  }
});

test("all four languages keep their starters separate from scratch examples", () => {
  assert.deepEqual(Object.keys(samples).sort(), Object.keys(starters).sort());
  for (const [language, items] of Object.entries(samples)) {
    assert.ok(Object.keys(items).length > 0);
    for (const [name, source] of Object.entries(items)) {
      assert.equal(source, examples[language][name].source);
      assert.notEqual(source, starters[language], name);
    }
  }
});

test("arguments preserve quotes, escaped spaces and empty parameters without shell expansion", () => {
  assert.deepEqual(parseArgs('--count 4 "hello world" "" a\\ b $HOME'), [
    "--count",
    "4",
    "hello world",
    "",
    "a b",
    "$HOME",
  ]);
  assert.throws(() => parseArgs("'unfinished"), /single quote/);
});

test("if IndexedDB is unavailable, per-exercise drafts and notes remain independent in memory", async () => {
  const statuses = [];
  const storage = await openWorkspaces((s) => statuses.push(s.state));
  assert.equal(statuses.at(-1), "failed");
  const [a, b] = [...lessons].map((r) => pages[r].thread);
  const draft = { lang: "c", buffers: { c: { source: "int main() {}" } } };
  const files = [["data.txt", new Uint8Array([42])]];
  storage.saveProgram(a, draft);
  storage.saveFiles(a, files);
  storage.saveNote(a, { id: a, text: "first" });
  storage.saveNote(b, { id: b, text: "second" });
  assert.deepEqual(await storage.load(a), { program: draft, files });
  assert.deepEqual(await storage.load(b), { program: undefined, files: [] });
  storage.saveNote(a, undefined);
  assert.equal(storage.notes.has(a), false);
  assert.equal(storage.notes.get(b).text, "second");
});
