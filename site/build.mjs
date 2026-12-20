// One Markdown file per page. The order of the links in each README determines navigation.
import {
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
  copyFileSync,
} from "node:fs";
import { posix as path } from "node:path";
import { execFileSync } from "node:child_process";
import { marked } from "marked";

const github = "https://github.com/sampsn/oser";
const discord = "https://discord.gg/T8PPGwX8hq";
const read = (file) => readFileSync(file, "utf8");
const escape = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const link = (url, text) => `<a href="${escape(url)}">${escape(text)}</a>`;
const slug = (text) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N} -]/gu, "")
    .replaceAll(" ", "-");
const pages = new Map(),
  routes = new Set();
const home = "README.md";
const navigation = new Map([
  [home, "Roadmap"],
  ["guide.md", "Guide"],
  ["books.md", "Books"],
  ["dsa.md", "DSA"],
  ["techniques.md", "Techniques"],
]);

for (const file of readdirSync("curriculum", { recursive: true }).sort()) {
  if (!file.endsWith(".md")) continue;
  const source = read("curriculum/" + file)
    .replaceAll("\r\n", "\n")
    .trim();
  const heading = source.match(/^# (.+)/)?.[1];
  if (!heading) throw Error(`${file} needs a title`);
  const title = heading.replaceAll("\x60", "");
  const code = title.split(" · ")[0];
  const id =
    file === home ? "" : file.includes("/") ? slug(code) : file.slice(0, -3);
  const route = id ? "/" + id + "/" : "/";
  if (routes.has(route) || !/^[a-z0-9-]*$/.test(id))
    throw Error("Invalid or repeated page code in " + file);
  routes.add(route);
  pages.set(file, { file, source, title, code, route });
}
function resolve(file, dest) {
  const [address, fragment] = dest.split("#");
  const target = address ? path.join(path.dirname(file), address) : file;
  const page = pages.get(target);
  if (!page) throw Error(`Broken Markdown link in ${file}: ${dest}`);
  if (
    fragment &&
    !page.source
      .split("\n")
      .some(
        (line) =>
          /^#+ /.test(line) && slug(line.replace(/^#+ /, "")) === fragment,
      )
  )
    throw Error(`Missing heading in ${file}: ${dest}`);
  return { page, fragment };
}
const groups = [],
  order = new Map();
const projectFiles = [];
const projectRows = /^- \[([^\]]+)\]\(([^)]+\/README\.md)\)( · Optional)?$/gm;
const exerciseRows = /^- (?:\*\*)?\[.+?\]\(([^/)]+\.md)\)/gm;
const index = pages.get(home);
for (const [line, name] of index.source.matchAll(/^## (.+)$/gm)) {
  if (name !== "Reference") groups.push(name);
}
for (const [, label, file] of index.source.matchAll(projectRows)) {
  if (order.has(file)) continue;
  const project = resolve(home, file).page;
  const exercises = [...project.source.matchAll(exerciseRows)].map(
    (m) => resolve(file, m[1]).page,
  );
  if (!exercises.length || new Set(exercises).size !== exercises.length)
    throw Error("Check exercise list in " + file);
  order.set(file, exercises);
  projectFiles.push(project, ...exercises);
}
const ordered = [
  index,
  pages.get("guide.md"),
  ...projectFiles,
  ...["books", "techniques", "dsa"].map((s) => pages.get(s + ".md")),
];
for (const page of pages.values())
  if (!ordered.includes(page))
    throw Error("Not listed in the roadmap: " + page.file);

// Keep semantic column headers and copy their text to narrow-screen row labels.
function labelCells(table) {
  const labels = [...table.matchAll(/<th>(.*?)<\/th>/gs)].map((m) =>
    m[1].replace(/<[^>]+>/g, ""),
  );
  let i = 0;
  return table.replaceAll("<th>", '<th scope="col">').replace(/<td>/g, () => {
    const text = labels[i++ % labels.length];
    return `<td><span class="cell-label" aria-hidden="true">${text}</span>`;
  });
}

function html(file, source) {
  const rendered = marked
    .parse(source)
    .replace(/href="([^"]+)"/g, (_, dest) => {
      if (dest.startsWith("https://")) return `href="${dest}"`;
      const { page, fragment } = resolve(file, dest);
      return `href="${page.route}${fragment ? "#" + fragment : ""}"`;
    })
    .replace(
      /<h2>([^<>]+)<\/h2>/g,
      (_, name) => `<h2 id="${slug(name)}">${name}</h2>`,
    );
  // Raw HTML in lesson files is limited to native disclosure and paragraph markup.
  if (
    /<(?:script|style|iframe|object|embed|img|form|svg|base|link|meta)\b|\son\w+\s*=/i.test(
      rendered,
    )
  )
    throw Error("Unexpected active content in " + file);
  return rendered
    .replace(/<table>.*?<\/table>/gs, labelCells)
    .replaceAll(
      "<details><summary>Review questions</summary>",
      '<details class="review"><summary>Review questions</summary>',
    )
    .replace(
      /<details><summary>([^<]+)<\/summary>([^<]*)<\/details>/g,
      '<details class="question"><summary>$1</summary><p class="answer"><b>Answer</b> $2</p></details>',
    );
}

function directory() {
  let first = true;
  const body = index.source
    .split("\n## Reference")[0]
    .replace(projectRows, (_, label, file, optional) => {
      const project = pages.get(file);
      const links = order
        .get(file)
        .map((b) => `<li>${link(b.route, b.title)}</li>`)
        .join("\n");
      const open = first ? " open" : "";
      first = false;
      return `\n<details${open}>\n<summary>${escape(label)}${optional ? " <small>(optional)</small>" : ""}</summary>
<ul><li>${link(project.route, "Project notes and prerequisites")}</li>
${links}</ul></details>\n`;
    });
  // Index rows above already contain website URLs. Render Markdown around the lists.
  return (
    body
      .split(/(<details[\s\S]*?<\/details>)/)
      .map((part) => (part.startsWith("<details") ? part : html(home, part)))
      .join("")
      .replace(/(<h2 [^>]+>.*?<\/h2>)/g, "</section><section>$1")
      .replace("</section>", "") + "</section>"
  );
}
function neighbors(page) {
  if (!page.file.includes("/") || order.has(page.file)) return "";
  const project = pages.get(path.dirname(page.file) + "/README.md");
  const list = order.get(project.file),
    i = list.indexOf(page);
  const before = list[i - 1],
    after = list[i + 1];
  return `<nav class="neighbors" aria-label="Exercise navigation">
    ${before ? link(before.route, "Previous · " + before.code) : ""}
    <span>${link(project.route, project.title)}</span>
    ${after ? link(after.route, "Next · " + after.code) : link("/", "All projects")}
  </nav>`;
}

function document(page, body) {
  const { title, route, file } = page;
  const nav = [...navigation].map(([f, label]) =>
    f === file
      ? `<b aria-current="page">${label}</b>`
      : link(pages.get(f).route, label),
  );
  const directory = `<nav class="directory" aria-label="Directory">
    <div>${nav.join(" ")}</div>
    <div><strong>Projects</strong>${groups.map((g) => link("/#" + slug(g), g)).join(" ")}</div>
  </nav>`;
  const edit = file
    ? link(github + "/edit/main/curriculum/" + file, "Edit this page") +
      " · " +
      link(
        github +
          "/issues/new?template=content.yml&title=" +
          encodeURIComponent(title + " — "),
        "Suggest a change",
      )
    : "";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)} · OSER</title>
<meta name="description" content="Learn C, C++, operating systems, networking and distributed systems through practical projects in the Open Systems Engineering Roadmap.">
<link rel="canonical" href="https://oser.cc${route}">
<link rel="icon" type="image/svg+xml" href="/oser.svg">
<script src="/mode.js"></script>
${file === home ? '<script src="/legacy.js" defer></script>' : ""}
<link rel="stylesheet" href="/style.css">
</head>
<body>
<header>
  <a class="brand" href="/" aria-label="OSER home">~oser/</a>
  <nav aria-label="Community">${link(github, "GitHub")} ${link(discord, "Discord")}</nav>
  <button type="button" id="mode" hidden>Light mode</button>
  <details class="mobile"><summary>Menu</summary>${directory}</details>
</header>
<aside>${directory}</aside>
<main>${body}</main>
<footer>${edit}
<p>Download <a href="/systems-engineering-roadmap.md" download>Markdown</a> · <a href="/systems-engineering-roadmap.zip" download>Obsidian ZIP</a></p>
<p>OSER · Gabriel Sampson and contributors · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · ${link(github + "/blob/main/PRIVACY.md", "Privacy")}</p>
</footer>
</body></html>\n`;
}

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist");
for (const f of ["style.css", "mode.js", "oser.svg", "_headers"])
  copyFileSync("site/" + f, "dist/" + f);
for (const page of ordered) {
  const nav = neighbors(page);
  const body =
    page === index
      ? directory()
      : nav + html(page.file, page.source) + (nav ? "<hr>" + nav : "");
  mkdirSync("dist" + page.route, { recursive: true });
  writeFileSync("dist" + page.route + "index.html", document(page, body));
}
writeFileSync(
  "dist/404.html",
  document(
    { title: "Page not found", route: "/" },
    "<h1>Page not found</h1><p>Return to the <a href='/'>roadmap</a> to find a project.</p>",
  ),
);

// Old OSER URLs used hash routes. Only redirect known IDs to local static paths.
const legacy = JSON.parse(read("site/legacy.json"));
for (const [old, id] of Object.entries(legacy))
  if (!routes.has("/" + id + "/"))
    throw Error("Unknown legacy destination " + old);
writeFileSync(
  "dist/legacy.js",
  `const routes = new Map(Object.entries(${JSON.stringify(legacy)}));
function followOldLink() {
  const id = routes.get(location.hash.slice(1));
  if (id) location.replace("/" + id + "/");
}
followOldLink();
window.addEventListener("hashchange",followOldLink);\n`,
);

// Keep editable sources and both offline downloads in sync.
const single = ordered
  .map(({ source, file }) =>
    source
      .replace(/^(#+) /gm, "#$1 ")
      .replace(/\]\(([^)]+\.md(?:#[^)]*)?)\)/g, (m, dest) => {
        if (dest.startsWith("https://")) return m;
        const { page, fragment } = resolve(file, dest);
        const title = fragment
          ? page.source
              .split("\n")
              .map((s) => s.replace(/^#+ /, ""))
              .find((t) => slug(t) === fragment)
          : page.title;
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
  .replace(/^## /, "# ");
writeFileSync("dist/systems-engineering-roadmap.md", single + "\n");
execFileSync("python3", [
  "-c",
  `
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
with ZipFile("dist/systems-engineering-roadmap.zip", "w", compression=ZIP_DEFLATED) as archive:
    for path in sorted(Path("curriculum").rglob("*.md")):
        archive.write(path)
`,
]);
console.log(
  `${order.size} projects, ${projectFiles.length - order.size} exercises, ${pages.size} pages`,
);
