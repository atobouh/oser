// Server only. Reuse the curated explanation and citations alongside each answer.
import { readFileSync, existsSync } from "node:fs";
import { projects, lessons } from "./roadmap.ts";
import type { Check, Question } from "./review.ts";
type Source = {
  concept: string;
  key: string;
  misconception: string;
  questions: Question[];
};
export const checks = new Map<string, Check[]>();
for (const project of projects) {
  const file = "questions/" + project.id + ".json";
  if (!existsSync(file)) {
    if (project.path === "Foundation")
      throw Error("Missing Foundation questions for " + project.code);
    continue;
  }
  const source: Record<string, Source[]> = JSON.parse(
    readFileSync(file, "utf8"),
  );
  for (const exercise of project.builds) {
    const items = [
      ...lessons
        .get(exercise.id)!
        .matchAll(
          /<li><p><strong>(.*?)<\/strong><\/p>\s*<p>(.*?)<br>(<strong>.*?)<\/p>\s*<\/li>/gs,
        ),
    ];
    const rows = source[exercise.id];
    if (
      !rows ||
      !items.length ||
      items.length !== rows.length ||
      items.length !== lessons.get(exercise.id)!.split("<li>").length - 1
    )
      throw Error("Question coverage mismatch at " + exercise.code);
    checks.set(
      exercise.id,
      items.map(([, title, explanation, reading], i) => {
        const { concept, key, questions, misconception } = rows[i];
        if (concept !== title.replace(/<.*?>/g, ""))
          throw Error("Concept changed at " + exercise.code + " " + title);
        return {
          id: exercise.id + ":" + key,
          exercise: exercise.id,
          code: exercise.code,
          title: concept,
          explanation,
          reading,
          misconception,
          questions,
        };
      }),
    );
  }
}
