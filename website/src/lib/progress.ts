import type { Build, Group, Project } from "./roadmap";
export const progressKey = "ser:progress:v2";
export const legacyKey = "ser:progress";
export const previewKey = "tusper:progress";
export type Progress = { done: string[]; saved: string[]; path: string };

// Keep selections from the original subjects and the job title preview.
const previousTracks = new Map([
  ["OS and Kernel Engineer", "OS and Kernels"],
  ["Network Software Engineer", "Networking"],
  ["Distributed Systems Engineer", "Distributed Systems"],
  ["Systems Performance Engineer", "Systems Performance"],
  ["Linux kernel and drivers", "OS and Kernels"],
  ["Architecture and optimization", "Systems Performance"],
  ["Storage and filesystems", "Distributed Systems"],
  ["Distributed systems", "Distributed Systems"],
  ["Darwin and macOS", "OS and Kernels"],
  ["Kernel testing and reliability", "OS and Kernels"],
]);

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
    path:
      typeof value.path === "string"
        ? (previousTracks.get(value.path) ?? value.path)
        : "Foundation",
  };
}
export const toggle = (items: string[], id: string) =>
  items.includes(id) ? items.filter((v) => v !== id) : [...items, id];

export const required = (builds: Build[]) => builds.filter((b) => !b.optional);
export const nextBuild = (builds: Build[], done: string[]) =>
  builds.find((b) => !b.optional && !done.includes(b.id));
export const nextInPath = (
  sequence: Build[],
  current: Build,
  done: string[] = [],
) => {
  const index = sequence.findIndex((b) => b.id === current.id);
  return index < 0 ? undefined : nextBuild(sequence.slice(index + 1), done);
};
export type Path = {
  name: string;
  projects: Project[];
  optionalProjects?: Project[];
  stages: Group[];
  summary?: Group["summary"];
};

export function paths(projects: Project[], groups: Group[]): Path[] {
  const selectProjects = (ids: string[]) =>
    ids.map((id) => projects.find((p) => p.id === id)!);
  const foundation = groups.filter((g) => g.foundation);
  const tracks = groups.filter((g) => !g.foundation);
  return [
    {
      name: "Foundation",
      projects: foundation.flatMap((g) => selectProjects(g.ids)),
      stages: foundation,
    },
    ...tracks.map((g) => ({
      name: g.name,
      summary: g.summary,
      projects: selectProjects(g.ids),
      optionalProjects: selectProjects(g.optionalIds),
      stages: [],
    })),
    { name: "Browse", projects, stages: [] },
  ];
}
