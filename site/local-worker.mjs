// Same Worker, limits and migrations as the site, isolated in memory for each run.
import { randomBytes } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { Miniflare } from "miniflare";

const read = (file) => readFileSync(file, "utf8");
const config = JSON.parse(read("worker/wrangler.jsonc"));
const { ratelimits } = config.env.production;

export async function localWorker(origin) {
  const worker = new Miniflare({
    cf: false,
    logRequests: false,
    workers: [
      {
        config: {
          name: "oser",
          compatibilityDate: config.compatibility_date,
          compatibilityFlags: config.compatibility_flags,
          manifest: {
            mainModule: "index.js",
            modules: {
              "index.js": {
                type: "esm",
                contents: read("worker/.wrangler/bundle/index.js"),
              },
            },
          },
          env: {
            APP_ORIGIN: { type: "text", value: origin },
            BETTER_AUTH_SECRET: {
              type: "text",
              value: randomBytes(32).toString("hex"),
            },
            DB: { type: "d1", id: "DB" },
            ...Object.fromEntries(
              ratelimits.map(({ name, namespace_id, simple }) => [
                name,
                { type: "rate-limit", namespace: namespace_id, simple },
              ]),
            ),
          },
        },
      },
    ],
  });
  const db = await worker.getD1Database("DB");
  for (const file of readdirSync("worker/migrations").sort()) {
    const sql = read("worker/migrations/" + file);
    for (const stmt of sql.split(";").filter((s) => s.trim()))
      await db.prepare(stmt).run();
  }
  return { worker, db };
}
