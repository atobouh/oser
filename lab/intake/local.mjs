// This server is separate from Astro, the preview Worker and all account data.
import { createServer } from "node:http";
import { homedir } from "node:os";
import { join } from "node:path";
import { mkdir, mkdtemp, readFile, writeFile, rename } from "node:fs/promises";
import { inspect } from "./inspect.mjs";

const host = "127.0.0.1";
const cache = new URL(
  "../../node_modules/.cache/oser-inspection/",
  import.meta.url,
);

async function publish(report) {
  await mkdir(cache, { recursive: true, mode: 0o700 });
  const temp = new URL("pending.json", cache);
  await writeFile(temp, JSON.stringify(report, null, 2) + "\n", {
    mode: 0o600,
  });
  await rename(temp, new URL("report.json", cache));
}

async function privateFolder() {
  const dir = join(homedir(), "Library", "Caches", "OSER", "inspections");
  await mkdir(dir, { recursive: true, mode: 0o700 });
  return mkdtemp(join(dir, "build-"));
}

export function localServer({
  inspectBuild = inspect,
  writeReport = publish,
} = {}) {
  let busy = false;
  const server = createServer(async (req, res) => {
    const address = host + ":" + server.address().port;
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Referrer-Policy", "no-referrer");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'none'; script-src 'self'; connect-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
    );
    if (req.headers.host !== address) return res.writeHead(403).end();
    if (req.method === "GET" && ["/", "/view.js"].includes(req.url)) {
      const html = req.url === "/";
      try {
        const body = await readFile(
          new URL(html ? "./index.html" : "./view.js", import.meta.url),
        );
        return res
          .writeHead(200, {
            "Content-Type": html
              ? "text/html; charset=utf-8"
              : "text/javascript; charset=utf-8",
          })
          .end(body);
      } catch {
        return res.writeHead(500).end();
      }
    }
    if (
      req.method !== "POST" ||
      req.url !== "/inspect" ||
      req.headers.origin !== "http://" + address ||
      req.headers["content-type"] !== "application/json"
    )
      return res.writeHead(403).end();
    if (busy) return res.writeHead(409).end();
    busy = true;
    try {
      let text = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        text += chunk;
        if (text.length > 8192) return res.writeHead(413).end();
      }
      const { url, keep } = JSON.parse(text);
      if (typeof url !== "string") return res.writeHead(400).end();
      res.writeHead(200, { "Content-Type": "application/x-ndjson" });
      const emit = (event) => res.write(JSON.stringify(event) + "\n");
      await writeReport({ pending: true });
      let folder;
      const save =
        keep === true
          ? async (item, data) => {
              folder ??= await privateFolder();
              await writeFile(
                join(folder, item.id + "-" + item.kind + ".bin"),
                data,
                { flag: "wx", mode: 0o600 },
              );
            }
          : undefined;
      const report = await inspectBuild(url.trim(), {
        save,
        progress: (item) => {
          emit({ item });
          console.log("Received", item.kind, item.bytes, "bytes");
        },
      });
      await writeReport(report);
      emit({ report, folder: folder?.split("/").at(-1) });
      console.log("Inspection complete. Sanitized report is ready.");
      res.end();
    } catch {
      // Errors from the HTTP stack, URL parser or remote files can contain private text.
      const report = { error: "The local inspection could not finish." };
      await writeReport(report).catch(() => {});
      if (!res.headersSent) res.writeHead(400);
      res.end(JSON.stringify({ report }) + "\n");
    } finally {
      busy = false;
    }
  });
  return server;
}

if (import.meta.main) {
  const port = 4391;
  localServer().listen(port, host, () =>
    console.log("Local inspection ready at http://" + host + ":" + port + "/"),
  );
}
