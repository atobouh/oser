import { createHash } from "node:crypto";
import {
  cpSync,
  existsSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { deployed, verifyPair } from "./core.mjs";
import { gzipSync } from "node:zlib";

const read = (path) => readFileSync(path, "utf8");
const production = process.argv[2] === "--production";
if (process.argv.length !== (production ? 3 : 2))
  throw Error("Usage: node lab/stage.mjs [--production]");
const folder =
  "node_modules/.cache/" + (production ? "ide-production" : "ide-stage");
const configPath = production
  ? "worker/wrangler.ide.production.json"
  : "worker/wrangler.ide.json";
rmSync(configPath, { force: true });
const pages = [
  read("dist/split/unix/echo/index.html"),
  read("dist/unix/echo/index.html"),
];
if (!existsSync("dist/rust/analyzer-v1/analyzer.js"))
  throw Error("Run npm run lab:build first.");
const original = readFileSync("dist/playground.wasm");
verifyPair(
  { js: readFileSync("dist/playground.js"), wasm: original },
  deployed,
);
const config = JSON.parse(read("worker/wrangler.jsonc"));
const { assets } = config.env.staging;
if (production) {
  const live = config.env.production;
  if (
    live.vars.APP_ORIGIN !== "https://oser.cc" ||
    live.name !== "systems-engineering-roadmap" ||
    live.d1_databases[0].database_name !== "ser-learning-production" ||
    live.d1_databases[0].database_id ===
      config.env.staging.d1_databases[0].database_id
  )
    throw Error("Unexpected production target.");
  live.assets = assets;
  live.routes = [{ pattern: "oser.cc/*", zone_name: "oser.cc" }];
  delete config.env.staging;
} else {
  delete config.env.production;
}
assets.directory = "../" + folder;
assets.run_worker_first.push(
  "/playground.wasm",
  "/rust/rustc-v7.wasm",
  "/rust/sysroot-v7.bundle",
  // Storage parts are private to the toolchain handler.
  "/compiler-a.bin",
  "/compiler-b.bin",
  "/rust/rustc-v7.wasm.bin",
  "/rust/sysroot-v7.bundle.bin",
);

rmSync(folder, { recursive: true, force: true });
cpSync("dist", folder, {
  recursive: true,
  filter: (path) => path !== "dist/playground.wasm",
});
// Static assets have a 25 MiB per-file limit. Serve one contiguous gzip stream.
const packed = gzipSync(original, { level: 6 });
const middle = Math.ceil(packed.length / 2);
if (middle > 25 * 1024 * 1024)
  throw Error("Compiler chunks exceed the static asset limit.");
writeFileSync(folder + "/compiler-a.bin", packed.subarray(0, middle));
writeFileSync(folder + "/compiler-b.bin", packed.subarray(middle));
for (const file of ["rustc-v7.wasm", "sysroot-v7.bundle"]) {
  const path = folder + "/rust/" + file;
  renameSync(path, path + ".bin");
}
// Both the client-only Workshop and the hydrated docs tree have an Astro bootstrap.
const hashes = new Set(
  pages
    .flatMap((page) => [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)])
    .map(
      ([, body]) =>
        "'sha256-" + createHash("sha256").update(body).digest("base64") + "'",
    ),
);
const headers = read("dist/_headers").trimEnd();
// Cloudflare injects the beacon at the edge, sometimes with a version suffix.
// Reports go to /cdn-cgi/rum on the same origin. Keep staging analytics-free.
const scripts = ["'self'", "'wasm-unsafe-eval'", ...hashes];
if (production) {
  const beacon = "https://static.cloudflareinsights.com/beacon.min.js";
  scripts.push(beacon, beacon + "/");
}
const policy = [
  "script-src " + scripts.join(" "),
  "style-src 'self' 'unsafe-inline'",
  "worker-src 'self' blob:",
  "img-src 'self' data: blob:",
];
writeFileSync(
  folder + "/_headers",
  headers +
    "; " +
    policy.join("; ") +
    `
  Strict-Transport-Security: max-age=86400
  Cross-Origin-Opener-Policy: same-origin
  Cross-Origin-Embedder-Policy: require-corp
  Cross-Origin-Resource-Policy: same-origin${production ? "" : "\n  X-Robots-Tag: noindex"}
/compiler-a.bin
  X-Wasm-Size: ${original.length}
/rust/analyzer-v1/*
  Cache-Control: public, max-age=31536000, immutable
`,
);
writeFileSync(configPath, JSON.stringify(config, null, 2) + "\n");
console.log("IDE assets ready", {
  configPath,
  wasm: original.length,
  gzip: packed.length,
});
