import { globSync, writeFileSync } from "node:fs";
import { threadId } from "../src/lib/thread.ts";

const ids = globSync("curriculum/*/*.md")
  .filter((file) => !file.endsWith("README.md"))
  .map((file) => threadId(file.slice("curriculum/".length)))
  .sort();
if (
  !ids.length ||
  new Set(ids).size !== ids.length ||
  ids.some((id) => !/^[a-z0-9-]+$/.test(id))
)
  throw Error("Every exercise needs a unique, valid discussion ID.");
writeFileSync("worker/catalog.json", JSON.stringify(ids));
