// Optional contributor preview. Only use the reviewed production assets. No
// credentials, Cloudflare account, compiler source tree or build SDK required.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { get } from "node:https";
import { dirname } from "node:path";
import { createBrotliDecompress, createGunzip } from "node:zlib";
import { deployed } from "./core.mjs";
import files from "./runtime.json" with { type: "json" };

const pins = {
  ...files,
  "playground.js": deployed.js,
  "playground.wasm": deployed.wasm,
};
const cache = "node_modules/.cache/oser-workshop";
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");

async function download(path) {
  // Rust is precompressed on disk. Keep its Brotli bytes for the local server.
  const packed = /^rust\/(rustc-|sysroot-)/.test(path);
  const res = await new Promise((resolve, reject) => {
    get(
      "https://oser.cc/" + path,
      {
        headers: { "Accept-Encoding": packed ? "br" : "gzip, br" },
        signal: AbortSignal.timeout(90000),
      },
      resolve,
    ).on("error", reject);
  });
  const encoding = res.headers["content-encoding"];
  if (res.statusCode !== 200 || (packed && encoding !== "br")) {
    res.destroy();
    throw Error(
      "Could not retrieve " +
        path +
        " from oser.cc (HTTP " +
        res.statusCode +
        ").",
    );
  }
  const decoder =
    !packed &&
    (encoding === "gzip"
      ? createGunzip()
      : encoding === "br"
        ? createBrotliDecompress()
        : null);
  const stream = decoder
    ? res.on("error", (e) => decoder.destroy(e)).pipe(decoder)
    : res;
  const chunks = [];
  let size = 0;
  for await (const chunk of stream) {
    size += chunk.length;
    if (size > 48 * 1024 * 1024) {
      res.destroy();
      throw Error("Unexpected size for " + path);
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

export async function prepareRuntime(offline = false) {
  if (!existsSync("dist/split/unix/echo/index.html"))
    throw Error("Build Workshop pages before preparing runtime assets.");
  mkdirSync(cache, { recursive: true });
  for (const [path, hash] of Object.entries(pins)) {
    if (
      !/^[a-zA-Z0-9_./-]+$/.test(path) ||
      path.includes("..") ||
      path.startsWith("/") ||
      !/^[a-f0-9]{64}$/.test(hash)
    )
      throw Error("Invalid runtime entry.");
    const target = "dist/" + path;
    const cached = cache + "/" + hash;
    let bytes = existsSync(cached) ? readFileSync(cached) : null;
    if (!bytes || digest(bytes) !== hash) {
      if (offline) throw Error("No verified local copy of " + path);
      console.log("Getting " + path + " from oser.cc");
      bytes = await download(path);
      if (digest(bytes) !== hash)
        throw Error(
          "Cannot verify " +
            path +
            ". Check out the matching OSER release and try again.",
        );
      writeFileSync(cached, bytes);
    }
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, bytes);
  }
  await import("./pdf-assets.mjs");
}

if (import.meta.main) await prepareRuntime(process.argv.includes("--offline"));
