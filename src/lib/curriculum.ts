import { posix as path } from "node:path";

export interface Page {
  file: string;
  source: string;
  title: string;
  code: string;
  route: string;
}

export const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N} -]/gu, "")
    .replaceAll(" ", "-");

const home = "README.md";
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
  const source = raw.replaceAll("\r\n", "\n").trim();
  const heading = source.match(/^# (.+)/)?.[1];
  if (!heading) throw Error(`${file} needs a title`);
  const title = heading.replaceAll("\x60", "");
  const code = title.split(" · ")[0];
  const id =
    file === home ? "" : file.includes("/") ? slug(code) : file.slice(0, -3);
  const route = id ? "/" + id + "/" : "/";
  if (routes.has(route) || !/^[a-z0-9-]*$/.test(id))
    throw Error("Invalid or repeated page code in " + file);
  routes.add(route);
  pages.set(file, { file, source, title, code, route });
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
const exerciseRows = /^- (?:\*\*)?\[.+?\]\(([^/)]+\.md)\)/gm;

// Shared projects appear in several sections but have one exercise order and one export.
function projectEntry(file: string) {
  const project = resolve(home, file).page;
  let exercises = projects.get(file);
  if (!exercises) {
    exercises = [...project.source.matchAll(exerciseRows)].map(
      (m) => resolve(file, m[1]).page,
    );
    if (!exercises.length || new Set(exercises).size !== exercises.length)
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
  return { project, exercises };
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
  resolve(home, "guide.md").page,
  ...projectPages,
  ...["books", "techniques", "dsa"].map(
    (name) => resolve(home, name + ".md").page,
  ),
];
for (const page of pages.values()) {
  if (!ordered.includes(page))
    throw Error("Not listed in the roadmap: " + page.file);
}
