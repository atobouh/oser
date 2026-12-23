import { posix as path } from "node:path";
import { registry, materialize, applications, type Use } from "./knowledge";
import sourcesMd from "../../knowledge/sources.md?raw";
import practice from "../../site/practice.json";
import paths from "../../site/paths.json";

export interface Page {
  file: string;
  source: string;
  title: string;
  position?: number | "final";
  route: string;
  uses: Use[];
  lang?: string;
}

export const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N} -]/gu, "")
    .replaceAll(" ", "-");

const home = "README.md";
// Published files keep their GitHub edit paths. New files use their names as slugs.
const aliases = new Map(Object.entries(paths));
function routeId(file: string) {
  if (file === home) return "";
  const folder = path.dirname(file);
  const stem = path.basename(file, ".md").toLowerCase();
  if (folder === ".") return stem;
  const old = folder.match(/^([a-z]?\d\d)-/i)?.[1].toLowerCase();
  const project = (old && aliases.get(old)) || folder;
  if (path.basename(file) === home) return project;
  const published = old && aliases.get(stem);
  return published || project + "/" + stem;
}

export function prefix(page: Page) {
  if (page.position === "final") return "Final project · ";
  return page.position ? "Exercise " + page.position + " · " : "";
}

export const documents = registry(sourcesMd);
const pages = new Map<string, Page>();
const routes = new Set<string>();
// Raw imports keep edits visible to Astro's dev server. The files stay usable in GitHub and Obsidian.
const sources = import.meta.glob<string>("/curriculum/**/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});
for (const [name, raw] of Object.entries(sources)) {
  const file = name.slice("/curriculum/".length);
  const { source, uses } = applications(
    materialize(raw, file, documents).inline,
    file,
  );
  const lang = practice.find((p) =>
    file.startsWith(p.slug + "-practice/"),
  )?.lang;
  const heading = source.match(/^# (.+)/)?.[1];
  if (!heading) throw Error(`${file} needs a title`);
  const title = heading.replaceAll("\x60", "");
  const id = routeId(file);
  const route = id ? "/" + id + "/" : "/";
  if (
    routes.has(route) ||
    aliases.has(id) ||
    (id && !/^[a-z0-9-]+(?:\/[a-z0-9-]+)?$/.test(id))
  )
    throw Error("Invalid or repeated page path in " + file);
  routes.add(route);
  pages.set(file, { file, source, title, route, uses, lang });
}

export function resolve(file: string, dest: string) {
  const [address, fragment] = dest.split("#");
  const target = address ? path.join(path.dirname(file), address) : file;
  const page = pages.get(target);
  if (!page) throw Error(`Broken Markdown link in ${file}: ${dest}`);
  if (
    fragment &&
    !page.source
      .split("\n")
      .some(
        (line) =>
          /^#+ /.test(line) && slug(line.replace(/^#+ /, "")) === fragment,
      )
  )
    throw Error(`Missing heading in ${file}: ${dest}`);
  return { page, fragment };
}

export const index = resolve(home, home).page;
export const navigation = [
  "Roadmap",
  "Prerequisites",
  "Topics",
  "Goals",
  "Guide",
  "Books",
  "DSA",
  "Techniques",
].map((label) => ({
  label,
  route: label === "Roadmap" ? "/" : "/" + label.toLowerCase() + "/",
}));

export interface Neighbors {
  project: Page;
  before?: Page;
  after?: Page;
}
export const neighbors = new Map<string, Neighbors>();
const projectPages: Page[] = [];
const projects = new Map<string, Page[]>();
const projectRow = /^- \[([^\]]+)\]\(([^)]+\/README\.md)\)( · Optional)?$/;
const exerciseRows = /^(\d+\. |\*\*)\[.+?\]\(([^/)]+\.md)\)/gm;

// Shared projects appear in several sections but have one exercise order and one export.
function projectEntry(file: string) {
  const project = resolve(home, file).page;
  let exercises = projects.get(file);
  if (!exercises) {
    const rows = [...project.source.matchAll(exerciseRows)];
    exercises = rows.map(([, marker, dest], i) => {
      const exercise = resolve(file, dest).page;
      const final = marker === "**";
      if (final !== (i === rows.length - 1))
        throw Error("Expected one final project at the end of " + file);
      if (!exercise.route.startsWith(project.route))
        throw Error("Exercise outside its project: " + exercise.file);
      exercise.position = final ? "final" : i + 1;
      return exercise;
    });
    if (exercises.length < 2 || new Set(exercises).size !== exercises.length)
      throw Error("Check exercise list in " + file);
    projects.set(file, exercises);
    projectPages.push(project, ...exercises);
    for (const [i, exercise] of exercises.entries()) {
      neighbors.set(exercise.file, {
        project,
        before: exercises[i - 1],
        after: exercises[i + 1],
      });
    }
  }
  return {
    project,
    exercises: exercises.slice(0, -1),
    final: exercises[exercises.length - 1],
  };
}

const [intro, ...sections] = index.source
  .split("\n## Reference")[0]
  .split("\n## ");
export { intro };
export const groups = sections.map((section) => {
  const [name, ...lines] = section.trim().split("\n");
  const entries = lines
    .filter((line) => line.trim())
    .map((line) => {
      const match = line.match(projectRow);
      if (!match) return { kind: "text" as const, source: line };
      const [, label, file, optional] = match;
      const first = projects.size === 0;
      return {
        kind: "project" as const,
        label,
        first,
        optional: !!optional,
        ...projectEntry(file),
      };
    });
  return { name, id: slug(name), entries };
});

export const ordered = [
  index,
  resolve(home, "prerequisites.md").page,
  resolve(home, "toolchain.md").page,
  resolve(home, "guide.md").page,
  resolve(home, "study-paths.md").page,
  ...projectPages,
  ...["books", "techniques", "dsa"].map(
    (name) => resolve(home, name + ".md").page,
  ),
];
for (const page of pages.values()) {
  if (page.position && !page.uses.length)
    throw Error("Missing applications in " + page.file);
  if (!ordered.includes(page))
    throw Error("Not listed in the roadmap: " + page.file);
}
