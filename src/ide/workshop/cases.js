// Exact output contracts from the Unix exercises. Preserve the final
// newline, embedded whitespace and empty arguments in every comparison.
const sample = (name, stdin, stdout, args = "") => ({
  name,
  stdin,
  stdout,
  args,
  stderr: "",
  code: 0,
});
const echo = [
  sample("No arguments", "", "\n"),
  sample("One word", "", "hello\n", "hello"),
  sample("Multiple arguments", "", "hello wide world\n", "hello wide world"),
  sample("Empty argument", "", "a  b\n", 'a "" b'),
  sample("Preserve whitespace", "", "one  two three\n", '"one  two" three'),
];
const colors = "red\nblue\ngreen\n";
const head = (name, n, stdout, text = colors) => ({
  ...sample(name, "", stdout, n + " colors.txt"),
  files: { "colors.txt": text },
});
const copy = (name, file) => ({
  ...sample(name, "", "", "source.txt backup.txt"),
  files: { "source.txt": file, "backup.txt": null },
  checkFile: "backup.txt",
  file,
});
const suites = {
  echo,
  cat: [
    sample("Empty stream", "", ""),
    sample("Two lines", "red\nblue\n", "red\nblue\n"),
    sample("No final newline", "ab\t cd", "ab\t cd"),
    sample("Zero byte", "a\0b", "a\0b"),
  ],
  wc: [
    sample("Empty stream", "", "0 0 0\n"),
    sample("Adjacent spaces", "one  two\n", "1 2 9\n"),
    sample("No final newline", "one", "0 1 3\n"),
    sample("Tabs and newlines", "a\tb\n\nc", "2 3 6\n"),
  ],
  hexdump: [
    sample("Letter and newline", "A\n", "00000000  41 0a\n"),
    sample("Zero and space", "\0 ", "00000000  00 20\n"),
  ],
  head: [
    head("First two lines", 2, "red\nblue\n"),
    head("Zero lines", 0, ""),
    head("Past the end", 10, colors),
    head("Unterminated line", 1, "tail", "tail"),
  ],
  cp: [
    copy("Text file", "example\n"),
    copy("Empty file", ""),
    copy("Embedded zero", "a\0b\n"),
  ],
  grep: [
    sample("Multiple matches", colors, "red\ngreen\n", "re"),
    sample("Literal dot", "a.b\nabc\n", "a.b\n", "."),
    sample("Case sensitive", "UP\nup\n", "up\n", "up"),
  ],
};
suites["command-suite"] = Object.entries(suites).map(([name, tests]) => {
  const test =
    tests[name === "echo" || name === "wc" || name === "cat" ? 1 : 0];
  return {
    ...test,
    name: name + " · " + test.name,
    args: (name + " " + test.args).trim(),
  };
});
export function suite(route, checks = []) {
  const unix = route.startsWith("/unix/") ? suites[route.split("/")[2]] : null;
  if (!checks.length) return unix || [];
  return [
    ...(unix || []),
    ...checks.map(({ name, stdin, stdout }) => sample(name, stdin, stdout)),
  ];
}
export function verdict(test, actual) {
  return ["stdout", "stderr", "code", "file"].every(
    (key) => test[key] === actual[key],
  );
}
export const visible = (value) =>
  value === null
    ? "(missing file)"
    : typeof value === "string"
      ? JSON.stringify(value)
      : String(value);
