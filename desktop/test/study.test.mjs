import { test } from "node:test";
import assert from "node:assert/strict";
import { lessons } from "../lessons.mjs";
import { addCards, due, grade } from "../src/study/review.js";

test("every Foundation lesson parses with concepts and answered questions", () => {
  const all = lessons().flatMap((p) => p.exercises);
  assert.equal(all.length, 74);
  for (const e of all) {
    assert.ok(e.title && e.intro.includes("Description"), e.id);
    assert.ok(e.concepts.length, `${e.id} has no concepts`);
    for (const c of e.concepts) {
      assert.ok(c.questions.length, `${e.id} ${c.name} has no questions`);
      assert.ok(c.text, `${e.id} ${c.name} has no text`);
    }
  }
});

test("review spaces out what you know and brings back what you miss", () => {
  const cards = {};
  assert.equal(addCards(cards, ["a", "b"], "2026-03-01"), 2);
  assert.equal(addCards(cards, ["a"], "2026-03-09"), 0);
  cards.a = grade(cards.a, true, "2026-03-01");
  assert.equal(cards.a.due, "2026-03-02");
  cards.a = grade(cards.a, true, "2026-03-02");
  assert.equal(cards.a.due, "2026-03-05");
  assert.deepEqual(due(cards, "2026-03-04"), ["b"]);
  assert.deepEqual(grade(cards.a, false, "2026-03-05"), { box: 0, due: "2026-03-06" });
});
