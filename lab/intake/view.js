const input = document.querySelector("#address");
const button = document.querySelector("#inspect");
const statusLine = document.querySelector("#status");
function show({ item, report, folder }) {
  if (item) {
    statusLine.textContent +=
      "\n" +
      item.id +
      "   " +
      item.kind.toUpperCase() +
      "   " +
      item.bytes.toLocaleString() +
      " bytes";
    return;
  }
  const line = (text) => (statusLine.textContent += "\n" + text);
  if (report.error) return line(report.error);
  const scripts = report.files.flatMap((f) => [f, ...(f.inlineScripts || [])]);
  const bridge = scripts.find((f) => f.bridge);
  const wasm = report.files.find((f) => f.kind === "wasm");
  line("");
  if (!bridge) line("Playground interface not detected.");
  else {
    const missing = [
      ...bridge.bridge.missingExports,
      ...bridge.bridge.missingMembers,
    ];
    line(
      missing.length
        ? "Could not confirm " + missing.join(", ")
        : "Expected interface names found.",
    );
  }
  if (!wasm) line("No WebAssembly binary detected.");
  for (const [name, f] of [
    ["Bridge", bridge],
    ["WASM", wasm],
  ]) {
    if (f?.matchesWorkshop != null)
      line(
        name +
          (f.matchesWorkshop
            ? " matches Workshop."
            : " differs from Workshop."),
      );
  }
  if (report.files.some((f) => f.containsHost))
    line("Server name detected in a file. Keep copies private.");
  if (report.failed || report.skippedExternal || report.truncated)
    line(
      "Incomplete scan. " +
        report.failed +
        " failed, " +
        report.skippedExternal +
        " external references skipped." +
        (report.truncated ? " File limit reached." : ""),
    );
  if (
    scripts.some(
      (f) => f.dynamic || f.syntaxIssues || f.tooLargeToParse || f.customBase,
    )
  )
    line("Some references need manual review.");
  if (folder)
    line("Private files in ~/Library/Caches/OSER/inspections/" + folder);
  line("Report ready. You can tell Codex “done”.");
}
button.onclick = async () => {
  if (!input.value.trim()) return input.focus();
  const body = JSON.stringify({
    url: input.value,
    keep: document.querySelector("#keep").checked,
  });
  input.value = "";
  button.disabled = true;
  statusLine.textContent = "Fetching…";
  try {
    const response = await fetch("/inspect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    });
    if (!response.ok) throw new Error();
    const stream = response.body
      .pipeThrough(new TextDecoderStream())
      .getReader();
    let buffer = "";
    while (true) {
      const { done, value } = await stream.read();
      if (done) break;
      const lines = (buffer + value).split("\n");
      buffer = lines.pop();
      for (const line of lines) show(JSON.parse(line));
    }
  } catch {
    statusLine.textContent =
      "Local inspection unavailable. Check that the importer is running and try again.";
  } finally {
    button.disabled = false;
  }
};
input.onkeydown = (e) => {
  if (e.key === "Enter") button.click();
};
