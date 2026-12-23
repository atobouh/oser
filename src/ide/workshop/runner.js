import { rustCompiler } from "../../../lab/rust/client.js";
import { parseArgs } from "../editor/arguments.ts";

// Use the same toolchain as Run, with a separate worker and a fresh
// directory on every invocation. Nothing is written back to the editor.
export async function runCases(program, cases, signal, onResult, onStatus) {
  const url = "/playground.js";
  const { Playground } = await import(/* @vite-ignore */ url);
  signal.throwIfAborted();
  const pg = new Playground({
    wasmURL: new URL("/playground.wasm", location.href),
  });
  // CORE scopes files by language. The Rust worker uses a fresh unqualified tree.
  const tree = program.language === "rs" ? undefined : program.language;
  const compiler = program.language === "rs" ? rustCompiler(pg) : pg;
  const cancel = () => compiler.stop();
  signal.addEventListener("abort", cancel);
  try {
    for (const test of cases) {
      signal.throwIfAborted();
      const files = program.files.filter(
        ([name]) => !Object.hasOwn(test.files || {}, name),
      );
      for (const [name, text] of Object.entries(test.files || {})) {
        if (text !== null) files.push([name, new TextEncoder().encode(text)]);
      }
      pg.setFiles(files, tree);
      let output = { stdout: "", stderr: "", diagnostic: "" },
        executing = false,
        reason = "",
        timer,
        stdin = test.stdin || "";
      function stop(message) {
        reason = message;
        compiler.stop(message);
      }
      function limit(ms) {
        clearTimeout(timer);
        timer = setTimeout(() => stop("Time limit exceeded"), ms);
      }
      limit(90000);
      onStatus("Preparing compiler");
      try {
        const result = await compiler.run({
          language: program.language,
          standard: program.standard,
          source: program.source,
          args: parseArgs(test.args || ""),
          interactive: !!stdin,
          captureOutput: false,
          onEvent(e) {
            if (e.type === "stage") {
              executing = e.name === "Running";
              onStatus(e.name);
              if (executing) limit(5000);
            } else if (e.type === "stdin") {
              if (stdin) {
                if (!compiler.writeStdin(stdin)) {
                  stop("Standard input exceeds the compiler limit.");
                  return;
                }
                stdin = "";
              } else compiler.closeStdin();
            } else if (e.type === "output" || e.type === "warning") {
              const key =
                executing && ["stdout", "stderr"].includes(e.stream)
                  ? e.stream
                  : "diagnostic";
              output[key] += e.text;
              if (output[key].length > 1024 * 1024)
                stop("Output exceeded 1 MiB");
            }
          },
        });
        if (result.phase !== "run")
          throw Error(output.diagnostic || "The build failed.");
        const actual = { ...output, code: result.code };
        if (test.checkFile) {
          const data = pg
            .getFiles(tree)
            .find(([name]) => name === test.checkFile)?.[1];
          actual.file =
            data instanceof Uint8Array
              ? new TextDecoder("utf-8", { ignoreBOM: true }).decode(data)
              : null;
        }
        onResult(test, actual);
      } catch (e) {
        throw Error(reason || e.message || "Run stopped");
      } finally {
        clearTimeout(timer);
      }
    }
  } finally {
    signal.removeEventListener("abort", cancel);
    if (compiler !== pg) compiler.stop();
    pg.dispose();
  }
}
export function programFrom(editor) {
  return {
    source: editor.source,
    language: editor.lang,
    standard: editor.standard(),
    files: editor.copyFiles(),
  };
}
