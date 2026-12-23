import assert from "node:assert/strict";
import { existsSync, globSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { test } from "node:test";

const read = (path) => readFileSync(path, "utf8");

test("contributor docs link to files in this checkout and current npm commands", () => {
  const scripts = JSON.parse(read("package.json")).scripts;
  const problems = [];
  for (const path of globSync(["*.md", "{docs,lab,knowledge,site}/**/*.md"])) {
    if (path.endsWith("-HANDOFF.md")) continue;
    const source = read(path);
    for (const [, command] of source.matchAll(/npm run ([\w:-]+)/g))
      if (!Object.hasOwn(scripts, command))
        problems.push(path + " → npm run " + command);
    const prose = source.replace(/^```[^\n]*\n[\s\S]*?^```\s*$/gm, "");
    for (const [, target] of prose.matchAll(/\]\(([^\s)]+)\)/g)) {
      if (/^(?:[a-z]+:|#|\/)/i.test(target)) continue;
      const file = resolve(dirname(path), target.split("#")[0]);
      if (!existsSync(file)) problems.push(path + " → " + target);
    }
  }
  assert.deepEqual(problems, []);
});

test("the public preview pins the manual and every Rust runtime file", () => {
  const files = JSON.parse(read("lab/runtime.json"));
  for (const path of [
    "_astro/oser-man-6-21-r3.js",
    "rust/rustc-v7.wasm",
    "rust/sysroot-v7.bundle",
    ...[
      "analyzer.js",
      "engine.bin",
      "alloc.bin",
      "core.bin",
      "std.bin",
      "LICENSE-APACHE.txt",
      "LICENSE-MIT.txt",
    ].map((name) => "rust/analyzer-v1/" + name),
  ])
    assert.match(files[path], /^[a-f0-9]{64}$/, path);
});
