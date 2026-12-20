import { test } from "node:test";
import assert from "node:assert/strict";
import { checks } from "../src/lib/checks.ts";
import { lessons, projects } from "../src/lib/roadmap.ts";
import {
  cardId,
  validStudy,
  schedule,
  dailyPlan,
  localDay,
  fresh,
} from "../src/lib/review.ts";
import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";
import { getMigrations } from "better-auth/db/migration";
import { username } from "better-auth/plugins/username";

const all = [...checks.values()].flat();
test("each Foundation concept has 3–5 distinct, answerable questions and its own reading", () => {
  const state = fresh();
  for (const p of projects.filter((p) => p.path === "Foundation"))
    for (const b of p.builds) {
      assert.equal(
        checks.get(b.id)?.length,
        lessons.get(b.id).split("<li>").length - 1,
        b.code,
      );
    }
  const keys = new Set();
  for (const check of all) {
    assert.ok(
      check.questions.length >= 3 && check.questions.length <= 5,
      check.title,
    );
    assert.ok(check.misconception.length > 5 && check.explanation.length > 20);
    assert.match(check.reading, /href="https:/);
    assert.ok(lessons.get(check.exercise).includes(check.reading));
    assert.equal(
      new Set(check.questions.map((q) => q.prompt)).size,
      check.questions.length,
    );
    for (const [i, q] of check.questions.entries()) {
      assert.ok(q.prompt.trim() && q.answer.trim());
      assert.notEqual(q.answer, q.alternative);
      const id = cardId(check, i);
      assert.ok(!keys.has(id), id);
      keys.add(id);
      state.history[id] = schedule(undefined, "again", 20000, true);
    }
  }
  assert.ok(validStudy(state));
  assert.ok(Buffer.byteLength(JSON.stringify(state)) < 380000);
});
test("daily sessions cap questions, vary concepts and preserve the day's count", () => {
  const s = fresh();
  s.goal = 5;
  const seen = new Set();
  for (let i = 0; i < s.goal; i++) {
    const plan = dailyPlan(all, s, 100);
    const c = plan.queue[0];
    assert.equal(plan.today, i);
    assert.equal(plan.queue.length, 5 - i);
    if (i < 4) assert.ok(!seen.has(c.check.id));
    seen.add(c.check.id);
    s.history[c.id] = schedule(undefined, "good", 100, true);
  }
  assert.equal(dailyPlan(all, s, 100).queue.length, 0);
  assert.equal(dailyPlan(all, s, 101).today, 0);
  s.goal = 1;
  assert.equal(dailyPlan(all, s, 101).queue.length, 1);
  assert.equal(
    localDay(new Date(2026, 2, 9)) - localDay(new Date(2026, 2, 8)),
    1,
  );
});
test("missed and uncertain cards take priority and are retired after successful practice", () => {
  const s = fresh();
  const missed = cardId(all[1], 2),
    unsure = cardId(all[0], 1);
  s.history[missed] = schedule(undefined, "again", 10);
  s.history[unsure] = schedule(undefined, "hard", 10);
  assert.equal(dailyPlan(all, s, 10).trouble.length, 2);
  assert.equal(dailyPlan(all, s, 11).due, 1);
  assert.deepEqual(
    dailyPlan(all, s, 12)
      .queue.slice(0, 2)
      .map((x) => x.id),
    [missed, unsure],
  );
  s.history[missed] = schedule(s.history[missed], "good", 12, true);
  assert.equal(dailyPlan(all, s, 12).trouble.length, 1);
  assert.equal(schedule(s.history[missed], "good", 12).interval, 3);
  assert.equal(schedule(s.history[missed], "good", 12).daily, 12);
  assert.equal(schedule(s.history[missed], "good", 15).interval, 6);
  assert.equal(
    schedule({ ...s.history[missed], interval: 48 }, "good", 88).interval,
    60,
  );
  assert.equal(schedule(s.history[missed], "again", 15).misses, 2);
});
test("new questions follow completed exercises and invalid progress is refused", () => {
  const s = fresh();
  s.done.push(all.at(-1).exercise);
  assert.ok(
    dailyPlan(all, s, 10).queue.every((c) => c.check.exercise === s.done[0]),
  );
  for (const bad of [
    null,
    {},
    { goal: 0 },
    { goal: 6 },
    { history: [] },
    { history: { bad: {} } },
    { done: [123] },
    { saved: ["#wrong"] },
  ]) {
    assert.equal(
      validStudy(
        bad === null ? null : Object.keys(bad).length ? { ...s, ...bad } : bad,
      ),
      false,
    );
  }
});
test("D1 migrations match Better Auth and account deletion cleans up content", async () => {
  const db = new DatabaseSync(":memory:");
  try {
    for (const file of readdirSync("migrations")
      .filter((f) => f.endsWith(".sql"))
      .sort())
      db.exec(readFileSync("migrations/" + file, "utf8"));
    const plan = await getMigrations({
      database: db,
      plugins: [username()],
      emailAndPassword: { enabled: true },
    });
    assert.equal(
      plan.toBeCreated.length +
        plan.toBeAdded.length +
        plan.toBeAddedIndexes.length,
      0,
    );
    db.exec(`INSERT INTO user(id,name,email,emailVerified,createdAt,updatedAt) VALUES ('u','test','test@accounts.invalid',0,1,1);
 INSERT INTO comments(exercise,user_id,body) VALUES ('test','u','hello');
 INSERT INTO reports(comment_id,user_id) VALUES(1,'u');
 INSERT INTO learning VALUES ('u',1,'{}');
 DELETE FROM user WHERE id='u';`);
    for (const table of ["comments", "reports", "learning"])
      assert.equal(db.prepare("SELECT count(*) AS n FROM " + table).get().n, 0);
  } finally {
    db.close();
  }
});
