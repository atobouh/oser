import {
  concepts,
  goal,
  acyclic,
  type Topic,
  type Use,
  type Path,
} from "./knowledge";
import {
  ordered,
  documents,
  groups,
  neighbors,
  resolve,
  type Page,
} from "./curriculum";
import { html } from "./markdown";

const topicFiles = import.meta.glob<string>("/knowledge/topics/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});
const goalFiles = import.meta.glob<string>("/knowledge/goals/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});
export const { topics, order } = concepts(topicFiles, documents);
const tasks = ordered.filter((p) => p.position);
const routes = new Map(tasks.map((p) => [p.file, p.route]));
const byRoute = new Map(ordered.map((p) => [p.route, p]));
export const goals = Object.entries(goalFiles)
  .map(([file, raw]) => goal(file, raw, routes))
  .sort((a, b) => a.name.localeCompare(b.name));
export const paths: Path[] = groups
  .filter((g) => g.id !== "language-practice")
  .map((g) => ({
    id: g.id,
    name: g.name,
    steps: g.entries.flatMap((e) =>
      e.kind === "project" ? [...e.exercises, e.final].map((p) => p.route) : [],
    ),
  }));
paths.push(...goals.map(({ id, name, steps }) => ({ id, name, steps })));
if (new Set(paths.map((p) => p.id)).size !== paths.length)
  throw Error("Duplicate path");
export const projects = ordered.filter((p) => p.file.endsWith("/README.md"));
export const builds = new Map(
  projects.map((p) => {
    const line = p.source.match(/^\*\*Builds on\*\* — (.+)/m)?.[1] ?? "";
    return [
      p.route,
      [...line.matchAll(/\]\(([^)]+\/README\.md)\)/g)].map(
        (m) => resolve(p.file, m[1]).page.route,
      ),
    ];
  }),
);
acyclic(builds, "project");
export const inverse = new Map<string, { page: Page; use: Use }[]>(
  [...topics.keys()].map((id) => [id, []]),
);
for (const page of tasks)
  for (const use of page.uses)
    for (const id of use.topics) {
      const hits = inverse.get(id);
      if (!hits) throw Error(page.file + ": no such topic " + id);
      hits.push({ page, use });
    }
for (const [id, hits] of inverse)
  if (!hits.length) throw Error("Give this topic an example: " + id);
export const byArea = Map.groupBy(topics.values(), (t) => t.area);
const text = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const unique = <T>(items: T[]) => [...new Set(items)];
export const topicLink = (key: string) =>
  '<a href="/topics/' + key + '/">' + text(topics.get(key)!.title) + "</a>";
const links = (keys: string[]) => keys.map(topicLink).join(" · ");
const heading = (label: string, keys: string[]) =>
  keys.length
    ? "<p><strong>" + label + "</strong> · " + links(keys) + "</p>"
    : "";
export function usesOf(page: Page) {
  return unique(page.uses.flatMap((use) => use.topics));
}
export function prepare(page: Page) {
  const ids = usesOf(page);
  return unique(ids.flatMap((id) => topics.get(id)!.needs)).filter(
    (id) => !ids.includes(id),
  );
}
export const article = (page: Page, prefix = "") => {
  const source = page.source.replace(/^# /, "# " + prefix);
  const markup = html(page.file, source);
  if (!page.position) return markup;
  let count = 0;
  // Keep the reverse links stable and group optional topic pages once per task.
  const linked = markup.replace(
    /<li>(\s*(?:<p>)?<strong>.*?<\/strong>[\s\S]*?)<\/li>/g,
    (_, inner) => {
      const use = page.uses[count++];
      if (!use) throw Error("Extra application markup " + page.file);
      return '<li id="use-' + use.key + '">' + inner + "</li>";
    },
  );
  if (count !== page.uses.length)
    throw Error("Application count mismatch " + page.file);
  const prior = prepare(page);
  const intro = prior.length
    ? '<details class="prepare"><summary>Helpful background</summary><p>' +
      links(prior) +
      "</p></details>"
    : "";
  const notes = usesOf(page);
  const reference =
    '<details class="topicPages"><summary>Related topic pages (' +
    notes.length +
    ")</summary><p>Each page has a short explanation, an experiment and other projects that use the idea.</p>" +
    notes.map((id) => "<p>" + topicLink(id) + "</p>").join("") +
    "</details>";
  return linked
    .replace(
      '<h2 id="concepts-to-learn">',
      intro + '<h2 id="concepts-to-learn">',
    )
    .replace(/(<h2 id="concepts-to-learn">[\s\S]*?<\/ol>)/, "$1" + reference);
};
const inTopic = (t: Topic) => {
  const related = [...topics.values()];
  const children = related
    .filter((node) => node.parent === t.id)
    .map((node) => node.id);
  const after = related
    .filter((node) => node.needs.includes(t.id) && node.parent !== t.id)
    .map((node) => node.id);
  const results = Map.groupBy(inverse.get(t.id)!, (x) => x.page);
  const steps = [...results]
    .map(([p, items]) => {
      const n = neighbors.get(p.file)!.project;
      return (
        "<li><small>" +
        text(n.title) +
        '</small><br><a href="' +
        p.route +
        "#use-" +
        items[0].use.key +
        '">' +
        text(p.title) +
        '</a><br><span class="muted">' +
        items
          .map((i) =>
            items.length === 1
              ? text(i.use.title.replaceAll("`", ""))
              : '<a href="' +
                p.route +
                "#use-" +
                i.use.key +
                '">' +
                text(i.use.title.replaceAll("`", "")) +
                "</a>",
          )
          .join(" · ") +
        "</span></li>"
      );
    })
    .join("");
  return (
    '<p class="trail"><a href="/topics/">Topics</a> / ' +
    text(t.area) +
    (t.parent ? " / " + topicLink(t.parent) : "") +
    "</p><h1>" +
    text(t.title) +
    "</h1><p>" +
    text(t.explanation) +
    "</p>" +
    heading("Helpful first", t.needs) +
    '<div class="experiment"><strong>Try it</strong><p>' +
    text(t.experiment) +
    "</p></div>" +
    html("README.md", "**Start with** · " + t.reading) +
    heading("In more detail", children) +
    '<h2>Use it in a project</h2><ul class="instances">' +
    steps +
    "</ul>" +
    heading("Build on this", after)
  );
};
const toc = [...byArea]
  .map(
    ([area, items]) =>
      '<details class="area"><summary>' +
      text(area) +
      " <small>(" +
      items.length +
      ")</small></summary><ul>" +
      items.map((t) => "<li>" + topicLink(t.id) + "</li>").join("") +
      "</ul></details>",
  )
  .join("");
function background(steps: string[]) {
  const seen = new Set<string>(),
    prior = new Set<string>();
  for (const r of steps) {
    const p = byRoute.get(r)!;
    usesOf(p).forEach((id) => seen.add(id));
    prepare(p)
      .filter((id) => !seen.has(id))
      .forEach((id) => prior.add(id));
  }
  return (
    '<details class="prepare"><summary>Look up background as needed</summary><p>' +
    links(order.filter((id) => prior.has(id))) +
    "</p></details>"
  );
}
const goalIndex = goals
  .map(
    (g) =>
      '<h2><a href="/goals/' +
      g.id +
      '/">' +
      text(g.name) +
      "</a></h2><p>" +
      text(g.aim) +
      "</p><small>" +
      g.steps.length +
      " steps · " +
      text(g.assumes) +
      "</small>",
  )
  .join("");
export type Reference = {
  route: string;
  title: string;
  edit: string;
  body: string;
  kind: "topic" | "goal" | "index";
};
export const references: Reference[] = [
  {
    route: "/topics/",
    title: "Topics",
    kind: "index",
    edit: "knowledge/ARCHITECTURE.md",
    body:
      "<h1>Topics</h1><p>Explore a concept, try a small experiment and find the projects that use it. Follow “Helpful first” to fill a gap or “Build on this” to go deeper.</p>" +
      toc,
  },
  {
    route: "/goals/",
    title: "Career paths",
    kind: "index",
    edit: "knowledge/ARCHITECTURE.md",
    body:
      "<h1>Career paths</h1><p>Choose the work you want to do. Each path picks projects and mini-projects from across the roadmap. Open a step to follow that path. You can switch paths and keep your files, notes and progress.</p>" +
      goalIndex,
  },
  ...[...topics.values()].map((t) => ({
    route: "/topics/" + t.id + "/",
    title: t.title,
    edit: t.file.slice(1),
    body: inTopic(t),
    kind: "topic" as const,
  })),
  ...goals.map((g) => ({
    route: "/goals/" + g.id + "/",
    title: g.name,
    edit: g.file.slice(1),
    kind: "goal" as const,
    body:
      '<p class="trail"><a href="/goals/">Career paths</a> / ' +
      g.steps.length +
      " steps</p><h1>" +
      text(g.name) +
      "</h1><p>" +
      text(g.aim) +
      "</p><p><strong>Starting point</strong> · " +
      text(g.assumes) +
      "</p>" +
      background(g.steps) +
      '<h2>Recommended mini-projects</h2><ol class="instances">' +
      g.steps
        .map(
          (r, i) =>
            '<li><a data-path="' +
            g.id +
            '" href="' +
            r +
            '">' +
            text(byRoute.get(r)!.title) +
            "</a><br>" +
            text(g.reasons[i]) +
            "</li>",
        )
        .join("") +
      "</ol>",
  })),
];
export const pathFor = (page: Page) =>
  paths.filter((p) => p.steps.includes(page.route));
export const libraryIndex = [
  ...ordered.filter((p) => p.route !== "/"),
  ...references,
].map((p) => ({
  title: p.title,
  href: p.route,
  kind:
    "kind" in p
      ? p.kind === "topic"
        ? "Concept"
        : p.kind === "goal"
          ? "Career path"
          : "Index"
      : p.position
        ? "Mini-project"
        : p.file.includes("/")
          ? "Project"
          : "Reference",
  terms:
    "source" in p
      ? [
          ...p.uses.map((u) => u.title),
          ...[...p.source.matchAll(/\[([^\]]+)\]\(https:\/\/([^/]+)\//g)].map(
            (m) => m[1] + " " + m[2],
          ),
        ].join(" ")
      : p.kind === "topic"
        ? topics.get(p.route.split("/")[2])!.area +
          " " +
          topics.get(p.route.split("/")[2])!.reading
        : "",
}));
