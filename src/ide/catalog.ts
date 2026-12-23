import { manualReference } from "./manual.js";

export type Project = {
  label: string;
  stage?: string;
  route: string;
  optional: boolean;
  lessons: string[];
};
export type Track = { id: string; name: string; projects: Project[] };
export type Page = {
  title: string;
  kind?: string;
  edit?: string;
  file?: string;
  body: string;
  project?: string;
  thread?: string;
  lang?: string;
  position?: number | "final";
  platform?: string;
  checks?: import("../lib/checks").ExampleCheck[];
};
export type Exercise = Page &
  Required<Pick<Page, "thread" | "project" | "position" | "platform">>;
export type Catalog = {
  paths: import("../lib/knowledge").Path[];
  tracks: Track[];
  pages: Record<string, Page>;
  home: {
    title: string;
    intro: string;
    sections: {
      name: string;
      id: string;
      entries: (
        | { kind: "text"; html: string }
        | { kind: "project"; first: boolean; route: string }
      )[];
    }[];
  };
};

export async function loadCatalog() {
  const response = await fetch("/lab.json");
  if (!response.ok) throw Error("Could not load the curriculum.");
  const data: Catalog = await response.json();
  const { tracks } = data;
  const projects = new Map<string, Project & { track: string }>();
  const ordered: string[] = [];
  for (const track of tracks)
    for (const project of track.projects) {
      if (projects.has(project.route)) continue;
      projects.set(project.route, { ...project, track: track.name });
      ordered.push(...project.lessons);
    }
  return { ...data, projects, ordered };
}
export type Curriculum = Awaited<ReturnType<typeof loadCatalog>>;
export const label = (p: Page) =>
  p.position === "final" ? "Final project" : "Exercise " + p.position;
export const layouts = ["split", "tabs", "guided"];
export const github = "https://github.com/sampsn/oser";
export const discord = "https://discord.gg/T8PPGwX8hq";

// Authored Markdown stays ordinary HTML. Preserve hrefs for modified clicks,
// and explain which external references open in the local manual.
export function linkContent(
  node: HTMLElement,
  pages: Catalog["pages"],
  layout: string,
  route: string,
) {
  for (const a of node.querySelectorAll<HTMLAnchorElement>("a[href]")) {
    if (a.origin !== location.origin) {
      const manual = manualReference(a);
      if (manual) a.title = "Open " + manual + " in the editor";
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      continue;
    }
    if (a.hasAttribute("data-reader") || a.hasAttribute("download")) continue;
    const dest = a.dataset.dest || a.pathname;
    if (!pages[dest] && dest !== "/") continue;
    a.dataset.dest = dest;
    a.href =
      "/" +
      layout +
      (pages[dest]?.project
        ? dest + a.hash
        : route + "?read=" + encodeURIComponent(dest) + a.hash);
    if (dest === route) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
}
