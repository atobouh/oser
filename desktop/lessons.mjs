// Turns the curriculum's Foundation lessons into data for the app, at build time.
import { readdirSync, readFileSync } from "node:fs";
import { Marked } from "marked";

export const PROJECTS = [
  ["unix", "01-unix-tools", "Unix commands"],
  ["text", "02-text", "Text parsing"],
  ["lru", "03-cache", "LRU cache"],
  ["shell", "04-shell", "Unix shell"],
  ["alloc", "05-allocators", "Memory allocators"],
  ["vm", "06-memory", "Virtual memory"],
  ["broker", "07-broker", "Message broker"],
  ["records", "08-records", "Binary records"],
  ["search", "09-search", "Parallel search"],
  ["tcp", "12-tcp", "TCP server"],
];

// Which built-in test suite (from the Workshop) fits each Unix exercise, in order.
const SUITES = ["echo", "echo", "cat", "wc", "hexdump", "head", "cp", "grep", "command-suite"];

const marked = new Marked({
  renderer: {
    // Web links open in the browser; links between lesson files are just text here.
    link({ href, tokens }) {
      const text = this.parser.parseInline(tokens);
      return /^https?:/.test(href) ? `<a href="${href}" target="_blank">${text}</a>` : text;
    },
  },
});

export function files(folder) {
  const dir = new URL(`../curriculum/${folder}/`, import.meta.url);
  // Only the numbered list counts; prose may link ahead.
  const listed = [...readFileSync(new URL("README.md", dir), "utf8").matchAll(/^\d+\.\s.*\(([^)\s]+\.md)\)/gm)].map((m) => m[1]);
  const order = (f) => listed.indexOf(f) + 1 || Infinity;
  return readdirSync(dir).filter((f) => f.endsWith(".md") && f !== "README.md").sort((a, b) => order(a) - order(b)).map((f) => readFileSync(new URL(f, dir), "utf8"));
}

export function parseLesson(source) {
  source = source.replace(/\r\n/g, "\n");
  const refs = (source.match(/^\[@[^\]]+\]: \S+$/gm) ?? []).join("\n");
  // The toolchain pointer leads to a page the app doesn't carry.
  const body = source.replace(/^\[@[^\]]+\]: \S+$/gm, "").replace(/<!--[\s\S]*?-->/g, "").replace(/^\[Practice the local toolchain\].*$/gm, "");
  const html = (md) => marked.parse(`${md.trim()}\n\n${refs}`).trim();
  const inline = (md) => html(md).replace(/^<p>|<\/p>$/g, "");

  const title = body.match(/^# (.+)$/m)[1].replace(/`/g, "").replace(/ · Optional$/, "");
  const platform = body.match(/^\*\*Platform\*\* — (.+)$/m)?.[1] ?? "";
  const [intro, rest = ""] = body.replace(/^# .+$/m, "").replace(/^\*\*Platform\*\* — .+$/m, "").split(/^## Concepts to learn$/m);
  const scopeAt = rest.search(/^\*\*Scope\*\* — /m);
  const scope = scopeAt < 0 ? "" : rest.slice(scopeAt).replace(/^\*\*Scope\*\* — /, "");
  const list = scopeAt < 0 ? rest : rest.slice(0, scopeAt);

  const concepts = list.split(/^(?=\d+\. \*\*)/m).filter((c) => /^\d+\. \*\*/.test(c)).map((chunk) => {
    const name = chunk.match(/^\d+\. \*\*(.+?)\*\*/)[1];
    const [text, review = ""] = chunk.replace(/^\d+\. \*\*.+?\*\*.*$/m, "").split("<details><summary>Review questions</summary>");
    const questions = [...review.matchAll(/<details><summary>(.+?)<\/summary>([\s\S]+?)<\/details>/g)].map((m) => ({ q: m[1].trim(), a: m[2].trim() }));
    const misconception = review.match(/Common misconception<\/strong>\s*“(.+?)”/)?.[1] ?? "";
    const prose = text.replace(/^ {3}/gm, "").replace(/\\$/gm, "");
    // Reading lists go after the explanation, set apart.
    const reading = prose.match(/^\*\*(Book|Books|Also|Book background)\*\*.*$/gm) ?? [];
    const explanation = prose.replace(/^\*\*(Book|Books|Also|Book background)\*\*.*$/gm, "");
    return { name: inline(name), text: html(explanation), reading: reading.map(inline), questions, misconception };
  });

  // The one thing to try before reading on gets its own box.
  const opening = html(intro).replace(/<p><strong>Try first<\/strong> — ([\s\S]*?)<\/p>/, '<aside class="try"><b>Try first</b><p>$1</p></aside>');
  return { title, platform, language: /C\+\+/.test(platform) ? "cpp" : "c", intro: opening, concepts, scope: scope ? inline(scope) : "" };
}

export function lessons() {
  return PROJECTS.map(([id, folder, name]) => ({
    id,
    name,
    exercises: files(folder).map((source, k) => ({ id: `${id}-${k + 1}`, suite: id === "unix" ? SUITES[k] : null, ...parseLesson(source) })),
  }));
}
