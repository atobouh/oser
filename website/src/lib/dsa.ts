import type { Project, Topic } from "./roadmap";

export type Filters = { query: string; category: string; project: string };

export function locateTopics(topics: Topic[], projects: Project[]) {
  return topics.map((topic) => {
    const locations = projects
      .map((p) => ({
        id: p.id,
        code: p.code,
        name: p.name,
        builds: p.builds.filter((b) => topic.ids.includes(b.id)),
      }))
      .filter((p) => p.builds.length);
    return { ...topic, locations };
  });
}

const normalize = (text: string) =>
  text
    .toLowerCase()
    .replace(/[-–’']/g, " ")
    .trim();

export function filterTopics(
  index: ReturnType<typeof locateTopics>,
  filters: Filters,
) {
  const terms = normalize(filters.query).split(/\s+/).filter(Boolean);
  return index.flatMap((topic) => {
    if (filters.category && topic.category !== filters.category) return [];
    const locations = topic.locations.filter(
      (p) => !filters.project || filters.project === p.id,
    );
    if (!locations.length) return [];
    const text = normalize(
      [
        topic.name,
        topic.focus,
        ...locations.flatMap((p) => [
          p.name,
          ...p.builds.map((b) => b.code + " " + b.title),
        ]),
      ].join(" "),
    );
    return terms.every((term) =>
      /^[a-z]?[0-9]+(?:[a-z]|final)$/.test(term)
        ? locations.some((p) =>
            p.builds.some(
              (b) => b.code.toLowerCase().replace(" ", "") === term,
            ),
          )
        : text.includes(term),
    )
      ? [{ ...topic, locations }]
      : [];
  });
}
