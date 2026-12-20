import { test } from "node:test";
import assert from "node:assert/strict";
import { groupReading, lessonSections } from "../src/lib/reader.ts";
import { lessons, overviews } from "../src/lib/roadmap.ts";

test("all builds retain their full brief, output, reading and scope", () => {
  for (const [id, html] of lessons) {
    const parts = lessonSections(html);
    assert.ok(parts, id);
    const paragraphs = overviews.get(id).match(/<p>.*?<\/p>/gs);
    assert.equal(paragraphs.length, 4, id);
    assert.match(paragraphs[0], /<strong>Builds on<\/strong>/, id);
    assert.doesNotMatch(paragraphs[1], /^<p><strong>/, id);
    const { description, outputTitle, output, concepts, scope } = parts;
    assert.equal(
      `<h2>Description</h2>${description}<h2>${outputTitle}</h2>${output}<h2>Concepts to learn</h2>${concepts}<p><strong>Scope</strong> — ${scope}</p>`,
      html.trim(),
      id,
    );
    assert.equal(output.includes("<pre>"), html.includes("<pre>"), id);
    assert.equal(
      groupReading(concepts)
        .replaceAll('<span class="explanation">', "")
        .replaceAll('<span class="reading">', "<br>")
        .replaceAll("</span>", ""),
      concepts,
      id,
    );
  }
  assert.equal(lessonSections("<p>Unstructured lesson</p>"), undefined);
});
