// The public preview changes independently. Only an explicitly reviewed
// bridge/compiler pair may be used for the Workshop release candidate.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const candidate = {
  build: "27a99968-a12e-4f92-a0fb-f9ff66550672",
  js: "da547b77c1defdd55fd5051267276b5347d88919cc29e8fe9cd49c931b61bc7c",
  wasm: "9fad6eb8ffd2b277d5fbd6d0e2c16072985538bb92033700f988dccf3a9eccfe",
};
export const deployed = {
  ...candidate,
  js: "fd3a4b34dd5e7a0a1144bbeb8e5b2398a7b8bc1048e713a7fde37aba5313f609",
};
const directory = join(".study", "core", candidate.build);

export function verifyPair(pair, pin = candidate) {
  for (const key of ["js", "wasm"]) {
    if (
      !Buffer.isBuffer(pair[key]) ||
      createHash("sha256").update(pair[key]).digest("hex") !== pin[key]
    )
      throw Error("CORE " + key + " does not match the reviewed build.");
  }
  return pair;
}

function readPair(root, wasm = "playground.wasm") {
  return {
    js: readFileSync(join(root, "playground.js")),
    wasm: readFileSync(join(root, wasm)),
  };
}

// Firefox can raise messageerror when the sending port closes before a
// shared Clang module arrives. The receiving worker already closes its end.
// Keep the reviewed input intact and retire this workaround when CORE does.
export function firefoxBridge(js) {
  const source = js.toString("utf8");
  const start = source.indexOf("  async #provideClang(port) {");
  const end = source.indexOf("\n  }", start);
  const method = source.slice(start, end);
  const cleanup = "    } finally {\n      port.close();\n    }";
  if (start < 0 || end < 0 || !method.endsWith(cleanup))
    throw Error("Recheck the Firefox Clang workaround for this CORE build.");
  const fixed = method.slice(0, -cleanup.length).replace(
    "      port.postMessage({result:await task});",
    `      // The receiving worker closes its port after reading the reply. Closing
      // here can make Firefox reject the shared Clang resources with messageerror.
      port.postMessage({result:await task});`,
  );
  return Buffer.from(
    source.slice(0, start) + fixed + "    }" + source.slice(end),
  );
}

export function workshopCore(version = process.env.OSER_CORE || "candidate") {
  if (version === "original")
    return readPair(process.env.IDE_COMPILER || "../IDE Compiler", "09815c72");
  if (version !== "candidate") throw Error("Unknown OSER_CORE selection.");
  const { js, wasm } = verifyPair(readPair(directory));
  return verifyPair({ js: firefoxBridge(js), wasm }, deployed);
}

if (import.meta.main) {
  const { retainedFiles } = await import("./intake/compare.mjs");
  const files = await retainedFiles(process.argv[2]);
  const pair = {};
  for (const { kind, data } of files) {
    if (kind === "html") continue;
    if (pair[kind]) throw Error("Expected a single runtime pair.");
    pair[kind] = data;
  }
  verifyPair(pair);
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  for (const key of ["js", "wasm"])
    writeFileSync(join(directory, "playground." + key), pair[key], {
      mode: 0o600,
    });
  console.log("Stored reviewed CORE locally", candidate.build);
}
