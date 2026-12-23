import { test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { selectPair, trialPlugin } from "./trial.mjs";
import { inspect, bridgeChanges } from "./inspect.mjs";
import { pageChanges, wasmChanges } from "./compare.mjs";
import { localServer } from "./local.mjs";

const origin = "https://confidential.invalid";
const root = origin + "/private-path/?key=canary";
const noLeak = (value) =>
  assert.doesNotMatch(
    JSON.stringify(value),
    /confidential|private-path|canary|SECRET|\.invalid|https?:|\.js|\.wasm/,
  );

test("inspects same-origin imports and binary data, without executing code or disclosing remote text", async () => {
  const calls = [],
    saved = [],
    progress = [];
  const source = new Map([
    [
      "/private-path/",
      new Response(
        '<script type="module">import {Playground} from "./SECRET.js"; new URL("./SECRET.wasm",location.href);</script><script src="https://elsewhere.invalid/example.js"></script>',
        {
          headers: {
            "content-type": "text/html",
            "cross-origin-opener-policy": "same-origin",
            "cross-origin-embedder-policy": "require-corp",
          },
        },
      ),
    ],
    [
      "/private-path/SECRET.js",
      new Response(
        'throw new Error("SECRET"); export class Playground { run(){} lsp(){} }; export const SECRET="confidential.invalid"; import "./SECRET.js"; new Worker("./worker.js");',
        { headers: { "Content-Type": "application/javascript" } },
      ),
    ],
    [
      "/private-path/SECRET.wasm",
      new Response(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0]), {
        headers: { "Content-Type": "application/wasm" },
      }),
    ],
    [
      "/private-path/worker.js",
      Response.redirect("https://external.invalid/SECRET"),
    ],
  ]);
  const report = await inspect(root, {
    request: async (u, init) => {
      calls.push(u.href);
      assert.equal(init.redirect, "manual");
      assert.equal(init.credentials, "omit");
      return source.get(u.pathname);
    },
    save: async (item) => saved.push(item.id),
    progress: (item) => progress.push(item),
  });
  assert.deepEqual(calls, [
    root,
    origin + "/private-path/SECRET.js",
    origin + "/private-path/SECRET.wasm",
    origin + "/private-path/worker.js",
  ]);
  assert.equal(report.failed, 1);
  assert.equal(report.skippedExternal, 1);
  assert.equal(report.isolationHeaders, true);
  assert.deepEqual(saved, [1, 2, 3]);
  const [, js, wasm] = report.files;
  assert.equal(js.containsHost, true);
  assert.equal(js.worker, true);
  assert.ok(js.bridge.missingMembers.includes("stop"));
  assert.ok(js.bridge.missingMembers.includes("preload"));
  assert.ok(!js.bridge.missingMembers.includes("run"));
  assert.equal(wasm.wasmMime, true);
  noLeak([report, progress]);
});

test("bad addresses and errors never echo the target or diagnostics", async () => {
  let calls = 0;
  for (const address of [
    "not a URL canary",
    "http://confidential.invalid/",
    "https://user:SECRET@confidential.invalid/",
  ]) {
    const report = await inspect(address, {
      request: () => {
        calls++;
      },
    });
    assert.ok(report.error);
    noLeak(report);
  }
  assert.equal(calls, 0);
  for (const request of [
    () => {
      throw Error(root);
    },
    () => Response.redirect("https://external.invalid/SECRET"),
    () => new Response(root, { status: 403 }),
  ]) {
    const report = await inspect(root, { request });
    assert.ok(report.error);
    noLeak(report);
  }
});

test("the inspector refuses cross-site requests and only returns a fixed report", async (t) => {
  const published = [];
  const server = localServer({
    inspectBuild: (url, options) =>
      inspect(url, {
        ...options,
        request: async () =>
          new Response("<html>" + root + "</html>", {
            headers: { "Content-Type": "text/html" },
          }),
      }),
    writeReport: async (r) => published.push(r),
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const base = "http://127.0.0.1:" + server.address().port;
  const send = (origin) =>
    fetch(base + "/inspect", {
      method: "POST",
      headers: { "content-type": "application/json", origin },
      body: JSON.stringify({ url: root }),
    });
  const page = await fetch(base);
  assert.equal(page.headers.get("cache-control"), "no-store");
  assert.match(await page.text(), /type="password"/);
  assert.equal((await send("https://elsewhere.invalid")).status, 403);
  assert.equal(published.length, 0);
  const response = await send(base);
  assert.equal(response.status, 200);
  const text = await response.text();
  assert.match(text, /"containsHost":true/);
  noLeak([text, published]);
  assert.equal((await fetch(base + "/report.json")).status, 403);
});

test("compares only allowlisted bridge operations, without running or revealing private code", () => {
  const old = Buffer.from(
    "export class Playground { preload() {} run(x){} stop(){} }",
  );
  const candidate = Buffer.from(
    'throw new Error("SECRET"); export class Playground { preload() { return "confidential.invalid" } run(x, canary){} SECRET(){} }',
  );
  const diff = bridgeChanges(old, candidate);
  assert.deepEqual(diff.changed, ["preload", "run"]);
  assert.deepEqual(diff.changedParameters, ["run"]);
  assert.ok(diff.missingMembers.includes("stop"));
  assert.equal(diff.removedMembers, 1);
  assert.equal(diff.addedMembers, 1);
  assert.equal(
    bridgeChanges(old, Buffer.from("export const unrelated = 1")),
    null,
  );
  assert.deepEqual(bridgeChanges(old, old).changed, []);
  noLeak(diff);
});

test("distinguishes standalone UI changes from compiler module changes without printing remote text", async () => {
  const old = Buffer.from("<style>b{}</style><script>let x=1</script>");
  const page = pageChanges(
    old,
    Buffer.from('<style>b{}</style><script>throw Error("SECRET")</script>'),
  );
  assert.equal(page.stylesChanged, false);
  assert.equal(page.changedScripts, 1);
  const empty = Buffer.from([0, 97, 115, 109, 1, 0, 0, 0]);
  const renamed = Buffer.concat([
    empty,
    Buffer.from([0, 7, 6]),
    Buffer.from("SECRET"),
  ]);
  const result = await wasmChanges(empty, renamed);
  assert.equal(result.valid, true);
  assert.equal(result.identical, false);
  assert.equal(result.exports.sameNamesAndKinds, true);
  assert.equal((await wasmChanges(empty, Buffer.from("SECRET"))).valid, false);
  noLeak([page, result]);
});

test("trials require a single complete bridge and matching scan with valid WASM", () => {
  const js = Buffer.from(`
    export const C_STANDARDS=[],CPP_STANDARDS=[],DEFAULT_C_STANDARD="",DEFAULT_CPP_STANDARD="";
    export class Playground {
      preload(){} run(){} stop(){} getFiles(){} setFiles(){} clearFiles(){}
      lsp(){} get config(){} noteActivity(){} supportsThreads(){} writeStdin(){} closeStdin(){}
      sendSignal(){} dispose(){}
    }
  `);
  const wasm = Buffer.from([0, 97, 115, 109, 1, 0, 0, 0]);
  const files = [
    { kind: "js", data: js },
    { kind: "wasm", data: wasm },
  ];
  assert.deepEqual(
    selectPair([...files, { kind: "html", data: Buffer.from("SECRET") }], js),
    { js, wasm },
  );
  assert.throws(() => selectPair(files.slice(1), js));
  assert.throws(() => selectPair([...files, files[1]], js));
  assert.throws(() =>
    selectPair([files[0], { kind: "wasm", data: Buffer.from("bad") }], js),
  );
  assert.throws(() =>
    selectPair(
      [
        {
          kind: "js",
          data: Buffer.from(js.toString().replace("preload", "missing")),
        },
        files[1],
      ],
      js,
    ),
  );
});

test("trial serves only the selected runtime over Workshop and blocks accounts and writes", async (t) => {
  const pair = { js: Buffer.from("bridge"), wasm: Buffer.from("wasm") };
  const plugin = trialPlugin(pair, new Map(), "<script>bootstrap()</script>");
  const httpServer = createServer();
  plugin.configurePreviewServer({
    httpServer,
    middlewares: {
      use(fn) {
        httpServer.on("request", (req, res) =>
          fn(req, res, () => res.end("Workshop")),
        );
      },
    },
  });
  httpServer.listen(0, "127.0.0.1");
  await once(httpServer, "listening");
  t.after(() => httpServer.close());
  const base = "http://127.0.0.1:" + httpServer.address().port;
  const get = (path, opts) => fetch(base + path, opts);
  const checks = await get("/checks/");
  assert.match(
    checks.headers.get("content-security-policy"),
    /connect-src 'self'/,
  );
  assert.equal(checks.headers.get("cross-origin-opener-policy"), "same-origin");
  assert.equal(
    checks.headers.get("cross-origin-embedder-policy"),
    "require-corp",
  );
  assert.match(await checks.text(), /Compiler checks/);
  assert.equal(await (await get("/")).text(), "Workshop");
  assert.equal(await (await get("/playground.js")).text(), "bridge");
  const binary = await get("/playground.wasm?v=2");
  assert.equal(binary.headers.get("content-type"), "application/wasm");
  assert.equal(binary.headers.get("cache-control"), "no-store");
  assert.equal(await binary.text(), "wasm");
  assert.equal((await get("/api/me")).status, 403);
  assert.equal((await get("/api/workspace")).status, 403);
  assert.equal((await get("/", { method: "POST" })).status, 403);
});

test("reviewed CORE builds reject mixed pairs, corruption and unknown selections", async () => {
  const { createHash } = await import("node:crypto");
  const { verifyPair, workshopCore } = await import("../core.mjs");
  const pair = { js: Buffer.from("bridge"), wasm: Buffer.from("module") };
  const hash = (data) => createHash("sha256").update(data).digest("hex");
  const pin = { js: hash(pair.js), wasm: hash(pair.wasm) };
  assert.equal(verifyPair(pair, pin), pair);
  for (const key of ["js", "wasm"]) {
    assert.throws(() => verifyPair({ ...pair, [key]: Buffer.from("old") }, pin), /reviewed build/);
    assert.throws(() => verifyPair({ ...pair, [key]: undefined }, pin));
  }
  assert.throws(() => workshopCore("latest"), /Unknown OSER_CORE/);
});

test("Firefox fix leaves other ports alone and requires the reviewed sender", async () => {
  const { firefoxBridge } = await import("../core.mjs");
  const method = `  async #provideClang(port) {
    try {
      port.postMessage({result:await task});
    } catch (error) {
      port.postMessage({error:error.message});
    } finally {
      port.close();
    }
  }`;
  const fixed = firefoxBridge(Buffer.from(method + "\n  other() { port.close(); }"));
  assert.match(fixed.toString(), /result:await task/);
  assert.match(fixed.toString(), /error:error.message/);
  assert.equal(fixed.toString().match(/port\.close\(\)/g).length, 1);
  assert.ok(fixed.toString().endsWith("other() { port.close(); }"));
  assert.throws(() => firefoxBridge(fixed), /Recheck/);
});
