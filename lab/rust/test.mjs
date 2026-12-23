import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { brotliDecompressSync } from "node:zlib";
import * as wasi from "@bjorn3/browser_wasi_shim";
import { createEngine } from "./engine.js";
const asset = (name) =>
  brotliDecompressSync(
    readFileSync(new URL("../../dist/rust/" + name, import.meta.url)),
  );
const run = createEngine(
  wasi,
  await WebAssembly.compile(asset("rustc-v7.wasm")),
  asset("sysroot-v7.bundle"),
);
test("compiles and runs a Rust program with arguments and files", async () => {
  let output = "";
  const res = await run(
    {
      source: `fn main() {
    let n = std::env::args().nth(1).unwrap();
    let value = std::fs::read_to_string("seed").unwrap();
    println!("{} {}",value,n);
    std::fs::write("answer", n).unwrap();
  }`,
      args: ["42"],
      files: [["seed", new TextEncoder().encode("Count")]],
    },
    (e) => (output += e.text || ""),
  );
  assert.equal(res.code, 0, output);
  assert.equal(output, "Count 42\n");
  assert.equal(
    new TextDecoder().decode(new Map(res.files).get("answer")),
    "42",
  );
});
test("check returns inline diagnostics and does not run the program", async () => {
  let output = "";
  const res = await run(
    { source: 'fn main() { let n: i32 = "no"; }', compileOnly: true },
    (e) => (output += e.text || ""),
  );
  assert.notEqual(res.code, 0);
  assert.match(output, /main\.rs:1:\d+: error: mismatched types/);
  const ok = await run(
    { source: 'fn main() { panic!("must not run"); }', compileOnly: true },
    () => {},
  );
  assert.equal(ok.code, 0);
});

test("Rust can read several lines and finish on EOF", async () => {
  const lines = ["one two\n", "three\n"];
  let output = "";
  const result = await run(
    {
      source: `use std::io::BufRead;
    fn main() {
        let count: usize = std::io::stdin().lock().lines()
            .map(|s| s.unwrap().split_whitespace().count()).sum();
        println!("{count}");
    }`,
      read: () => new TextEncoder().encode(lines.shift() || ""),
    },
    (event) => (output += event.text || ""),
  );
  assert.equal(result.code, 0, output);
  assert.equal(output, "3\n");
});

test("language practice runs borrowing, hash maps and fallible parsing", async () => {
  let output = "";
  const result = await run(
    {
      source: `use std::collections::HashMap;
    fn longest(s: &str) -> Option<&str> {
        s.split_whitespace().rev().max_by_key(|w| w.chars().count())
    }
    fn main() {
        let mut map = HashMap::new();
        for name in "pear apple pear".split_whitespace() {
            *map.entry(name).or_insert(0) += 1;
        }
        let amount = "12".parse::<i32>().unwrap().checked_add(-5).unwrap();
        println!("{} {} {}",longest("red gold blue").unwrap(),map["pear"],amount);
    }`,
    },
    (event) => (output += event.text || ""),
  );
  assert.equal(result.code, 0, output);
  assert.equal(output, "gold 2 7\n");
});
