import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { rustQuery } from "./analyzer.js";
import init, { WorldState } from "../../dist/rust/analyzer-v1/analyzer.js";
const unpack = (name) =>
  gunzipSync(readFileSync("dist/rust/analyzer-v1/" + name + ".bin"));
test("rust-analyzer handles UTF-8, edits, standard library and local symbols", async () => {
  await init({ module_or_path: unpack("engine") });
  const libs = ["std", "core", "alloc"].map((name) => unpack(name).toString());
  const analyzer = new WorldState();
  let source =
    "/* 🔧 */ fn twice(n:i32)->i32 {n+n}\nfn main(){let café = twice(2); let mut v=Vec::new(); v.push(café);}";
  analyzer.init(source, ...libs);
  const query = (method, name, offset = 1) =>
    rustQuery(analyzer, libs, method, source, {
      line: 1,
      character: source.split("\n")[1].indexOf(name) + offset,
    });
  assert.match(query("hover", "twice").contents.value, /twice\(n: i32\)/);
  assert.deepEqual(query("definition", "twice").range.start, {
    line: 0,
    character: source.indexOf("twice"),
  });
  assert.match(query("signatureHelp", "twice", 6).signatures[0].label, /twice/);
  assert.ok(query("completion", "push").some((i) => i.label === "push"));
  assert.match(query("definition", "push").source, /pub fn push/);
  source = source.replaceAll("twice", "double");
  analyzer.replace_source(source);
  assert.match(query("hover", "double").contents.value, /double/);
  analyzer.free();
});
