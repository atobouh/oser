import { diffLines } from "diff";

export function compare(left, right) {
  let from = 0,
    to = 0;
  const output = [];
  for (const change of diffLines(left, right, {
    timeout: 300,
    maxEditLength: 3000,
  }) || [
    { removed: true, value: left },
    { added: true, value: right },
  ]) {
    const lines = change.value.split("\n");
    const noNewline = lines.at(-1) !== "";
    if (!noNewline) lines.pop();
    for (const line of lines) {
      output.push({
        from: change.added ? "" : ++from,
        to: change.removed ? "" : ++to,
        sign: change.added ? "+" : change.removed ? "−" : " ",
        line,
      });
    }
    if (noNewline)
      output.push({
        sign: " ",
        from: "",
        to: "",
        line: "\\ No newline at end of file",
      });
  }
  return output;
}
export async function restore(db, editor, target, current = () => true) {
  if (editor.busy || !editor.editingLesson)
    throw Error("Return to an idle exercise before restoring.");
  const before = editor.source;
  if (before === target.source) return;
  const backup = await db.add({
    name: "Before restoring " + target.name,
    source: before,
  });
  if (
    !current() ||
    editor.busy ||
    !editor.editingLesson ||
    editor.source !== before
  )
    throw Error("The draft changed. Reopen Snapshots to try again.");
  editor.replaceSource(target.source);
  return backup;
}
