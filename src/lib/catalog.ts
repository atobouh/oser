import { groups, ordered, neighbors, index, intro } from "./curriculum";
import { exampleChecks } from "./checks";
import { threadId } from "./thread";
import { article, references, paths } from "./library";
import { html } from "./markdown";

// The same document order and renderer as the static Directory.
export function buildCatalog() {
  const tracks = groups.map(({ id, name, entries }) => {
    let stage: string | undefined;
    const projects = entries.flatMap((entry) => {
      if (entry.kind === "text") {
        if (entry.source.startsWith("### ")) stage = entry.source.slice(4);
        return [];
      }
      return [
        {
          label: entry.label,
          stage,
          route: entry.project.route,
          optional: entry.optional,
          lessons: [...entry.exercises, entry.final].map((page) => page.route),
        },
      ];
    });
    return { id, name, projects };
  });
  const pages = Object.fromEntries(
    ordered
      .filter((p) => p.route !== "/")
      .map((page) => {
        const platform = page.source.match(/^\*\*Platform\*\* — (.*)/m)?.[1];
        return [
          page.route,
          {
            title: page.title,
            file: page.file,
            thread: page.position ? threadId(page.file) : undefined,
            position: page.position,
            platform,
            checks: page.position
              ? exampleChecks(page.source, page.file)
              : undefined,
            lang: page.lang,
            project: neighbors.get(page.file)?.project.route,
            body: article(page),
          },
        ];
      }),
  );
  const home = {
    title: index.title,
    intro: html(index.file, intro),
    sections: groups.map(({ name, id, entries }) => ({
      name,
      id,
      entries: entries.map((entry) =>
        entry.kind === "text"
          ? { kind: entry.kind, html: html(index.file, entry.source) }
          : {
              kind: entry.kind,
              first: entry.first,
              route: entry.project.route,
            },
      ),
    })),
  };
  const library = Object.fromEntries(
    references.map(({ route, ...ref }) => [route, ref]),
  );
  return {
    tracks,
    pages: { ...pages, ...library },
    home,
    paths,
  };
}
