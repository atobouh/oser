// Weblings pins these two assets in artifacts.lock. Only the WASI bundle
// and compiler are needed. Keep downloaded artifacts out of the site build.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { brotliCompressSync, constants, zstdDecompressSync } from "node:zlib";
import { fileURLToPath } from "node:url";

const dir = fileURLToPath(
  new URL("../../node_modules/.cache/oser-rust/", import.meta.url),
);
mkdirSync(dir, { recursive: true });
const release =
  "https://github.com/AngelOnFira/wasm-rustc/releases/download/artifacts-test-7/";
for (const [archive, file, hash] of [
  [
    "rustc-wasm.tar.zst",
    "rustc.wasm",
    "a96f6d53afff3c95d6387def27f6ddb53a02575679dc6c981d60797c32dcd022",
  ],
  [
    "wasip1-sysroot.tar.zst",
    "sysroot-wasip1.bundle",
    "4eedff7b0cd4330bfe226734b67751a97fac5572ac55392e93f9d3e4886a277d",
  ],
]) {
  const target = dir + file + ".br";
  const fingerprint = hash + "-br11-24";
  if (
    existsSync(target) &&
    existsSync(target + ".sha256") &&
    readFileSync(target + ".sha256", "utf8") === fingerprint
  )
    continue;
  const path = dir + archive;
  const digest = () =>
    createHash("sha256").update(readFileSync(path)).digest("hex");
  if (!existsSync(path) || digest() !== hash) {
    execFileSync("curl", [
      "-fsSL",
      "--retry",
      "2",
      "--max-time",
      "180",
      release + archive,
      "-o",
      path,
    ]);
    if (digest() !== hash)
      throw new Error("Invalid Rust archive digest for " + archive);
  }
  const bytes = execFileSync("tar", ["-xOf", "-", "rustc/" + file], {
    input: zstdDecompressSync(readFileSync(path)),
    maxBuffer: 128 * 1024 * 1024,
  });
  console.log(
    "Compressing " +
      file +
      " for the first launch. This can take a few minutes.",
  );
  const compressed = brotliCompressSync(bytes, {
    params: {
      [constants.BROTLI_PARAM_QUALITY]: 11,
      [constants.BROTLI_PARAM_LGWIN]: 24,
    },
  });
  writeFileSync(target, compressed);
  writeFileSync(target + ".sha256", fingerprint);
  console.log(file, bytes.length, "bytes,", compressed.length, "bytes Brotli");
}
