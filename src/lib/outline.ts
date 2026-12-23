import type { Catalog, Project } from "../ide/catalog";

// The standalone reader needs only titles and relationships for its sidebar.
export function outline({ tracks, pages, paths }: Catalog) {
  const titles: Record<string, string> = {};
  for (const track of tracks)
    for (const project of track.projects)
      for (const route of project.lessons) titles[route] = pages[route].title;
  const careers = paths.filter(
    (p) => pages["/goals/" + p.id + "/"]?.kind === "goal",
  );
  return { tracks, titles, careers };
}
export type Outline = ReturnType<typeof outline>;

export function careerProjects(tree: Outline, steps: string[]) {
  const projects = tree.tracks.flatMap((t) => t.projects);
  const groups: Project[] = [];
  for (const step of steps) {
    const project = projects.find((p) => p.lessons.includes(step))!;
    if (groups.at(-1)?.route !== project.route)
      groups.push({ ...project, lessons: [] });
    groups.at(-1)!.lessons.push(step);
  }
  return groups;
}

export type Result = {
  title: string;
  href: string;
  kind: string;
  terms: string;
};
let index: Promise<Result[]> | undefined;
export async function lookup(query: string) {
  index ??= fetch("/find.json")
    .then((res) => {
      if (!res.ok) throw new Error("Search unavailable");
      return res.json();
    })
    .catch((error) => {
      index = undefined;
      throw error;
    });
  const items = await index;
  const words = query.split(/\s+/);
  const matches = items.map((item) => {
    const title = item.title.toLowerCase();
    const all = (title + " " + item.href + " " + item.terms).toLowerCase();
    const score =
      title === query
        ? 5
        : title.startsWith(query)
          ? 4
          : title.includes(query)
            ? 3
            : words.every((w) => title.includes(w))
              ? 2
              : words.every((w) => all.includes(w))
                ? 1
                : 0;
    return { item, score };
  });
  return matches
    .filter((m) => m.score)
    .sort((a, b) => b.score - a.score)
    .map((m) => m.item);
}
