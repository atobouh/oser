import { marked } from "marked";
import { resolve, slug } from "./curriculum";

// Keep semantic column headers and copy their text to narrow-screen row labels.
function labelCells(table: string) {
  const labels = [...table.matchAll(/<th>(.*?)<\/th>/gs)].map((m) =>
    m[1].replace(/<[^>]+>/g, ""),
  );
  let i = 0;
  return table.replaceAll("<th>", '<th scope="col">').replace(/<td>/g, () => {
    const text = labels[i++ % labels.length];
    return `<td><span class="cell-label" aria-hidden="true">${text}</span>`;
  });
}

export function html(file: string, source: string) {
  // Use the project name and current position in the two compact indexes.
  if (file === "techniques.md" || file === "dsa.md") {
    source = source.replace(
      /\[([^\]\n]+?) · [^\]\n]+\]\(([^)\n]+\.md)\)/g,
      (link, name, dest) => {
        if (dest.startsWith("https://")) return link;
        const { position } = resolve(file, dest).page;
        if (!position) return link;
        const label = position === "final" ? "final" : "#" + position;
        return "[" + name + "\u00a0" + label + "](" + dest + ")";
      },
    );
  }
  const rendered = marked
    .parse(source, { async: false })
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
