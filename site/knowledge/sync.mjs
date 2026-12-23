import { globSync, readFileSync, writeFileSync } from "node:fs";
import { registry, materialize } from "../../src/lib/knowledge.ts";
const read = (file) => readFileSync(file, "utf8");
const docs = registry(read("knowledge/sources.md"));
const check = process.argv.includes("--check");
const pages = globSync([
  "curriculum/**/*.md",
  "knowledge/topics/*.md",
  "knowledge/goals/*.md",
]);
const changed = [];
for (const file of pages) {
  const raw = read(file);
  const { portable } = materialize(raw, file, docs);
  if (raw !== portable) changed.push({ file, portable });
}
if (check && changed.length)
  throw Error(
    "Run npm run knowledge:sync for " + changed.map((c) => c.file).join(", "),
  );
for (const entry of changed) writeFileSync(entry.file, entry.portable);
console.log(
  docs.size +
    " registered documents · " +
    pages.length +
    " Markdown files · " +
    changed.length +
    " updated",
);
