// Read data only. No eval, dynamic imports, browser navigation or source maps.
import { readFile } from "node:fs/promises";
import ts from "typescript";
import { parse, walkSync, ELEMENT_NODE } from "ultrahtml";

const maxFiles = 32,
  MiB = 1024 * 1024;
const expected = [
  "Playground",
  "C_STANDARDS",
  "CPP_STANDARDS",
  "DEFAULT_C_STANDARD",
  "DEFAULT_CPP_STANDARD",
];
const methods = [
  "preload",
  "run",
  "stop",
  "getFiles",
  "setFiles",
  "clearFiles",
  "lsp",
  "config",
  "noteActivity",
  "supportsThreads",
  "writeStdin",
  "closeStdin",
  "sendSignal",
  "dispose",
];

class IntakeError extends Error {}
class StopInspection extends IntakeError {}
async function download(url, limit, signal, request) {
  for (let i = 0; i <= 4; i++) {
    const response = await request(url, {
      signal,
      redirect: "manual",
      credentials: "omit",
      headers: { "Accept-Encoding": "identity" },
    });
    if (response.status >= 300 && response.status < 400) {
      await response.body?.cancel();
      const location = response.headers.get("location");
      if (!location) break;
      const next = new URL(location, url);
      if (
        next.protocol !== "https:" ||
        next.origin !== url.origin ||
        next.username ||
        next.password
      )
        throw new IntakeError(
          "Redirect blocked. Enter the final HTTPS address directly.",
        );
      url = next;
      continue;
    }
    if (!response.ok || !response.body) {
      await response.body?.cancel();
      throw new IntakeError("The server did not return a readable file.");
    }
    const chunks = [];
    let size = 0;
    for await (const chunk of response.body) {
      size += chunk.length;
      if (size > limit)
        throw new StopInspection("Download size limit reached.");
      chunks.push(chunk);
    }
    return { url, data: Buffer.concat(chunks), headers: response.headers };
  }
  throw new IntakeError("Too many redirects.");
}

// Never include discovered names, paths, literals, headers or error text in the report.
function script(text, add, capture) {
  const file = ts.createSourceFile(
    "asset.js",
    text,
    ts.ScriptTarget.Latest,
    false,
    ts.ScriptKind.JS,
  );
  const exports = new Set(),
    members = new Map();
  let worker = false,
    socket = false,
    dynamic = false;
  function visit(n) {
    if (ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) {
      if (n.moduleSpecifier) add(n.moduleSpecifier.text, "module");
      if (n.exportClause && ts.isNamedExports(n.exportClause))
        for (const item of n.exportClause.elements) exports.add(item.name.text);
    }
    if (ts.isClassDeclaration(n) && n.name?.text === "Playground")
      for (const m of n.members) {
        if (ts.isConstructorDeclaration(m)) members.set("constructor", m);
        else if (m.name?.text) members.set(m.name.text, m);
      }
    if (n.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) {
      if (ts.isVariableStatement(n)) {
        for (const item of n.declarationList.declarations)
          exports.add(item.name.text);
      } else if (n.name) exports.add(n.name.text);
    }
    if (ts.isNewExpression(n) || ts.isCallExpression(n)) {
      const op = n.expression,
        name = op.text,
        arg = n.arguments?.[0];
      const isImport = op.kind === ts.SyntaxKind.ImportKeyword;
      if (name === "Worker" || name === "SharedWorker") worker = true;
      if (name === "WebSocket") socket = true;
      if (
        isImport ||
        ["URL", "Worker", "SharedWorker", "fetch", "importScripts"].includes(
          name,
        )
      ) {
        if (arg && ts.isStringLiteralLike(arg))
          add(
            arg.text,
            isImport
              ? "module"
              : name === "URL" || name === "fetch"
                ? "asset"
                : "script",
          );
        else if (isImport || name === "fetch") dynamic = true;
      }
    }
    if (
      ts.isPropertyAssignment(n) &&
      n.name?.text === "wasmURL" &&
      ts.isStringLiteralLike(n.initializer)
    )
      add(n.initializer.text, "wasm");
    ts.forEachChild(n, visit);
  }
  visit(file);
  const info = {
    worker,
    socket,
    dynamic,
    syntaxIssues: !!file.parseDiagnostics.length,
  };
  if (exports.has("Playground") || members.size) {
    capture?.({ file, members, exports });
    info.bridge = {
      missingExports: expected.filter((k) => !exports.has(k)),
      missingMembers: methods.filter((k) => !members.has(k)),
    };
  }
  return info;
}

// Compare only known Workshop operations. An upstream name, diagnostic or
// literal must never turn into output, even for a malformed private build.
export function bridgeChanges(current, incoming) {
  const analyze = (bytes) => {
    let result;
    script(
      bytes.toString("utf8"),
      () => {},
      (parsed) => (result = parsed),
    );
    return result;
  };
  const before = analyze(current),
    after = analyze(incoming);
  if (!before || !after) return null;
  const changes = {
    missingExports: expected.filter((name) => !after.exports.has(name)),
    missingMembers: methods.filter((name) => !after.members.has(name)),
    syntaxIssues: !!after.file.parseDiagnostics.length,
    changed: [],
    changedParameters: [],
    addedMembers: 0,
    removedMembers: 0,
  };
  for (const name of ["constructor", ...methods]) {
    const a = before.members.get(name),
      b = after.members.get(name);
    if (!a || !b) continue;
    if (a.getText(before.file) !== b.getText(after.file))
      changes.changed.push(name);
    if (
      a.kind !== b.kind ||
      a.parameters?.length !== b.parameters?.length ||
      a.parameters?.some(
        (p, i) =>
          p.getText(before.file) !== b.parameters[i].getText(after.file),
      )
    )
      changes.changedParameters.push(name);
  }
  for (const name of before.members.keys())
    if (!after.members.has(name)) changes.removedMembers++;
  for (const name of after.members.keys())
    if (!before.members.has(name)) changes.addedMembers++;
  return changes;
}

function page(text, add, item) {
  item.inlineScripts = [];
  walkSync(parse(text), (n) => {
    if (n.type !== ELEMENT_NODE) return;
    const attrs = n.attributes;
    if (n.name === "script") {
      if (attrs.src) add(attrs.src, "script");
      else if (!attrs.type || /module|javascript/.test(attrs.type)) {
        const body = n.children[0]?.value;
        if (body) item.inlineScripts.push(script(body, add));
      }
    }
    if (
      n.name === "link" &&
      /^(stylesheet|modulepreload|preload)$/.test(attrs.rel)
    )
      add(attrs.href, "asset");
    if (n.name === "base") item.customBase = true;
  });
}

async function sameAsWorkshop(data, ext) {
  try {
    const local = await readFile(
      new URL("../../dist/playground." + ext, import.meta.url),
    );
    return data.equals(local);
  } catch {
    return null;
  }
}

export async function inspect(
  input,
  { request = fetch, save, progress = () => {} } = {},
) {
  const report = { files: [], skippedExternal: 0, failed: 0, truncated: false };
  try {
    const root = URL.parse(input);
    if (!root || root.protocol !== "https:" || root.username || root.password)
      throw new IntakeError(
        "Enter an HTTPS URL without a username or password.",
      );
    root.hash = "";
    const queue = [root],
      seen = new Set([root.href]);
    const signal = AbortSignal.timeout(120000);
    let remaining = 128 * MiB;
    for (const target of queue) {
      try {
        const { url, data, headers } = await download(
          target,
          Math.min(remaining, 96 * MiB),
          signal,
          request,
        );
        remaining -= data.length;
        seen.add(url.href);
        const mime = headers.get("content-type")?.split(";")[0].trim() || "";
        const wasm = data.subarray(0, 4).equals(Buffer.from([0, 97, 115, 109]));
        const kind = wasm
          ? "wasm"
          : mime === "text/html" ||
              /^\s*<(?:!doctype|html|head|script)/i.test(
                data.subarray(0, 256).toString(),
              )
            ? "html"
            : /javascript|ecmascript/.test(mime) ||
                /\.m?js$/i.test(url.pathname)
              ? "js"
              : mime === "text/css" || url.pathname.endsWith(".css")
                ? "css"
                : "other";
        const item = {
          id: report.files.length + 1,
          kind,
          bytes: data.length,
          containsHost: data.includes(root.hostname),
        };
        report.files.push(item);
        if (save) {
          try {
            await save(item, data);
          } catch {
            throw new StopInspection("The private copy could not be written.");
          }
        }
        if (target === root) {
          report.isolationHeaders =
            headers.get("cross-origin-opener-policy") === "same-origin" &&
            ["require-corp", "credentialless"].includes(
              headers.get("cross-origin-embedder-policy"),
            );
        }
        function add(ref, mode) {
          if (!ref || /^(?:data:|blob:|#)/i.test(ref)) return;
          if (mode === "module" && !/^(?:\.{1,2}\/|\/|https?:)/.test(ref))
            return;
          const next = URL.parse(ref, url);
          if (
            !next ||
            next.username ||
            next.password ||
            next.protocol !== "https:" ||
            next.origin !== root.origin
          ) {
            report.skippedExternal++;
            return;
          }
          if (mode === "asset" && !/\.(?:m?js|css|wasm)$/i.test(next.pathname))
            return;
          next.hash = "";
          if (seen.has(next.href)) return;
          if (queue.length >= maxFiles) {
            report.truncated = true;
            return;
          }
          queue.push(next);
          seen.add(next.href);
        }
        if (kind === "wasm") {
          item.wasmMime = mime === "application/wasm";
          item.matchesWorkshop = await sameAsWorkshop(data, "wasm");
        }
        if (kind === "html" || kind === "js") {
          if (data.length > 5 * MiB) item.tooLargeToParse = true;
          else {
            const text = data.toString("utf8");
            if (kind === "html") page(text, add, item);
            else Object.assign(item, script(text, add));
          }
          if (item.bridge)
            item.matchesWorkshop = await sameAsWorkshop(data, "js");
        }
        progress(item);
      } catch (e) {
        if (target === root || e instanceof StopInspection || signal.aborted)
          throw e;
        report.failed++;
      }
    }
  } catch (e) {
    report.error =
      e instanceof IntakeError
        ? e.message
        : "Could not complete the private fetch. Check the address, TLS and connection.";
  }
  return report;
}
