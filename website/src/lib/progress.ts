import type { Build, Group, Project } from "./roadmap";
export const progressKey = "ser:progress:v2";
export const legacyKey = "ser:progress";
export const previewKey = "tusper:progress";
export type Progress = { done: string[]; saved: string[]; path: string };

export function readProgress(
  storage: Pick<Storage, "getItem">,
  projects: Project[],
): Progress {
  const current = storage.getItem(progressKey);
  const value =
    JSON.parse(
      current ??
        storage.getItem(legacyKey) ??
        storage.getItem(previewKey) ??
        "{}",
    ) ?? {};
  function ids(
    items: unknown,
    entries: { id: string; legacy?: string }[],
  ): string[] {
    if (!Array.isArray(items)) return [];
    const strings = items.filter((i): i is string => typeof i === "string");
    return [
      ...new Set(
        strings.map((id) => entries.find((e) => e.legacy === id)?.id ?? id),
      ),
    ];
  }
  return {
    done: ids(
      value.done,
      projects.flatMap((p) => p.builds),
    ),
    saved: ids(value.saved, projects),
    path: typeof value.path === "string" ? value.path : "Foundation",
  };
}
export const toggle = (items: string[], id: string) =>
  items.includes(id) ? items.filter((v) => v !== id) : [...items, id];

export const required = (builds: Build[]) => builds.filter((b) => !b.optional);
export const nextBuild = (builds: Build[], done: string[]) =>
  builds.find((b) => !b.optional && !done.includes(b.id));
export const nextInPath = (sequence: Build[], current: Build) => {
  const index = sequence.findIndex((b) => b.id === current.id);
  return index < 0
    ? undefined
    : sequence.slice(index + 1).find((b) => !b.optional);
};
export function paths(projects: Project[], groups: Group[]) {
  const groupProjects = (g: Group) =>
    g.ids.map((id) => projects.find((p) => p.id === id)!);
  const foundation = groups.filter((g) => g.foundation);
  const tracks = groups.filter((g) => !g.foundation);
  return [
    {
      name: "Foundation",
      projects: foundation.flatMap(groupProjects),
      stages: foundation,
    },
    ...tracks.map((g) => ({
      name: g.name,
      projects: groupProjects(g),
      stages: [] as Group[],
    })),
    { name: "Browse", projects, stages: [] as Group[] },
  ];
}
export type Path = ReturnType<typeof paths>[number];
