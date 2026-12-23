// Stage only the runtime artifacts for a local preview. The Astro build
// contains the UI and the editor, and doesn't need the original HTML file.
import { cpSync, copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import "./pdf-assets.mjs";
import { workshopCore } from "./core.mjs";

const { js, wasm } = workshopCore();
writeFileSync("dist/playground.js", js);
writeFileSync("dist/playground.wasm", wasm);
mkdirSync("dist/rust", { recursive: true });
copyFileSync(
  "node_modules/.cache/oser-rust/rustc.wasm.br",
  "dist/rust/rustc-v7.wasm",
);
copyFileSync(
  "node_modules/.cache/oser-rust/sysroot-wasip1.bundle.br",
  "dist/rust/sysroot-v7.bundle",
);

cpSync("node_modules/.cache/oser-ra-v1", "dist/rust/analyzer-v1", {
  recursive: true,
});
