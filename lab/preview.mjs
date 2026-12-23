// Development-only API and response headers for the static Astro build.
// Vite serves all pages, client bundles and assets from dist.
import { localWorker } from "../site/local-worker.mjs";
const port = Number(process.env.PORT ?? 4334);
const origin = "http://127.0.0.1:" + port;
export default {
  preview: {
    port,
    host: "127.0.0.1",
    strictPort: true,
    headers: {
      "Cross-Origin-Opener-Policy": "same-origin",
      "Cross-Origin-Embedder-Policy": "require-corp",
      "Cross-Origin-Resource-Policy": "same-origin",
      "X-Content-Type-Options": "nosniff",
    },
  },
  plugins: [
    {
      name: "oser-local-preview",
      async configurePreviewServer(server) {
        const { worker } = await localWorker(origin);
        server.httpServer.once("close", () => worker.dispose());
        server.middlewares.use(async (req, res, next) => {
          const url = new URL(req.url, origin);
          if (url.origin !== origin || req.headers.host !== url.host)
            return res.writeHead(400).end();
          if (url.pathname.startsWith("/api/")) {
            try {
              await community(worker, req, res, url);
            } catch {
              res
                .writeHead(503, { "Content-Type": "application/json" })
                .end(JSON.stringify({ error: "Local service unavailable." }));
            }
            return;
          }
          if (/^\/(?:split|tabs|guided)\/?$/.test(url.pathname)) {
            const view = url.pathname.split("/")[1] || "split";
            return res
              .writeHead(302, { Location: "/" + view + "/unix/echo/" })
              .end();
          }
          if (
            ["/rust/rustc-v7.wasm", "/rust/sysroot-v7.bundle"].includes(
              url.pathname,
            )
          ) {
            res.setHeader("Content-Encoding", "br");
            res.setHeader(
              "Content-Type",
              url.pathname.endsWith(".wasm")
                ? "application/wasm"
                : "application/octet-stream",
            );
            res.setHeader(
              "Cache-Control",
              "private, max-age=31536000, immutable",
            );
          }
          next();
        });
      },
    },
  ],
};
async function community(worker, req, res, url) {
  const headers = new Headers();
  for (const name of ["cookie", "content-type", "origin", "user-agent"]) {
    if (req.headers[name]) headers.set(name, req.headers[name]);
  }
  const body = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > (url.pathname === "/api/workspace" ? 1504096 : 10000)) {
      res
        .writeHead(413, { "Content-Type": "application/json" })
        .end(JSON.stringify({ error: "Request too large." }));
      return;
    }
    body.push(chunk);
  }
  const result = await worker.dispatchFetch(url.href, {
    headers,
    method: req.method,
    body: req.method === "POST" ? Buffer.concat(body) : undefined,
  });
  for (const header of [
    "Retry-After",
    "Cache-Control",
    "X-Content-Type-Options",
  ]) {
    const value = result.headers.get(header);
    if (value) res.setHeader(header, value);
  }
  const cookies = result.headers.getSetCookie();
  if (cookies.length) res.setHeader("Set-Cookie", cookies);
  res
    .writeHead(result.status, { "Content-Type": "application/json" })
    .end(await result.text());
}
