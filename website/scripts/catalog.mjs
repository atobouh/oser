import { projects } from "../src/lib/roadmap.ts";
import { writeFileSync } from "node:fs";
writeFileSync(
  "worker/catalog.json",
  JSON.stringify(
    Object.fromEntries(projects.map((p) => [p.id, p.builds.map((b) => b.id)])),
  ),
);
