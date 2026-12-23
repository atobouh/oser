// A small GFM table doubles as a portable set of one-line I/O examples.
// Keep this deliberately separate from the Unix suites with argv and files.
export type ExampleCheck = { name: string; stdin: string; stdout: string };

export function exampleChecks(source: string, file: string) {
  const sections = source.split(/^## Workshop tests[ \t]*$/m);
  if (sections.length === 1) return;
  const invalid = () => new Error("Invalid Workshop tests in " + file);
  if (sections.length !== 2) throw invalid();
  const section = sections[1].split(/^## /m, 1)[0].trim();
  const [brief, table, ...extra] = section.split(/\n\n+/);
  if (!brief || !table || extra.length) throw invalid();
  const [header, rule, ...rows] = table.split("\n");
  if (
    header !== "| Case | Standard input | Expected output |" ||
    rule !== "| --- | --- | --- |" ||
    !rows.length
  )
    throw invalid();
  const names = new Set<string>();
  return rows.map((row): ExampleCheck => {
    const match = /^\| ([^|`]+) \| `([^|`]+)` \| `([^|`]+)` \|$/.exec(row);
    if (
      !match ||
      match.slice(1).some((v) => v.trim() !== v) ||
      names.has(match[1])
    )
      throw invalid();
    const [, name, input, output] = match;
    names.add(name);
    return { name, stdin: input + "\n", stdout: output + "\n" };
  });
}
