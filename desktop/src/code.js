// The source listing, with the line about to run marked.
const WORDS = /\b(int|char|const|struct|static|void|for|while|if|else|return|continue|break|sizeof|unsigned|size_t)\b/g;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

function colour(line) {
  return line
    .split(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/)
    .map((part, i) => (i % 2 ? `<i class="s">${esc(part)}</i>` : esc(part).replace(WORDS, '<i class="k">$1</i>').replace(/\b(\d+)\b/g, '<i class="n">$1</i>')))
    .join("");
}

export function listing(trace, line, max = 24) {
  // Long files scroll so the running line stays in view.
  const first = Math.max(0, Math.min(line - Math.ceil(max / 2), trace.source.length - max));
  return `<ol class="code">${trace.source
    .slice(first, first + max)
    .map((text, i) => `<li class="${first + i + 1 === line ? "at" : ""}"><b>${first + i + 1}</b><code>${colour(text)}</code></li>`)
    .join("")}</ol>`;
}
