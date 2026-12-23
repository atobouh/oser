import { readFileSync, writeFileSync } from "node:fs";
const { concepts, pages, paths, goals, sources } = JSON.parse(
  readFileSync("dist/knowledge.json"),
);
const tasks = pages.filter((p) => p.position);
const byRoute = new Map(pages.map((p) => [p.route, p]));
const original = tasks.filter((p) => !p.project.endsWith("-practice/"));
const regions = Map.groupBy(concepts, (c) => c.area);
const apps = new Map(
  concepts.map((t) => [t.id, tasks.filter((p) => p.topics.includes(t.id))]),
);
const projects = (occurrences) => new Set(occurrences.map((p) => p.project));
const distinct = [...apps.values()].filter((rows) => projects(rows).size === 1);
const introductions = concepts.filter(
  (t) => !original.some((p) => p.topics.includes(t.id)),
);
const refs = new Map(concepts.map((c) => [c.id, c]));
const link = (id) => {
  const c = refs.get(id);
  return (
    "[" +
    c.title +
    "](" +
    c.file.slice("/knowledge/".length) +
    "#" +
    c.title
      .toLowerCase()
      .replace(/[^\p{L}\p{N} -]/gu, "")
      .replaceAll(" ", "-") +
    ")"
  );
};
const item = (p) =>
  "[" + p.route.slice(1, -1) + "](../curriculum/" + p.file + ")";
const out = [
  "# Where concepts appear",
  "Generated from the build with `npm run knowledge:report`. Inspect [the research questions](RESEARCH.md), [the editorial decisions](REVIEW.md) and [the sequencing review](SEQUENCE.md) before using the counts.",
  "The mapping covers " +
    concepts.length +
    " shared concepts and " +
    tasks.reduce((n, p) => n + p.uses.length, 0) +
    " scoped applications in " +
    tasks.length +
    " assignments. The source registry holds " +
    Object.keys(sources).length +
    " distinct document addresses. Section links stay with their use. Names in book citations without a URL remain in the prose.",
  "The first " +
    original.length +
    " assignments are the existing core roadmap. The other " +
    (tasks.length - original.length) +
    " are the optional Workshop language sets. " +
    introductions.length +
    " concepts appear only in those sets. " +
    introductions.map((t) => link(t.id)).join(" · ") +
    ".",
  "Of the " +
    concepts.length +
    " concepts, " +
    (concepts.length - distinct.length) +
    " reach more than one project, " +
    distinct.length +
    " stay within one project, and " +
    distinct.filter((rows) => rows.length === 1).length +
    " have a single exercise or final. A repeat can be a reference or an extension. It is evidence of a place to practice, never proof of mastery.",
  "## Sequence checks",
  "For each route the scan starts empty. At each step it credits the topics explicitly linked at that step, then flags direct prerequisites that have not appeared yet. These are useful orientation links. The scan does not credit prose in earlier overviews, prove that optional work was done, or recursively require entire predecessor projects. Foundational assumptions are spelled out in each goal.",
  "| Route | Steps | Topics | Background needed before a first mapped use |\n| --- | ---: | ---: | --- |",
];
for (const path of [...paths, ...goals]) {
  const covered = new Set(),
    early = new Set();
  for (const step of path.steps) {
    const p = byRoute.get(step);
    p.topics.forEach((id) => covered.add(id));
    p.background
      .filter((id) => !covered.has(id))
      .forEach((id) => early.add(id));
  }
  out[out.length - 1] +=
    "\n| " +
    path.name +
    " | " +
    path.steps.length +
    " | " +
    covered.size +
    " | " +
    (early.size ? [...early].sort().join(", ") : "None in this scan") +
    " |";
}
out.push(
  "## Concept matrix",
  "Left to right follows first appearance in the full map. A second project is selected when possible. The full list of task applications, prerequisites, parent links and source locators is available in the build at `/knowledge.json`. Open the corresponding topic on the site for the complete reverse index.",
);
for (const [area, items] of regions) {
  out.push("### " + area);
  const rows = [
    "| Concept | Direct preparation | First use | Different project or next use | Tasks / projects |",
    "| --- | --- | --- | --- | ---: |",
  ];
  for (const t of items) {
    const uses = apps.get(t.id),
      next = uses.find((r) => r.project !== uses[0].project) ?? uses[1];
    rows.push(
      "| " +
        link(t.id) +
        " | " +
        (t.needs.join(", ") || "—") +
        " | " +
        item(uses[0]) +
        " | " +
        (next ? item(next) : "Single use") +
        " | " +
        uses.length +
        " / " +
        projects(uses).size +
        " |",
    );
  }
  out.push(rows.join("\n"));
}
const md = out.join("\n\n") + "\n";
const file = "knowledge/COVERAGE.md";
if (process.argv.includes("--check")) {
  if (readFileSync(file, "utf8") !== md)
    throw Error("Regenerate the coverage report after editing links");
} else writeFileSync(file, md);
console.log(out.slice(2, 5).join("\n"));
