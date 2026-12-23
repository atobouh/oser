import { strict as assert } from "node:assert";
import { test } from "node:test";
import { gunzipSync } from "node:zlib";
import { readFileSync } from "node:fs";
import packed from "../../dist/_astro/oser-man-6-21-r3.js";
import { attachManual } from "../../src/ide/editor/manual.js";
import { manualReference } from "../../src/ide/manual.js";
import { manualPage } from "../workspaces.js";

const bytes = Buffer.from(packed, "base64");
const [index, pages] = JSON.parse(gunzipSync(bytes));
let reads = 0;
globalThis.caches = {
  async open() {
    return {
      async match() {
        reads++;
        return new Response(bytes);
      },
    };
  },
};

test("all packed names and aliases resolve offline from one cache read", async () => {
  for (const [key, target] of Object.entries(index)) {
    const dot = key.lastIndexOf(".");
    const page = await manualPage(key.slice(0, dot), key.slice(dot + 1));
    assert.equal(page.text, pages[target], key);
    assert(page.text.length > 100 && !page.text.includes("\b"), key);
  }
  assert.equal(reads, 1);
});

test("symbol lookup prefers C APIs and respects explicit sections", async () => {
  for (const [name, section, title] of [
    ["printf", undefined, "printf(3)"],
    ["printf", "1", "printf(1)"],
    ["exit", undefined, "exit(3)"],
    ["exit", "2", "exit(2)"],
    ["read", undefined, "read(2)"],
    ["openat", "2", "openat(2)"],
    ["FILE", undefined, "FILE(3type)"],
    ["wc", "1", "wc(1)"],
    ["wc", "2", undefined],
    ["missing_manual_entry", undefined, undefined],
  ]) {
    assert.equal((await manualPage(name, section))?.title, title);
  }
  assert.match((await manualPage("openat")).text, /open and possibly create/);
  assert.match((await manualPage("credits")).text, /Linux man-pages/);
});

test("inline links point to other local pages at the printed section", async () => {
  const links = async (name, section) =>
    (await manualPage(name, section)).links.map(({ reference }) => reference);
  const printf = await links("printf", "3");
  assert(
    printf.includes("printf(1)") && printf.includes("feature_test_macros(7)"),
  );
  assert(!printf.includes("printf(3)"));
  assert((await links("strlen", "3")).includes("attributes(7)"));
  assert((await links("timespec", "3")).includes("time_t(3type)"));
  assert(!(await links("kqueue", "2")).includes("revoke(2)"));
  assert.deepEqual(await links("credits"), []);

  const visited = new Set();
  const targets = new Map();
  for (const [key, target] of Object.entries(index)) {
    if (visited.has(target)) continue;
    visited.add(target);
    const dot = key.lastIndexOf(".");
    const page = await manualPage(key.slice(0, dot), key.slice(dot + 1));
    for (const { index: offset, reference } of page.links) {
      assert(page.text.startsWith(reference, offset), key);
      if (!targets.has(reference)) {
        const [, name, section] = /^(.+)\((\d[a-z]*)\)$/.exec(reference);
        targets.set(reference, (await manualPage(name, section))?.text);
      }
      assert.ok(targets.get(reference), reference);
      assert.notEqual(targets.get(reference), page.text, reference);
    }
  }
});

test("roadmap manual links preserve the section and resolve offline", async () => {
  const catalog = JSON.parse(
    readFileSync(new URL("../../dist/lab.json", import.meta.url), "utf8"),
  );
  const references = new Set();
  for (const page of Object.values(catalog.pages)) {
    for (const [, href] of page.body.matchAll(/href="(https?:\/\/[^"]+)"/g)) {
      if (!/\/man[1-8]\/|\/manual\/cmake-buildsystem\.7\.html/.test(href))
        continue;
      const reference = manualReference(new URL(href));
      assert.ok(reference, href);
      references.add(reference);
    }
  }
  assert.ok(references.has("printf(3)") && references.has("read(2)"));
  for (const ref of references) {
    const [, name, section] = /^(.+)\((\d[a-z]*)\)$/.exec(ref);
    assert.equal((await manualPage(name, section))?.title, ref);
  }
});

test("roadmap and :Man share a registered tab through page history and close", async () => {
  const docTabs = new Map();
  const input = new EventTarget();
  const noop = () => {};
  let command, active;
  const session = {
    docTabs,
    CM: {
      defineMode: noop,
      Vim: { defineEx: (_name, _short, fn) => (command = fn) },
      Doc: class {
        posFromIndex(index) {
          return index;
        }
        markText() {}
        setCursor() {}
      },
      Pos: noop,
    },
    editor: {
      state: { vim: {} },
      on: noop,
      closeHint: noop,
      getInputField: () => input,
      getScrollInfo: () => ({ left: 0, top: 0 }),
      lineAtHeight: () => 0,
      heightAtLine: () => 0,
      getCursor: () => ({ line: 0, ch: 0 }),
      scrollIntoView: noop,
      scrollTo: noop,
    },
    wrapper: input,
    beginNavigation: () => () => true,
    hideHover: noop,
    hideSignature: noop,
    notify: assert.fail,
    get library() {
      return active;
    },
    activateDoc(tab) {
      assert.equal(docTabs.get(tab.id), tab);
      active = tab;
    },
    closeDoc(tab) {
      docTabs.delete(tab.id);
      active = null;
    },
  };
  const key = (key, ctrlKey = false) =>
    input.dispatchEvent(Object.assign(new Event("keydown"), { key, ctrlKey }));
  const { openManual } = attachManual(session);
  await openManual("printf(3)");
  const first = active;
  assert.equal(first.path, "printf(3)");
  active = null; // switch to the source buffer
  await openManual("printf(3)");
  assert.equal(active, first);
  await command(null, { argString: "1 printf" });
  assert.equal(active.path, "printf(1)");
  assert.equal(docTabs.size, 1);
  key("o", true);
  assert.equal(active.path, "printf(3)");
  assert.equal(active, first);
  key("q");
  assert.equal(docTabs.size, 0);
  assert.equal(active, null);
});

test("manual detection leaves examples and unrelated sites alone", () => {
  for (const href of [
    "https://man7.org/tlpi/code/online/dist/fileio/copy.c.html",
    "https://example.org/linux/man-pages/man2/read.2.html",
    "https://man7.org/linux/man-pages/man3/read.2.html",
  ])
    assert.equal(manualReference(new URL(href)), undefined);
});
