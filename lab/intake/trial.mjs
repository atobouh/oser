// Disposable loopback-only Workshop. Both runtime files are read once from
// one scan. Never serve the upstream page or replace dist or staging assets.
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { build, preview } from "vite";
import { bridgeChanges } from "./inspect.mjs";
import { retainedFiles } from "./compare.mjs";

export function selectPair(files, baseline) {
  const scripts = files.filter((f) => f.kind === "js");
  const binaries = files.filter((f) => f.kind === "wasm");
  if (scripts.length !== 1 || binaries.length !== 1) throw Error();
  const js = scripts[0].data,
    wasm = binaries[0].data;
  const diff = bridgeChanges(baseline, js);
  if (
    !diff ||
    diff.syntaxIssues ||
    diff.missingExports.length ||
    diff.missingMembers.length ||
    !WebAssembly.validate(wasm)
  )
    throw Error();
  return { js, wasm };
}

// Compile the project's own browser checks. Candidate bytes are only served
// to the browser, never passed to a build plugin or imported in Node.
async function checkAssets() {
  const result = await build({
    configFile: false,
    logLevel: "silent",
    publicDir: false,
    build: {
      write: false,
      minify: false,
      assetsDir: "_trial",
      rollupOptions: {
        input: "lab/intake/checks.js",
        output: { entryFileNames: "_trial/checks.js" },
      },
    },
  });
  return new Map(
    result.output.map((asset) => [
      "/" + asset.fileName,
      asset.code ?? asset.source,
    ]),
  );
}

export function trialPlugin({ js, wasm }, assets, html) {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
    ([, script]) =>
      "'sha256-" + createHash("sha256").update(script).digest("base64") + "'",
  );
  const policy = [
    "default-src 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
    "form-action 'none'",
    "script-src 'self' 'wasm-unsafe-eval' " + scripts.join(" "),
    "connect-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "worker-src 'self' blob:",
  ].join("; ");
  return {
    name: "private-compiler-trial",
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const host = "127.0.0.1:" + server.httpServer.address()?.port;
        const path = req.url.split("?")[0];
        res.setHeader("Content-Security-Policy", policy);
        res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
        res.setHeader("Cross-Origin-Embedder-Policy", "require-corp");
        res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("Cache-Control", "no-store");
        res.setHeader("Referrer-Policy", "no-referrer");
        if (
          req.headers.host !== host ||
          !["GET", "HEAD"].includes(req.method) ||
          path.startsWith("/api/") ||
          req.headers["sec-fetch-dest"] === "serviceworker"
        )
          return res.writeHead(403).end();
        function send(mime, data) {
          res.writeHead(200, {
            "Content-Type": mime,
            "Content-Length": Buffer.byteLength(data),
          });
          res.end(data);
        }
        if (path === "/playground.js") return send("text/javascript", js);
        if (path === "/playground.wasm") return send("application/wasm", wasm);
        if (assets.has(path)) return send("text/javascript", assets.get(path));
        if (path === "/checks/")
          return send("text/html; charset=utf-8", checkPage);
        if (
          path === "/rust/rustc-v7.wasm" ||
          path === "/rust/sysroot-v7.bundle"
        )
          res.setHeader("Content-Encoding", "br");
        next();
      });
    },
  };
}

const checkPage = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>OSER · Compiler checks</title>
<style>
body{margin:7vh auto;max-width:620px;padding:0 20px;background:#16181c;color:#e1e4ea;font:15px/1.55 system-ui}
h1{font-size:24px}b{color:#ffd27a}a{color:#9fd1ff}p{color:#acb3c1}
ol{list-style:none;padding:0}li{display:flex;gap:12px;justify-content:space-between;border-bottom:1px solid #333841;padding:7px 0}
strong{color:#ffd27a;font:13px/1.8 monospace}strong[data-result="Pass"]{color:#78d8a8}strong[data-result="Fail"]{color:#ffa99b}
</style>
<b>~oser/</b> · Local only
<h1>Compiler checks</h1>
<p>Disposable workspaces · Account access disabled</p>
<ol></ol><p id="result" role="status">Checking the compiler…</p>
<a href="/">Open Workshop with this compiler →</a>
<script type="module" src="/_trial/checks.js"></script>`;

async function start(folder) {
  const baseline = await readFile("dist/playground.js");
  const pair =
    folder === "baseline"
      ? { js: baseline, wasm: await readFile("dist/playground.wasm") }
      : selectPair(await retainedFiles(folder), baseline);
  const html = await readFile("dist/index.html", "utf8");
  if (!html.includes("Workbench.")) throw Error();
  const server = await preview({
    configFile: false,
    logLevel: "silent",
    preview: { host: "127.0.0.1", port: 0, cors: false },
    plugins: [trialPlugin(pair, await checkAssets(), html)],
  });
  console.log(
    "Local compiler checks at http://127.0.0.1:" +
      server.httpServer.address().port +
      "/checks/",
  );
}
if (import.meta.main)
  start(process.argv[2]).catch(() => {
    console.error(
      "Cannot start a trial. Build Workshop first and choose baseline or a retained scan with one compatible bridge and one valid WASM module.",
    );
    process.exitCode = 1;
  });
