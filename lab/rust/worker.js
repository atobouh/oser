import * as wasi from "@bjorn3/browser_wasi_shim";
import { createEngine } from "./engine.js";

// The browser caches these versioned responses. A worker stays warm between
// edits and can be terminated directly, including while user code loops.
async function load() {
  const [compiler, libraries] = await Promise.all([
    WebAssembly.compileStreaming(fetch("/rust/rustc-v7.wasm")),
    fetch("/rust/sysroot-v7.bundle").then(async (r) => {
      if (!r.ok) throw Error("Missing Rust libraries");
      return new Uint8Array(await r.arrayBuffer());
    }),
  ]);
  return createEngine(wasi, compiler, libraries);
}

function input(buffer) {
  const state = new Int32Array(buffer, 0, 1);
  const bytes = new Uint8Array(buffer, 4);
  let rest = new Uint8Array();
  return (size) => {
    if (!rest.length && size) {
      if (Atomics.load(state, 0) === 0) {
        postMessage({ type: "stdin" });
        Atomics.wait(state, 0, 0);
      }
      const length = Atomics.load(state, 0);
      if (length < 0) return rest;
      rest = bytes.slice(0, length);
      Atomics.store(state, 0, 0);
    }
    const result = rest.subarray(0, size);
    rest = rest.subarray(size);
    return result;
  };
}
let engine;
onmessage = async ({ data }) => {
  try {
    if (!engine) {
      postMessage({ type: "stage", name: "Loading Rust" });
      engine = await load();
    }
    let output = 0;
    const result = await engine(
      { ...data, read: data.input && input(data.input) },
      (event) => {
        output += event.text?.length || 0;
        if (output > 1024 * 1024)
          throw Error("Rust output limit reached (1 MiB).");
        if (event.text || event.type !== "output") postMessage(event);
      },
    );
    postMessage({ type: "done", result });
  } catch (e) {
    postMessage({ type: "error", message: e.message });
  }
};
