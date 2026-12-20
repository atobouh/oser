// Uses disposable accounts and removes them (including comments) even after an assertion.
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { projects } from "../src/lib/roadmap.ts";
const origin = process.argv[2] ?? "http://localhost:8787";
const thread = "/comments/" + projects[0].builds[0].id;
const other = "/comments/" + projects.at(-1).builds[0].id;
const secret = () => randomBytes(24).toString("hex");
function visitor() {
  const jar = new Map();
  const name = "qatest_" + secret().slice(0, 10);
  let password = secret(),
    id;
  async function api(path, data, expected = 200, source = origin) {
    const r = await fetch(origin + "/api" + path, {
      method: data ? "POST" : "GET",
      body: data ? JSON.stringify(data) : undefined,
      headers: {
        Origin: source,
        "Content-Type": "application/json",
        cookie: [...jar].map(([k, v]) => k + "=" + v).join("; "),
      },
    });
    for (const c of r.headers.getSetCookie()) {
      if (origin.startsWith("https:")) assert.match(c, /; Secure/i);
      const [k, v] = c.split(";")[0].split("=");
      if (v) jar.set(k, v);
      else jar.delete(k);
    }
    const result = await r.json().catch(() => ({}));
    assert.equal(
      r.status,
      expected,
      path + " " + r.status + " " + (result.error ?? ""),
    );
    assert.match(r.headers.get("cache-control"), /no-store/);
    return result;
  }
  return {
    api,
    get id() {
      return id;
    },
    async register() {
      await api("/register", { username: name, password });
      const me = await api("/me");
      id = me.user.id;
      assert.equal(me.user.username, name);
      assert.ok(!me.user.email);
    },
    async auth() {
      const next = secret();
      await api("/password", { password, next });
      password = next;
      await api("/logout", {});
      assert.equal((await api("/me")).user, null);
      await api("/login", { username: name, password });
      assert.equal((await api("/me")).user.id, id);
    },
    async cleanup() {
      if (id) await api("/delete-account", { password });
    },
  };
}
const a = visitor(),
  b = visitor();
try {
  await a.api("/register", {}, 403, "https://example.org");
  await a.api(thread, { action: "post", text: "anonymous" }, 401);
  await a.register();
  await b.register();
  const study = {
    done: [projects[0].builds[0].id],
    saved: [projects[0].id],
    history: {
      "unix-tools:sample:1": {
        last: 20001,
        interval: 2,
        misses: 2,
        rating: "hard",
      },
    },
    goal: 2,
  };
  const patch = { userId: a.id, version: 0, study };
  await a.api("/study", patch);
  await a.api("/study", patch, 409);
  await b.api("/study", patch, 401);
  await a.auth();
  assert.deepEqual((await a.api("/me")).study, study);
  assert.deepEqual((await b.api("/me")).study.done, []);
  await a.api(
    thread,
    {
      userId: a.id,
      action: "post",
      text: "Temporary deployment check. This comment will be removed.",
    },
    201,
  );
  const c = (await b.api(thread)).comments.find((c) =>
    c.body.startsWith("Temporary deployment check."),
  );
  assert.ok(c && !c.removable);
  await b.api(thread, { action: "delete", userId: b.id, id: c.id }, 404);
  await b.api(thread, { action: "report", userId: b.id, id: c.id });
  await a.api(other, { action: "delete", userId: a.id, id: c.id }, 404);
  await a.api(thread, { action: "delete", userId: a.id, id: c.id });
  assert.ok(!(await a.api(thread)).comments.some((item) => item.id === c.id));
  console.log(
    "Session, password, study isolation, conflict, comments, report and delete checks passed",
  );
} finally {
  for (const x of [a, b]) await x.cleanup();
}
