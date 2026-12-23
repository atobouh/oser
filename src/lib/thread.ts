import legacy from "../../site/legacy.json" with { type: "json" };

// Workspace stored slugs in D1. Ignore the older numeric hash aliases.
// Use the Markdown file so headings, route names and project order can change.
const originals = new Map(
  Object.entries(legacy)
    .filter(
      ([slug, code]) =>
        /^[a-z]/.test(slug) && /^[a-z]?\d{2}(?:[a-z]|-final)$/.test(code),
    )
    .map(([slug, code]) => [code, slug]),
);

export function threadId(file: string) {
  const stem = file.slice(0, -3).toLowerCase();
  const code = stem.split("/").at(-1)!;
  const practice = /^([a-z0-9]+)-practice\/([a-z0-9-]+)$/.exec(stem);
  if (practice) return "practice-" + practice[1] + "-" + practice[2];
  return originals.get(code) ?? "exercise-" + stem.replace("/", "-");
}
