// Exercise the packaged Worker with an isolated, in-memory D1 and throwaway cookies.
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { Miniflare } from "miniflare";

const read = (file) => readFileSync(file, "utf8");
const config = JSON.parse(read("worker/wrangler.jsonc"));
const { ratelimits } = config.env.production;
const origin = "https://oser.test";
const secret = () => randomBytes(24).toString("hex");
const echo = "/comments/unix-tools-print-command-line-arguments-with-echo";
const other = "/comments/unix-tools-final";

async function setup(t) {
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
            BETTER_AUTH_SECRET: { type: "text", value: secret() },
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
  t.after(() => worker.dispose());
  const db = await worker.getD1Database("DB");
  for (const file of readdirSync("worker/migrations").sort()) {
    const sql = read("worker/migrations/" + file);
    for (const stmt of sql.split(";").filter((s) => s.trim()))
      await db.prepare(stmt).run();
  }

  function visitor() {
    const cookies = new Map();
    async function api(path, data, status = 200, headers = {}) {
      const response = await worker.dispatchFetch(origin + "/api" + path, {
        method: data ? "POST" : "GET",
        headers: {
          origin,
          cookie: [...cookies].map(([k, v]) => k + "=" + v).join("; "),
          "content-type": "application/json",
          ...headers,
        },
        body: data ? JSON.stringify(data) : undefined,
      });
      for (const cookie of response.headers.getSetCookie()) {
        assert.match(cookie, /; Secure/i);
        assert.match(cookie, /; HttpOnly/i);
        const [name, value] = cookie.split(";")[0].split("=");
        if (value) cookies.set(name, value);
        else cookies.delete(name);
      }
      const result = await response.json();
      assert.equal(
        response.status,
        status,
        path + " " + (result.error ?? response.status),
      );
      assert.match(response.headers.get("cache-control"), /no-store/);
      return result;
    }
    async function register(username, password = secret()) {
      await api("/register", { username, password });
      const { user } = await api("/me");
      assert.equal(user.username, username.toLowerCase());
      assert.deepEqual(Object.keys(user).sort(), ["id", "username"]);
      return user.id;
    }
    return { api, register };
  }
  return { visitor, db };
}

test("username sessions, password changes and deletion preserve the Workspace contract", async (t) => {
  const { visitor, db } = await setup(t);
  const a = visitor(),
    b = visitor();
  const username = "Student_1",
    password = secret(),
    next = secret();
  assert.deepEqual(await a.api("/me"), { user: null });
  const id = await a.register(username, password);
  await db.prepare("INSERT INTO learning VALUES (?, 1, '{}')").bind(id).run();
  await b.api("/login", { username, password });
  assert.deepEqual(await b.api("/me"), { user: { id, username: "student_1" } });
  await a.api("/password", { password, next });
  assert.deepEqual(await b.api("/me"), { user: null });
  await a.api("/logout", {});
  assert.deepEqual(await a.api("/me"), { user: null });
  await a.api("/login", { username, password }, 401);
  await a.api("/login", { username, password: next });
  await a.api("/delete-account", { password }, 400);
  assert.equal((await a.api("/me")).user.id, id);
  await a.api(echo, { userId: id, action: "post", text: "A question" }, 201);
  await a.api("/delete-account", { password: next });
  assert.deepEqual(await a.api("/me"), { user: null });
  for (const table of ["user", "account", "session", "learning", "comments"])
    assert.equal(
      await db.prepare("SELECT 1 FROM " + table).first(),
      null,
      table,
    );
});

test("writes require a session, same origin JSON and a valid exercise", async (t) => {
  const { visitor } = await setup(t);
  const a = visitor();
  await a.api("/register", {}, 403, { origin: "https://example.org" });
  await a.api("/register", {}, 415, { "content-type": "text/plain" });
  await a.api("/register", { username: "admin", password: secret() }, 400);
  await a.api("/register", { username: "student", password: "short" }, 400);
  await a.api("/auth/sign-up/email", {}, 404);
  await a.api("/study", {}, 404);
  await a.api("/comments/unix-tools", undefined, 404);
  await a.api(echo + "?before=-1", undefined, 400);
  await a.api(echo, { action: "post", text: "guest" }, 401);
  const userId = await a.register("student");
  await a.api(echo, { userId: "other", action: "post", text: "test" }, 401);
  for (const text of [" ", "a\u0000b", "x".repeat(2001), "x".repeat(10001)])
    await a.api(echo, { userId, action: "post", text }, 400);
});

test("public reading, thread isolation, reporting, moderation and rate limits", async (t) => {
  const { visitor, db } = await setup(t);
  const a = visitor(),
    b = visitor(),
    guest = visitor();
  const author = await a.register("student");
  const reader = await b.register("reader");
  const post = { userId: author, action: "post", text: "first line\n<code>" };
  await a.api(echo, post, 201);
  await a.api(echo, post, 429);
  const [comment] = (await guest.api(echo)).comments;
  assert.equal(comment.body, post.text);
  assert.equal(comment.removable, 0);
  assert.equal(comment.username, "student");
  assert.equal((await a.api(echo)).comments[0].removable, 1);
  assert.deepEqual((await guest.api(other)).comments, []);
  const remove = { userId: reader, action: "delete", id: comment.id };
  await b.api(echo, remove, 404);
  await a.api(other, { ...remove, userId: author }, 404);
  for (let i = 0; i < 2; i++)
    await b.api(echo, { ...remove, action: "report" });
  assert.equal(
    await db.prepare("SELECT COUNT(*) FROM reports").first("COUNT(*)"),
    1,
  );
  await db.prepare("INSERT INTO moderators VALUES (?)").bind(reader).run();
  assert.equal((await b.api(echo)).comments[0].removable, 1);
  await b.api(echo, remove);
  assert.equal(await db.prepare("SELECT 1 FROM reports").first(), null);
  const insert = db.prepare(
    "INSERT INTO comments(exercise,user_id,body) VALUES ('unix-tools-final',?,?)",
  );
  await db.batch(
    Array.from({ length: 21 }, (_, i) => insert.bind(reader, String(i))),
  );
  const page = await guest.api(other);
  assert.equal(page.comments.length, 20);
  assert.equal(page.more, true);
  assert.equal(page.comments[0].moderator, 1);
  const last = await guest.api(other + "?before=" + page.comments.at(-1).id);
  assert.equal(last.more, false);
  assert.equal(last.comments[0].body, "0");
  await b.api(other, { ...remove, id: last.comments[0].id });
  assert.equal((await guest.api(other)).more, false);
});
