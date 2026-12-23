// Local, read-only comparison of a retained scan. Never import a downloaded
// script, instantiate a module, or print paths, private strings or exceptions.
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { readdir, readFile, stat } from "node:fs/promises";
import { parse, walkSync, ELEMENT_NODE } from "ultrahtml";
import { bridgeChanges } from "./inspect.mjs";

function parts(data) {
  const scripts = [],
    styles = [];
  walkSync(parse(data.toString("utf8")), (node) => {
    if (node.type !== ELEMENT_NODE) return;
    if (node.name === "script") scripts.push(node.children[0]?.value || "");
    if (node.name === "style") styles.push(node.children[0]?.value || "");
  });
  return { scripts, styles };
}

export function pageChanges(current, incoming) {
  const a = parts(current),
    b = parts(incoming);
  return {
    identical: current.equals(incoming),
    inlineScripts: b.scripts.length,
    changedScripts: b.scripts.filter((s) => !a.scripts.includes(s)).length,
    removedOrReplacedScripts: a.scripts.filter((s) => !b.scripts.includes(s))
      .length,
    stylesChanged: JSON.stringify(a.styles) !== JSON.stringify(b.styles),
  };
}

export async function wasmChanges(current, incoming) {
  if (current.equals(incoming)) return { identical: true };
  try {
    // Compile for format validation and descriptors only. No imports are
    // supplied and no startup or exported code can run.
    const [a, b] = await Promise.all(
      [current, incoming].map((bytes) => WebAssembly.compile(bytes)),
    );
    const result = {
      identical: false,
      valid: true,
      bytesDelta: incoming.length - current.length,
    };
    for (const key of ["imports", "exports"]) {
      const descriptors = (module) =>
        WebAssembly.Module[key](module)
          .map((d) => JSON.stringify(d))
          .sort();
      const left = descriptors(a),
        right = descriptors(b);
      result[key] = {
        count: right.length,
        sameNamesAndKinds: JSON.stringify(left) === JSON.stringify(right),
      };
    }
    return result;
  } catch {
    return { identical: false, valid: false };
  }
}

async function optionalOriginalPage() {
  const root = resolve(process.env.IDE_COMPILER || "../IDE Compiler");
  try {
    for (const entry of await readdir(root, { withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const filename = join(root, entry.name);
      if ((await stat(filename)).size > 5 * 1024 * 1024) continue;
      const bytes = await readFile(filename);
      if (/^\s*<(?:!doctype|html)/i.test(bytes.subarray(0, 256).toString()))
        return bytes;
    }
  } catch {
    /* The original standalone page is optional. */
  }
}

// A user explicitly chooses a retained build. Never silently substitute a
// previous scan if the most recent download failed or was not retained.
export async function retainedFiles(folder) {
  if (!/^build-[a-z0-9]{6}$/i.test(folder ?? "")) throw Error();
  const root = join(
    homedir(),
    "Library",
    "Caches",
    "OSER",
    "inspections",
    folder,
  );
  const files = (await readdir(root, { withFileTypes: true })).filter(
    (f) => f.isFile() && /^\d+-(html|js|wasm)\.bin$/.test(f.name),
  );
  if (!files.length) throw Error();
  const retained = [];
  let remaining = 128 * 1024 * 1024;
  for (const entry of files) {
    const path = join(root, entry.name);
    const binary = entry.name.endsWith("-wasm.bin");
    const size = (await stat(path)).size;
    if (size > remaining || size > (binary ? 96 : 5) * 1024 * 1024)
      throw Error();
    remaining -= size;
    retained.push({
      kind: entry.name.split("-")[1].split(".")[0],
      data: await readFile(path),
    });
  }
  return retained;
}

async function compare(folder) {
  const original = await optionalOriginalPage();
  const current = await readFile("dist/playground.js");
  const result = { pages: [], bridges: [], modules: [] };
  for (const { kind, data } of await retainedFiles(folder)) {
    if (kind === "wasm") {
      result.modules.push(
        await wasmChanges(await readFile("dist/playground.wasm"), data),
      );
    } else if (kind === "js") {
      const changes = bridgeChanges(current, data);
      if (changes)
        result.bridges.push({
          identical: data.equals(current),
          bytesDelta: data.length - current.length,
          ...changes,
        });
    } else if (original) {
      result.pages.push(pageChanges(original, data));
    }
  }
  return result;
}

if (import.meta.main) {
  try {
    console.log(JSON.stringify(await compare(process.argv[2]), null, 2));
  } catch {
    console.error(
      "Could not compare. Build Workshop first, then provide only the local build-XXXXXX folder name from a completed scan.",
    );
    process.exitCode = 1;
  }
}
