// The C course that leads up to the Foundation projects. Lessons are the
// Markdown files in course/; this turns them into data for the app.
import { readdirSync, readFileSync } from "node:fs";
import { marked } from "marked";

const dir = new URL("./course/", import.meta.url);
const html = (md) => marked.parse(md.trim());
const inline = (md) => marked.parseInline(md.trim());
const code = (lines) => lines.join("\n") + "\n";
// An empty block is no text at all; otherwise every line ends, as printed lines do.
const text = (lines) => (lines.length ? code(lines) : "");

// Splits a file into prose lines and fenced blocks, so that "#include" inside a
// program is never mistaken for a heading.
function tokens(source) {
  const out = [];
  let block = null;
  for (const line of source.replace(/\r\n/g, "\n").split("\n")) {
    if (block) {
      if (line === "```") {
        out.push(block);
        block = null;
      } else block.lines.push(line);
    } else if (line.startsWith("```")) block = { fence: line.slice(3), lines: [] };
    else out.push({ line });
  }
  if (block) throw new Error("a code block is never closed");
  return out;
}

export function parse(source, n) {
  const lesson = { id: `c-${n}`, n, title: "", summary: "", ideas: [], predict: null, tasks: [], questions: [] };
  let section = "intro", prose = [], idea, task, test, question;
  // Prose gathered so far goes to whatever is open.
  const flush = () => {
    const md = prose.join("\n").trim();
    prose = [];
    if (!md) return;
    if (section === "intro") lesson.summary = inline(md);
    else if (section === "idea") idea.parts.push({ html: html(md) });
    else if (section === "predict") lesson.predict.why = html(md);
    else if (section === "task") task.html += html(md);
    else if (section === "hint") task.hints.push(inline(md));
    else if (section === "question") question.a = inline(md);
  };
  for (const t of tokens(source)) {
    if (t.line === undefined) {
      const [kind, ...rest] = t.fence.split(" ");
      if (section === "idea" && kind === "c") {
        flush();
        const run = rest[0] === "run";
        const input = rest.length > 1 ? JSON.parse(rest.slice(1).join(" ")) : {};
        idea.parts.push({ code: code(t.lines), run, stdin: input.stdin ?? "", args: input.args ?? "" });
      } else if (section === "predict" && kind === "c") lesson.predict.code = code(t.lines);
      else if (section === "predict" && kind === "output") lesson.predict.output = code(t.lines);
      else if (section === "task" && kind === "c") {
        flush();
        task[rest[0]] = code(t.lines);
        if (rest[1] === "broken") task.broken = true;
      } else if (section === "test" && kind === "args") test.args = t.lines.join(" ");
      else if (section === "test" && (kind === "stdin" || kind === "stdout")) test[kind] = text(t.lines);
      else prose.push("```" + t.fence, ...t.lines, "```");
      continue;
    }
    const heading = t.line.match(/^(#{1,3}) (.+)$/);
    if (!heading) {
      prose.push(t.line);
      continue;
    }
    flush();
    const [, level, name] = heading;
    if (level === "#") lesson.title = name;
    else if (level === "##" && name === "Predict") {
      section = "predict";
      lesson.predict = { code: "", output: "", why: "" };
    } else if (level === "##" && name === "Questions") section = "questions";
    else if (level === "##" && name.startsWith("Exercise: ")) {
      section = "task";
      task = { id: `c-${n * 100 + lesson.tasks.length + 1}`, title: name.slice(10), html: "", starter: "", solution: "", broken: false, tests: [], hints: [] };
      lesson.tasks.push(task);
    } else if (level === "##") {
      section = "idea";
      idea = { title: inline(name), parts: [] };
      lesson.ideas.push(idea);
    } else if (name.startsWith("Test: ")) {
      section = "test";
      const [, title, extra] = name.slice(6).match(/^(.*?)(?:\s+(\{.*\}))?$/);
      test = { name: title, args: "", stdin: "", stdout: "", stderr: "", code: 0, ...(extra ? JSON.parse(extra) : {}) };
      task.tests.push(test);
    } else if (name === "Hint") section = "hint";
    else {
      section = "question";
      question = { q: inline(name), a: "" };
      lesson.questions.push(question);
    }
  }
  flush();
  return lesson;
}

export function course() {
  return readdirSync(dir).filter((f) => f.endsWith(".md")).sort().map((f, i) => parse(readFileSync(new URL(f, dir), "utf8"), i + 1));
}
