import { ordered, documents, neighbors } from "../lib/curriculum";
import {
  goals,
  topics,
  builds,
  order,
  paths,
  usesOf,
  prepare,
} from "../lib/library";
import { threadId } from "../lib/thread";

// A portable index for editors and reviewers. No Workshop or user data is read.
const keys = new Map([...documents].map(([id, url]) => [url, id]));
function citations(markdown: string) {
  return [...markdown.matchAll(/\]\((https:\/\/[^)\n]+)\)/g)].map(([, url]) => {
    const [doc, location] = url.split("#");
    const key = keys.get(doc);
    if (!key) throw Error("Missing source in knowledge export " + url);
    return key + (location ? "#" + location : "");
  });
}
export function GET() {
  const pages = ordered.map((page) => {
    const { file, route, title, position, source, uses } = page;
    const parts = source.split(/^\d+\. \*\*/m).slice(1);
    return {
      file,
      route,
      title,
      position,
      id: position ? threadId(file) : route,
      project: neighbors.get(file)?.project.route,
      buildsOn: builds.get(route),
      topics: usesOf(page),
      background: prepare(page),
      citations: citations(source),
      reviews:
        source.match(/<details><summary>[^<]+<\/summary>[^<\n]+<\/details>/g)
          ?.length ?? 0,
      uses: uses.map((use, i) => ({
        ...use,
        citations: citations(parts[i].split("**Scope**")[0]),
      })),
    };
  });
  return Response.json({
    version: 1,
    sources: Object.fromEntries(documents),
    pages,
    concepts: [...topics.values()].map((t) => ({
      ...t,
      citations: citations(t.reading),
    })),
    dependencyOrder: order,
    paths: paths.filter((p) => !goals.some((g) => g.id === p.id)),
    goals,
  });
}
