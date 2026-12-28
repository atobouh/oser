// Bundles everything, fonts included, so the app never touches the network.
import { build } from "esbuild";
import { cpSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { lessons } from "./lessons.mjs";
import { course } from "./course.mjs";

// Exercise titles, in the order each project's README links them.
const FOLDERS = { unix: "01-unix-tools", text: "02-text", lru: "03-cache", shell: "04-shell", alloc: "05-allocators", vm: "06-memory", broker: "07-broker", records: "08-records", search: "09-search", tcp: "12-tcp" };
const titles = {};
for (const [id, folder] of Object.entries(FOLDERS)) {
  const dir = `../curriculum/${folder}/`;
  // Only the numbered list counts; prose may link ahead.
  const listed = [...readFileSync(dir + "README.md", "utf8").matchAll(/^\d+\.\s.*\(([^)\s]+\.md)\)/gm)].map((m) => m[1]);
  const files = readdirSync(dir).filter((f) => f.endsWith(".md") && f !== "README.md");
  const order = (f) => (listed.indexOf(f) + 1 || Infinity);
  files.sort((a, b) => order(a) - order(b));
  titles[id] = files.map((f) => readFileSync(dir + f, "utf8").split("\n")[0].replace(/^# |`/g, ""));
}
writeFileSync("src/titles.json", JSON.stringify(titles, null, 1) + "\n");

mkdirSync("dist", { recursive: true });
await build({ entryPoints: ["src/app.js"], bundle: true, minify: true, format: "iife", outfile: "dist/bundle.js" });
await build({ entryPoints: ["src/style.css"], bundle: true, minify: true, loader: { ".woff2": "dataurl", ".woff": "empty", ".json": "json" }, outfile: "dist/bundle.css" });
cpSync("src/index.html", "dist/index.html");

// The learning app.
mkdirSync("dist/app", { recursive: true });
writeFileSync("src/study/lessons.json", JSON.stringify(lessons()) + "\n");
writeFileSync("src/study/course.json", JSON.stringify(course()) + "\n");
await build({ entryPoints: ["src/study/app.js"], bundle: true, minify: true, format: "iife", outfile: "dist/app/study.js" });
await build({ entryPoints: ["src/study/style.css"], bundle: true, minify: true, loader: { ".woff2": "dataurl", ".woff": "empty" }, outfile: "dist/app/study.css" });
cpSync("src/study.html", "dist/app/index.html");
