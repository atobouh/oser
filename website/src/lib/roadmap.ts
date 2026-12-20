import { readFileSync } from "node:fs";
import { marked, type Tokens } from "marked";

// The public document is the only source for lessons, project groups and references.
const raw = readFileSync(
  "../systems-engineering-roadmap.md",
  "utf8",
).replaceAll("\r\n", "\n");
const [intro, rest] = raw.split('<a id="projects"></a>');
const [catalog, index] = rest.split('<a id="books"></a>');
const [contents, ...sections] = catalog.split(/(?=<a id="project-)/);
const [editions, techniques, dsaIndex] = index.split(
  /^### (?:Technique and source index|Data structures and algorithms index)$/m,
);
const clean = (s: string) => s.replaceAll("`", "").trim();
const targets = new Map<string, string>([
  ["Projects", "roadmap"],
  ["Study paths", "guide"],
  ["Books and editions", "library"],
  ["Technique and source index", "techniques"],
  ["Data structures and algorithms index", "dsa"],
]);
const anchor =
  /<a id="(project|build)-([^"]+)"(?: data-legacy="([^"]+)")?><\/a>\s*#{2,3} (.+)/g;
const meta = new Map<
  string,
  { id: string; code: string; title: string; legacy?: string }
>();
const first = new Map<string, string>();
const used = new Set<string>();
let parent = "";
for (const [, kind, id, legacy, heading] of catalog.matchAll(anchor)) {
  const [code, ...words] = clean(heading).split(" · ");
  if (
    meta.has(id) ||
    used.has(code) ||
    !words.length ||
    targets.has(clean(heading))
  )
    throw Error("Duplicate or invalid anchor " + id);
  used.add(code);
  if (kind === "project") parent = id;
  else if (!first.has(parent)) first.set(parent, id);
  meta.set(id, { id, code, title: words.join(" · "), legacy });
  targets.set(clean(heading), id);
}
function resolve(fragment: string) {
  const title = clean(decodeURIComponent(fragment));
  const id = targets.get(title);
  if (!id) throw Error("Unknown heading " + title);
  return id;
}
function render(text: string) {
  const linked = text.replace(/\]\(#([^)]+)\)/g, (_, fragment: string) => {
    const id = resolve(fragment);
    return "](#" + (first.get(id) ?? id) + ")";
  });
  return marked.parse(linked, { async: false });
}
export const references = new Map([
  [
    "guide",
    render(
      intro
        .slice(intro.indexOf("## Getting started"))
        .replace(/\n\[All projects\].*$/m, ""),
    ),
  ],
  ["techniques", render(techniques)],
]);
export const bookNotes = render(
  editions.slice(editions.indexOf("**§"), editions.indexOf("### Systems")),
);
// The offline study guide and the Workspace paths must agree on study order.
const tables = marked
  .lexer(intro)
  .filter((token): token is Tokens.Table => token.type === "table");
const foundationTable = tables.find(
  (table) => table.header[0]?.text === "Foundation stage",
);
const specializationTable = tables.find(
  (table) => table.header[0]?.text === "Specialization",
);
if (!foundationTable || !specializationTable)
  throw Error("Missing study path table");
const projectIds = (text: string) =>
  Array.from(text.matchAll(/\]\(#([^)]+)\)/g), (m) => resolve(m[1]));
const specializations = new Map<
  string,
  { work: string; portfolio: string; ids: string[] }
>();
for (const [title, work, projects, portfolio] of specializationTable.rows) {
  const ids = projectIds(projects.text);
  if (!work.text || !portfolio.text || specializations.has(title.text))
    throw Error("Invalid specialization: " + title.text);
  specializations.set(title.text, {
    work: work.text,
    portfolio: portfolio.text,
    ids,
  });
}
const shortNames = new Map<string, string>();
export const groups = contents
  .split(/^### /m)
  .slice(1)
  .map((section) => {
    const [header, ...lines] = section.trim().split("\n");
    const [kind, name] = header.split(" · ");
    const ids: string[] = [];
    const optionalIds: string[] = [];
    for (const line of lines.filter((l) => l.startsWith("- "))) {
      const match = line.match(
        /^- \[(\w+) · (.+)\]\(#([^)]+)\)( · Optional)?$/,
      );
      if (!match) throw Error("Invalid catalog row " + line);
      const [, code, label, fragment, optional] = match;
      const id = resolve(fragment);
      if (
        meta.get(id)?.code !== code ||
        !first.has(id) ||
        (optional && kind !== "Specialization") ||
        ids.includes(id) ||
        optionalIds.includes(id) ||
        (shortNames.has(id) && shortNames.get(id) !== label)
      )
        throw Error("Invalid catalog row " + line);
      shortNames.set(id, label);
      (optional ? optionalIds : ids).push(id);
    }
    if (
      !ids.length ||
      !name ||
      !["Foundation", "Specialization"].includes(kind)
    )
      throw Error("Empty or invalid group " + header);
    const summary = specializations.get(name);
    if (kind === "Specialization" && summary?.ids.join() !== ids.join())
      throw Error("Study guide and catalog disagree for " + name);
    return {
      name,
      ids,
      optionalIds,
      foundation: kind === "Foundation",
      summary: summary && { work: summary.work, portfolio: summary.portfolio },
    };
  });
const stages = groups.filter((g) => g.foundation);
if (stages.length !== foundationTable.rows.length)
  throw Error("Study guide and catalog have different Foundation stage counts");
for (const [i, [title, order]] of foundationTable.rows.entries()) {
  if (
    title.text !== stages[i].name ||
    projectIds(order.text).join() !== stages[i].ids.join()
  )
    throw Error("Study guide and catalog disagree for " + title.text);
}
if (groups.filter((g) => !g.foundation).length !== specializations.size)
  throw Error("Study guide and catalog have different track counts");
export type Group = (typeof groups)[number];
const citations = new Map<string, Set<string>>();
export const lessons = new Map<string, string>();
export const overviews = new Map<string, string>();
export const projects = sections.map((section) => {
  const [overview, ...chunks] = section.split('<a id="build-');
  const id = overview.split('"')[1].slice("project-".length);
  const { code, legacy } = meta.get(id)!;
  const name = shortNames.get(id);
  const path = overview.match(/^\*\*Path\*\* — (.+)/m)![1].trim();
  const environment = overview
    .match(/^\*\*Environment\*\* — (.+)/m)?.[1]
    .trim();
  const prerequisites = Array.from(
    overview
      .match(/^\*\*Builds on\*\* — (.*)/m)![1]
      .matchAll(/\]\(#([^)]+)\)/g),
    (m) => resolve(m[1]),
  );
  const notes = overview
    .slice(overview.indexOf("**Path**"), overview.indexOf("[Study paths]"))
    // Keep path, platform and prerequisites together above the project brief.
    .replace(/\n\n(?=\*\*(?:Environment|Builds on)\*\*)/g, "  \n")
    .replace(/^- (?:\*\*)?\[.*$/gm, "");
  if (
    !name ||
    !notes.includes("**Read and investigate**") ||
    !notes.includes("**First pass**")
  )
    throw Error("Incomplete overview " + id);
  const html = render(notes);
  const builds = chunks.map((chunk) => {
    const key = chunk.split('"')[0];
    const build = meta.get(key)!;
    const text = chunk.split("\n[Project ")[0];
    const platform = clean(text.match(/\*\*Platform\*\* — (.+)/)![1]);
    const body = text.slice(text.indexOf("#### Description")).trim();
    if (
      lessons.has(key) ||
      !body.includes("#### Concepts to learn") ||
      !body.includes("**Scope**") ||
      !build.code.startsWith(code)
    )
      throw Error("Invalid build " + key);
    for (const [, book] of body.matchAll(/\*([^*\n]+)\* · /g)) {
      if (book.trim() !== book) continue;
      if (!citations.has(book)) citations.set(book, new Set());
      citations.get(book)!.add(key);
    }
    lessons.set(key, render(body.replace(/^#### /gm, "## ")));
    overviews.set(key, html);
    return {
      ...build,
      platform,
      optional: build.title.endsWith(" · Optional"),
    };
  });
  if (builds[0]?.code !== code + "a" || builds.at(-1)?.code !== code + " final")
    throw Error("Invalid sequence " + name);
  return { id, code, legacy, name, path, environment, prerequisites, builds };
});
export type Project = (typeof projects)[number];
export type Build = Project["builds"][number];
const entries = editions.split("\n").filter((line) => /^\| \[?\*/.test(line));
const cited = new Map<string, Set<string>>();
for (const [name, ids] of citations) {
  const row = entries.find((l) => l.split("*")[1].includes(name));
  if (!row) throw Error("Missing book " + name);
  const all = cited.get(row) ?? new Set<string>();
  for (const id of ids) all.add(id);
  cited.set(row, all);
}
export const books = entries
  .map((line) => {
    const ids = cited.get(line);
    if (!ids?.size) throw Error("Unassigned book: " + line.slice(0, 60));
    const [title, author, access] = line.split(" | ");
    const url = title.match(/\]\(([^)]+)\)/)?.[1];
    if (!!url !== access.startsWith("Free"))
      throw Error("Check access for " + title);
    return {
      name: title.split("*")[1],
      author,
      access: render(access),
      url,
      ids: [...ids],
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));
export type Book = (typeof books)[number];
export const topics = dsaIndex
  .split("\n")
  .filter((l) => l.startsWith("| "))
  .slice(2)
  .map((line) => {
    const [name, category, focus, links] = line.slice(2, -2).split(" | ");
    const ids = links.split(" · ").map((link) => {
      const [, label, fragment] = link.match(/^\[([^\]]+)\]\(#([^)]+)\)$/)!;
      const id = resolve(fragment);
      if (meta.get(id)?.code !== label || !lessons.has(id))
        throw Error("Invalid DSA reference " + link);
      return id;
    });
    return { name, category, focus, ids };
  });
export type Topic = (typeof topics)[number];
