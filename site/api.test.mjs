import { IDBFactory } from "fake-indexeddb";
import { openWorkspaces } from "../lab/workspaces.js";
// Exercise the packaged Worker with an isolated, in-memory D1 and throwaway cookies.
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import { localWorker } from "./local-worker.mjs";
import httpsRedirect from "../worker/https.mjs";

const origin = "https://oser.test";
const secret = () => randomBytes(24).toString("hex");
const echo = "/comments/unix-tools-print-command-line-arguments-with-echo";
const other = "/comments/unix-tools-final";

async function setup(t) {
  const { worker, db } = await localWorker(origin);
  t.after(() => worker.dispose());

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
      if (status === 429)
        assert.match(response.headers.get("retry-after"), /^(10|60)$/);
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
  return { visitor, db, worker };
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

test("workspace revisions sync two devices, reject stale writes, isolate accounts and cascade deletion", async (t) => {
  const { visitor, db } = await setup(t);
  const phone = visitor(),
    laptop = visitor(),
    other = visitor();
  const password = secret(),
    username = "workspace_user";
  const userId = await phone.register(username, password);
  const id = echo.split("/").pop();
  const path = "/workspace?item=";
  const key = path + "notes:" + id;
  const value = {
    id,
    title: "Echo",
    context: "Unix",
    text: "first",
    updated: 4,
  };
  const change = { userId, version: 0, value };
  await other.api("/workspace", undefined, 401);
  await other.api(key, change, 401);
  await laptop.api("/login", { username, password });
  await other.register("workspace_other");
  await other.api(key, change, 401);
  await phone.api(key, change, 403, { origin: "https://example.org" });
  await phone.api(key, { ...change, value: { ...value, id: "other" } }, 400);
  await phone.api(path + "notes:unknown", change, 400);
  assert.equal((await phone.api(key, change)).version, 1);
  assert.deepEqual((await laptop.api(key)).value, value);
  assert.equal((await laptop.api(key, change, 409)).version, 1);
  assert.equal((await other.api(key)).value, null);
  assert.deepEqual((await other.api("/workspace")).items, []);
  for (const [kind, data] of [
    ["completed", true],
    [
      "files",
      [
        ["data", [["input.bin", "AAH/"]]],
        ["empty", ""],
      ],
    ],
    [
      "programs",
      {
        lang: "rs",
        buffers: { rs: { source: "a".repeat(30000), args: "", input: "123" } },
      },
    ],
  ]) {
    const target = path + kind + ":" + id;
    await laptop.api(target, { ...change, value: data });
    assert.deepEqual((await phone.api(target)).value, data);
  }
  assert.equal((await phone.api("/workspace")).items.length, 4);
  await phone.api(
    path + "files:" + id,
    { ...change, value: [["..", []]] },
    400,
  );
  await phone.api(
    path + "programs:" + id,
    { ...change, value: { lang: "html", buffers: {} } },
    400,
  );
  await laptop.api(key, { ...change, version: 1, value: null });
  assert.deepEqual(await phone.api(key), { userId, version: 2, value: null });
  await phone.api(key, change, 409);
  await phone.api("/delete-account", { password });
  assert.equal(
    (await db.prepare("SELECT count(*) AS n FROM ide_workspaces").first()).n,
    0,
  );
});

test("independent device caches restore a workspace and preserve offline edits on conflict", async (t) => {
  const { visitor } = await setup(t);
  const session = visitor();
  const userId = await session.register("student_sync");
  const id = echo.split("/").pop();
  let online = true,
    conflict = false,
    latest;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (!online) throw Error("Offline");
    const data = options.body ? JSON.parse(options.body) : undefined;
    const status = conflict && data ? 409 : 200;
    const result = await session.api(url.slice(4), data, status);
    return Response.json(result, { status });
  });
  globalThis.window = new EventTarget();
  globalThis.document = { hidden: false };
  globalThis.location = { reload: t.mock.fn() };
  t.after(() => {
    delete globalThis.window;
    delete globalThis.document;
    delete globalThis.location;
    delete globalThis.indexedDB;
  });
  const first = new IDBFactory(),
    second = new IDBFactory();
  function device(db, account = userId, copyGuest = false) {
    globalThis.indexedDB = db;
    return openWorkspaces((status) => (latest = status), account, copyGuest);
  }
  const note = {
    id,
    title: "Echo",
    context: "Unix",
    updated: 1,
    text: "hello",
  };
  const draft = {
    lang: "rs",
    buffers: {
      rs: { source: "fn main() {}", input: "stdin", args: "a b" },
      c: { source: "int main(){}" },
    },
  };
  const tree = [["dir", [["data.bin", new Uint8Array([0, 255, 128, 1])]]]];
  const guest = await device(first, "");
  guest.saveNote(id, note);
  const a = await device(first);
  assert.equal(a.notes.size, 0);
  assert.equal((await device(first, userId, true)).notes.get(id).text, "hello");
  a.complete(id, true);
  a.saveProgram(id, draft);
  a.saveFiles(id, tree);
  assert.equal(await a.flush(), true);
  const b = await device(second);
  assert.deepEqual(await b.load(id), { files: tree, program: draft });
  assert.ok(b.completed.has(id));
  assert.deepEqual(b.notes.get(id), note);
  online = false;
  b.saveNote(id, { ...note, text: "offline" });
  assert.equal(await b.flush(), false);
  b.close();
  online = true;
  const refreshed = await device(first);
  refreshed.saveNote(id, { ...note, text: "newer" });
  await refreshed.flush();
  conflict = true;
  const resumed = await device(second);
  assert.equal(latest.state, "conflict");
  assert.equal(resumed.notes.get(id).text, "offline");
  conflict = false;
  await resumed.resolve(latest.conflict, true);
  assert.equal((await device(first)).notes.get(id).text, "offline");
  resumed.complete(id, false);
  resumed.saveNote(id, undefined);
  resumed.saveFiles(id, []);
  await resumed.flush();
  const after = await device(first);
  assert.equal(after.notes.size, 0);
  assert.equal(after.completed.size, 0);
  assert.deepEqual((await after.load(id)).files, []);
  assert.equal((await device(first, "")).notes.get(id).text, "hello");
  after.saveNote(id, { ...note, text: "from first device" });
  await after.flush();
  conflict = true;
  resumed.saveNote(id, { ...note, text: "from second device" });
  assert.equal(await resumed.flush(), false);
  conflict = false;
  await resumed.resolve(latest.conflict, false);
  assert.equal(location.reload.mock.callCount(), 1);
  assert.equal((await device(second)).notes.get(id).text, "from first device");
});

test("Continue and quiz history follow a signed-in learner across devices and offline visits", async (t) => {
  const { visitor } = await setup(t);
  const laptop = visitor(),
    phone = visitor(),
    stranger = visitor();
  const password = secret();
  const userId = await laptop.register("review_sync", password);
  await phone.api("/login", { username: "review_sync", password });
  await stranger.register("review_other");
  const id = echo.split("/").pop(),
    final = other.split("/").pop();
  const path = "/workspace?item=study:";
  const visit = (exercise, updated) => ({ id: "resume", exercise, updated });
  const recent = (...entries) => ({
    id: "recent",
    cards: {},
    entries: entries.map(([exercise, updated]) => ({ exercise, updated })),
  });
  for (const value of [
    recent(["removed", 1]),
    recent([id, -1]),
    recent([id, 3], [id, 2]),
  ])
    await laptop.api(path + "recent", { userId, version: 0, value }, 400);
  const first = visit(id, 10),
    second = visit(final, 30);
  await laptop.api(
    path + "resume",
    { userId, version: 0, value: visit("removed", 1) },
    400,
  );
  await laptop.api(
    path + id,
    { userId, version: 0, value: { id, cards: { invalid: {} } } },
    400,
  );
  await laptop.api(
    path + "goal",
    { userId, version: 0, value: { id: "goal", goal: 999, updated: 1 } },
    400,
  );
  globalThis.window = new EventTarget();
  globalThis.document = { hidden: false };
  t.after(() => {
    delete globalThis.window;
    delete globalThis.document;
    delete globalThis.indexedDB;
  });
  let session = laptop,
    online = true;
  const conflicts = new Set();
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (!online) throw Error("Offline");
    const data = options.body ? JSON.parse(options.body) : undefined;
    const item = new URL(url, origin).searchParams.get("item");
    const status = data && conflicts.delete(item) ? 409 : 200;
    const result = await session.api(url.slice(4), data, status);
    return Response.json(result, { status });
  });
  const local = new IDBFactory(),
    mobile = new IDBFactory();
  globalThis.indexedDB = local;
  const a = await openWorkspaces(undefined, userId);
  a.saveStudy(first);
  a.saveStudy(recent([id, 10]));
  a.saveStudy({ id: "goal", goal: 5, updated: 10 });
  const missed = {
    updated: 12,
    misses: 1,
    rating: "again",
    last: 1,
    interval: 1,
  };
  a.saveStudy({ id, cards: { "build:q1": missed } });
  assert.ok(await a.flush());
  assert.equal((await stranger.api(path + "resume")).value, null);
  globalThis.indexedDB = mobile;
  session = phone;
  const b = await openWorkspaces(undefined, userId);
  assert.deepEqual(b.study.get("recent"), recent([id, 10]));
  b.saveStudy(recent([final, 14], [id, 10]));
  assert.ok(await b.flush());
  assert.deepEqual((await laptop.api(path + "resume")).value, first);
  assert.equal((await stranger.api(path + "recent")).value, null);
  assert.deepEqual(b.study.get("resume"), first);
  assert.equal(b.study.get("goal").goal, 5);
  assert.deepEqual(b.study.get(id).cards["build:q1"], missed);
  assert.equal((await openWorkspaces()).study.size, 0);
  online = false;
  b.saveStudy(visit(id, 20));
  b.saveStudy(recent([id, 20], [final, 14]));
  const pin = { updated: 21, misses: 0, saved: true };
  b.saveStudy({ id, cards: { "build:q1": missed, "build:q2": pin } });
  assert.equal(await b.flush(), false);
  b.close();
  session = laptop;
  online = true;
  assert.ok(await a.refresh());
  a.saveStudy(recent([final, 30], [id, 10]));
  a.saveStudy(second);
  const learned = {
    ...missed,
    updated: 31,
    rating: "good",
    last: 4,
    interval: 3,
  };
  a.saveStudy({ id, cards: { "build:q1": learned } });
  assert.ok(await a.flush());
  session = phone;
  conflicts.add("study:resume");
  conflicts.add("study:recent");
  conflicts.add("study:" + id);
  const resumed = await openWorkspaces(undefined, userId);
  assert.deepEqual(resumed.study.get("resume"), second);
  assert.deepEqual(resumed.study.get("recent"), recent([final, 30], [id, 20]));
  assert.deepEqual(resumed.study.get(id).cards, {
    "build:q1": learned,
    "build:q2": pin,
  });
  assert.equal(conflicts.size, 0);
  resumed.saveStudy(visit(id, 40));
  assert.ok(await resumed.flush());
  session = laptop;
  assert.ok(await a.refresh());
  assert.deepEqual(a.study.get("resume"), visit(id, 40));
  assert.deepEqual(a.study.get(id).cards["build:q2"], pin);
  a.close();
  resumed.close();
});

test("HTTP redirects stay on the apex and do not replay submitted data", () => {
  const url = "http://oser.cc/unix/echo/?read=projects";
  const res = httpsRedirect.fetch(new Request(url));
  assert.equal(res.status, 308);
  assert.equal(
    res.headers.get("location"),
    "https://oser.cc/unix/echo/?read=projects",
  );
  assert.equal(
    httpsRedirect.fetch(new Request(url, { method: "POST" })).status,
    403,
  );
  assert.equal(
    httpsRedirect.fetch(new Request("https://oser.cc/")).status,
    404,
  );
  assert.equal(
    httpsRedirect.fetch(new Request("http://compiler.oser.cc/")).status,
    404,
  );
});

test("registration pressure leaves separate session and reading budgets intact", async (t) => {
  const { visitor } = await setup(t);
  const guest = visitor();
  for (let n = 0; n < 5; n++) await guest.api("/register", {}, 400);
  await guest.api("/register", {}, 429);
  await guest.api("/me");
  await guest.api(echo);
  await guest.api("/workspace", undefined, 401);
});

test("large compiler parts are private and declared crawlers cannot use interactive routes", async (t) => {
  const { worker } = await setup(t);
  for (const path of [
    "/compiler-a.bin",
    "/compiler-b.bin",
    "/rust/sysroot-v7.bundle.bin",
    "/rust/rustc-v7.wasm.bin",
  ])
    assert.equal((await worker.dispatchFetch(origin + path)).status, 404);
  for (const path of ["/api/me", "/playground.wasm", "/rust/sysroot-v7.bundle"])
    assert.equal(
      (
        await worker.dispatchFetch(origin + path, {
          headers: { "user-agent": "GPTBot" },
        })
      ).status,
      403,
    );
});

test("a copied comment stays throttled after the short posting cooldown", async (t) => {
  const { visitor, db } = await setup(t);
  const a = visitor();
  const userId = await a.register("student_comments");
  const post = { userId, action: "post", text: "My question" };
  await a.api(echo, post, 201);
  await db.prepare("UPDATE comments SET created=unixepoch()-30").run();
  await a.api(other, post, 429);
  await a.api(other, { ...post, text: "Another question" }, 201);
});

test("workspace throttling keeps pending changes local and respects Retry-After", async (t) => {
  const userId = "local-student";
  const id = echo.split("/").pop();
  let calls = 0;
  let now = Date.now();
  t.mock.method(Date, "now", () => now);
  t.mock.method(globalThis, "fetch", async (_url, options) => {
    if (!options.body) return Response.json({ userId, items: [] });
    if (++calls === 1)
      return new Response(null, {
        status: 429,
        headers: { "Retry-After": "10" },
      });
    return Response.json({ userId, version: 1 });
  });
  globalThis.window = new EventTarget();
  globalThis.document = { hidden: false };
  globalThis.indexedDB = new IDBFactory();
  const ws = await openWorkspaces(() => {}, userId);
  t.after(() => {
    ws.close();
    delete globalThis.window;
    delete globalThis.document;
    delete globalThis.indexedDB;
  });
  ws.saveNote(id, {
    id,
    updated: now,
    title: "Echo",
    context: "Unix",
    text: "draft",
  });
  ws.complete(id, true);
  assert.equal(await ws.flush(), false);
  assert.equal(calls, 1);
  now += 9000;
  assert.equal(await ws.flush(), false);
  assert.equal(calls, 1);
  assert.equal(ws.notes.get(id).text, "draft");
  now += 4000;
  assert.equal(await ws.flush(), true);
  assert.equal(calls, 3);
});

test("a session read burst is limited locally without blocking discussion reads", async (t) => {
  const { visitor } = await setup(t);
  const guest = visitor();
  for (let i = 0; i < 180; i++) await guest.api("/me");
  await guest.api("/me", undefined, 429);
  await guest.api(echo);
});
