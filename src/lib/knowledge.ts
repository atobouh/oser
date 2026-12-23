// Pure, build-time model. The CLI and Astro use the same parser.
export type SourceMap = Map<string, string>;
export type Use = { key: string; title: string; topics: string[] };
export type Topic = {
  id: string;
  title: string;
  area: string;
  file: string;
  needs: string[];
  parent?: string;
  explanation: string;
  experiment: string;
  reading: string;
};
const valid = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const footer = "<!-- Generated source links · npm run knowledge:sync -->";

export function registry(raw: string): SourceMap {
  const docs = new Map<string, string>();
  const seen = new Set<string>();
  const lines = raw.replaceAll("\r\n", "\n").split("\n");
  const start = lines.findIndex((row) => row.startsWith("- ["));
  if (start < 0) throw Error("Missing source list");
  for (const row of lines.slice(start).filter(Boolean)) {
    const match = /^- \[([a-z0-9-]+)\]\((https:\/\/[^\s()<>"#]+)\)$/.exec(row);
    if (!match) throw Error("Expected a source entry in " + row);
    const [, id, url] = match;
    const parsed = new URL(url);
    if (
      !valid.test(id) ||
      docs.has(id) ||
      seen.has(url) ||
      parsed.username ||
      parsed.password
    )
      throw Error("Invalid or duplicate source " + id);
    docs.set(id, url);
    seen.add(url);
  }
  if (!docs.size) throw Error("The source registry is empty");
  return docs;
}

export function materialize(raw: string, file: string, docs: SourceMap) {
  const pieces = raw.replaceAll("\r\n", "\n").split(footer);
  if (
    pieces.length > 2 ||
    (pieces[1] ?? "")
      .split("\n")
      .some((line) => line && !/^\[@[^\]]+\]: https:\/\/\S+$/.test(line))
  )
    throw Error(file + ": unexpected content in generated footer");
  const text = pieces[0].trimEnd();
  const references = new Map<string, string>();
  const inline = text.replace(/\]\[@([^\]\n]+)\]/g, (_, key: string) => {
    const [id, fragment, extra] = key.split("#");
    const address = docs.get(id);
    if (
      !address ||
      extra !== undefined ||
      (fragment !== undefined && !/^[A-Za-z0-9._=-]+$/.test(fragment))
    )
      throw Error(file + ": unknown or invalid source " + key);
    const url = address + (fragment ? "#" + fragment : "");
    references.set(key, url);
    return "](" + url + ")";
  });
  if (text.includes("](https://") || inline.includes("][@"))
    throw Error(file + ": register external links in knowledge/sources.md");
  const appendix = references.size
    ? "\n\n" +
      footer +
      "\n\n" +
      [...references].map(([k, v]) => "[@" + k + "]: " + v).join("\n")
    : "";
  return { inline, portable: text + appendix + "\n", references };
}

export function applications(raw: string, file: string) {
  const uses: Use[] = [];
  const keys = new Set<string>();
  const source = raw.replace(
    /^(\d+\. \*\*(.+?)\*\*) <!-- use ([\w-]+) \| ([\w -]+) -->$/gm,
    (_, line, title, key, names: string) => {
      const topics = names.split(" ");
      if (
        keys.has(key) ||
        !valid.test(key) ||
        new Set(topics).size !== topics.length ||
        !topics.every((t) => valid.test(t))
      )
        throw Error(file + ": invalid or repeated application " + key);
      keys.add(key);
      uses.push({ key, title, topics });
      return line;
    },
  );
  if (
    source.includes("<!-- use") ||
    (source.match(/^\d+\. \*\*/gm)?.length ?? 0) !== uses.length
  )
    throw Error(file + ": every numbered concept needs a use key and topic");
  return { uses, source };
}

export function acyclic(edges: Map<string, string[]>, kind: string) {
  const visited = new Set<string>();
  function walk(id: string, stack: string[]) {
    if (visited.has(id)) return;
    const next = edges.get(id);
    const path = [...stack, id];
    if (!next || stack.includes(id))
      throw Error(
        kind +
          " " +
          (!next ? "missing reference" : "cycle") +
          ": " +
          path.join(" → "),
      );
    if (new Set(next).size !== next.length)
      throw Error("Duplicate " + kind + " for " + id);
    for (const dep of next) walk(dep, path);
    visited.add(id);
  }
  for (const id of edges.keys()) walk(id, []);
  return [...visited];
}

export function concepts(files: Record<string, string>, docs: SourceMap) {
  const topics = new Map<string, Topic>();
  for (const [file, raw] of Object.entries(files).sort(([a], [b]) =>
    a.localeCompare(b),
  )) {
    const [heading, ...items] = materialize(raw, file, docs).inline.split(
      "\n\n## ",
    );
    const area = /^# (.+)$/.exec(heading)?.[1];
    if (!area || !items.length) throw Error("Invalid topic area " + file);
    for (const item of items) {
      const [title, meta, explanation, attempt, first, ...more] =
        item.split("\n\n");
      const match =
        /^\*\*Key\*\* ([a-z0-9-]+)(?: · \*\*Needs\*\* ([a-z0-9, -]+))?(?: · \*\*Part of\*\* ([a-z0-9-]+))?$/.exec(
          meta,
        );
      const experiment = attempt?.match(/^\*\*Try it\*\* — (.+)$/)?.[1];
      const reading = first?.match(
        /^\*\*Start with\*\* — (\[.+?\]\(https:\/\/.*)$/,
      )?.[1];
      if (
        !match ||
        !valid.test(match[1]) ||
        !title ||
        !explanation ||
        !experiment ||
        !reading ||
        more.length ||
        /[<>\n]/.test(title + explanation + experiment + reading)
      )
        throw Error(file + ": invalid concept " + title);
      const [, id, before, parent] = match;
      if (topics.has(id)) throw Error("Duplicate topic " + id);
      topics.set(id, {
        id,
        title,
        area,
        file,
        needs: before?.split(", ") ?? [],
        parent,
        explanation,
        experiment,
        reading,
      });
    }
  }
  const order = acyclic(
    new Map([...topics].map(([id, t]) => [id, t.needs])),
    "prerequisite",
  );
  acyclic(
    new Map([...topics].map(([id, t]) => [id, t.parent ? [t.parent] : []])),
    "hierarchy",
  );
  return { topics, order };
}

export type Path = { id: string; name: string; steps: string[] };
export type Goal = Path & {
  file: string;
  aim: string;
  assumes: string;
  reasons: string[];
};

export function goal(
  file: string,
  raw: string,
  routes: Map<string, string>,
): Goal {
  const id = file.split("/").at(-1)!.replace(/\.md$/, "");
  const [head, aim, base, links, ...extra] = raw
    .replaceAll("\r\n", "\n")
    .trim()
    .split("\n\n");
  const name = head.match(/^# (.+)$/)?.[1],
    assumes = base?.match(/^\*\*Starting point\*\* — (.+)$/)?.[1];
  if (!valid.test(id) || !name || !aim || !assumes || !links || extra.length)
    throw Error("Invalid goal " + file);
  const steps: string[] = [],
    reasons: string[] = [];
  for (const row of links.split("\n")) {
    const match = row.match(
      /^1\. \[[^\]]+\]\(\.\.\/\.\.\/curriculum\/([a-zA-Z0-9/-]+\.md)\) — (.+)$/,
    );
    if (!match) throw Error("Invalid goal step " + row);
    const route = routes.get(match[1]);
    if (!route || steps.includes(route))
      throw Error("Missing or repeated goal step in " + file + ": " + match[1]);
    steps.push(route);
    reasons.push(match[2]);
  }
  return { id, file, name, aim, assumes, steps, reasons };
}
