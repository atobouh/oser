import { posix } from "node:path";
import { ordered, prefix, slug } from "./curriculum";
import { goals, topics, inverse, byArea } from "./library";
const relative = (from: string, to: string) =>
  posix.relative(posix.dirname(from), to);
const names = new Map(ordered.map((p) => [p.route, p]));
const link = (file: string, route: string) => {
  const page = names.get(route)!;
  return "[" + page.title + "](" + relative(file, page.file) + ")";
};
const concept = (file: string, id: string) =>
  "[" +
  topics.get(id)!.title +
  "](" +
  relative(file, "topics/" + id + ".md") +
  ")";

export function downloads() {
  const files = new Map<string, string>();
  for (const p of ordered) {
    let i = 0;
    const source = p.source.replace(/^(\d+\. \*\*.+?\*\*)$/gm, (_, heading) => {
      const use = p.uses[i++];
      return (
        heading +
        "\n\n   **Topic pages** — " +
        use.topics.map((k) => concept(p.file, k)).join(" · ")
      );
    });
    files.set(p.file, source.replace(/^# /, "# " + prefix(p)));
  }
  for (const [id, t] of topics) {
    const file = "topics/" + id + ".md";
    const rows = ["# Concept · " + t.title, t.explanation];
    if (t.parent) rows.push("**Part of** — " + concept(file, t.parent));
    if (t.needs.length)
      rows.push(
        "**Helpful first** — " +
          t.needs.map((k) => concept(file, k)).join(" · "),
      );
    rows.push("**Try it** — " + t.experiment, "**Start with** — " + t.reading);
    const related = [...topics.values()].filter(
      (another) => another.parent === id || another.needs.includes(id),
    );
    if (related.length)
      rows.push(
        "**Related topics** — " +
          related.map((c) => concept(file, c.id)).join(" · "),
      );
    rows.push(
      "## Use it in a project",
      [
        ...new Set(
          inverse.get(id)!.map((a) => "- " + link(file, a.page.route)),
        ),
      ].join("\n"),
    );
    files.set(file, rows.join("\n\n"));
  }
  const index = ["## Career paths"];
  for (const goal of goals) {
    const file = "goals/" + goal.id + ".md";
    index.push("- [" + goal.name + "](" + file + ")");
    files.set(
      file,
      [
        "# Career path · " + goal.name,
        goal.aim,
        "**Starting point** — " + goal.assumes,
        goal.steps
          .map((r, i) => "1. " + link(file, r) + " — " + goal.reasons[i])
          .join("\n"),
      ].join("\n\n"),
    );
  }
  index.push("\n## Concepts");
  for (const [area, entries] of byArea)
    index.push(
      "\n### " + area,
      entries.map((t) => "- " + concept("README.md", t.id)).join("\n"),
    );
  files.set("README.md", files.get("README.md")! + "\n\n" + index.join("\n"));
  return files;
}

export function singleFile(files: Map<string, string>) {
  return (
    [...files]
      .map(([file, source]) =>
        source
          .replace(/^(#+) /gm, "#$1 ")
          .replace(/\]\(([^)]+\.md(?:#[^)]*)?)\)/g, (m, dest: string) => {
            if (dest.startsWith("https://")) return m;
            const [filename, fragment] = dest.split("#");
            const to = posix.join(posix.dirname(file), filename);
            const text = files.get(to);
            const title = (
              fragment
                ? text
                    ?.split("\n")
                    .find(
                      (h) =>
                        /^#+ /.test(h) &&
                        slug(h.replace(/^#+ /, "")) === fragment,
                    )
                : text?.split("\n")[0]
            )
              ?.replace(/^#+ /, "")
              .replaceAll("`", "");
            if (!title)
              throw Error("Broken export from " + file + " to " + dest);
            return (
              "](#" +
              encodeURIComponent(title)
                .replaceAll("(", "%28")
                .replaceAll(")", "%29") +
              ")"
            );
          }),
      )
      .join("\n\n---\n\n")
      .replace(/^## /, "# ") + "\n"
  );
}
