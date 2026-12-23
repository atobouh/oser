// Runs only in a disposable browser origin. Report fixed labels and outcomes,
// never compiler messages, downloaded text, or data from project workspaces.
import { runCases } from "../../src/ide/workshop/runner.js";
import { suite, verdict } from "../../src/ide/workshop/cases.js";
import { instrument, decode, demo } from "../../src/ide/workshop/trace.js";
import { samples } from "../../src/ide/editor/examples.js";

let passed = 0,
  failed = 0,
  optional = 0;
const summary = document.querySelector("#result");
async function check(label, test, extra = false) {
  const row = document.createElement("li"),
    value = document.createElement("strong");
  row.append(label, value);
  document.querySelector("ol").append(row);
  value.textContent = "Running";
  let timer;
  try {
    const ok = await Promise.race([
      test(),
      new Promise(
        (resolve) => (timer = setTimeout(() => resolve(false), 90000)),
      ),
    ]);
    if (!ok) throw Error();
    value.textContent = "Pass";
    if (extra) optional++;
    else passed++;
  } catch {
    value.textContent = extra ? "Unavailable" : "Fail";
    if (!extra) failed++;
  } finally {
    clearTimeout(timer);
    value.dataset.result = value.textContent;
  }
}

async function checks() {
  const url = "/playground.js";
  const bridge = await import(/* @vite-ignore */ url);
  const pg = new bridge.Playground({
    wasmURL: new URL("/playground.wasm", location.href),
    sessionKey: undefined,
  });
  const config = { language: "c", standard: bridge.DEFAULT_C_STANDARD };
  async function run(source, opts = {}) {
    let stdout = "",
      stderr = "",
      running = false;
    const result = await pg.run({
      ...config,
      source,
      args: [],
      captureOutput: false,
      ...opts,
      onEvent(e) {
        if (e.type === "stage") running = e.name === "Running";
        if (e.type === "output" || e.type === "warning") {
          if (running && e.stream === "stdout") stdout += e.text;
          else stderr += e.text;
        }
      },
    });
    return { stdout, stderr, code: result.code, ran: result.phase === "run" };
  }
  try {
    await check("Compiler startup and threads", async () => {
      await pg.preload({ onEvent() {} });
      return pg.config && pg.supportsThreads();
    });
    // Exercise the first shared Clang transfer before a warm editor or
    // previous C run can hide a Firefox MessagePort regression.
    await check("Cold Clang build alongside a language query", async () => {
      const source =
        '#include <stdio.h>\nint main(void){puts("ready");return 0;}';
      const [result, hover] = await Promise.all([
        run(source),
        pg.lsp({
          ...config,
          method: "hover",
          source,
          position: { line: 1, character: 16 },
        }),
      ]);
      return result.ran && result.stdout === "ready\n" && !!hover?.contents;
    });
    for (const [language, name] of [
      ["c", "C"],
      ["cpp", "C++"],
      ["zig", "Zig"],
    ]) {
      await check(name + " compilation and output", async () => {
        const result = await run(samples[language]["Hello, " + name], {
          language,
          standard:
            language === "c"
              ? config.standard
              : language === "cpp"
                ? bridge.DEFAULT_CPP_STANDARD
                : undefined,
        });
        return (
          result.ran &&
          result.code === 0 &&
          result.stdout === "Hello, " + name + "!\nSum = 29\n"
        );
      });
    }
    await check("Broken C program produces diagnostics", async () => {
      const r = await run("int main(void){return missing;}", {
        compileOnly: true,
      });
      return r.code !== 0 && r.stderr.includes("missing");
    });
    await check("Virtual file read and write", async () => {
      pg.setFiles([["input.txt", new TextEncoder().encode("K")]]);
      const result = await run(
        '#include <stdio.h>\nint main(void){FILE *i=fopen("input.txt","r"),*o=fopen("output.txt","w");if(!i||!o)return 1; fputc(fgetc(i),o); fclose(i);return fclose(o);}',
      );
      const ok = pg
        .getFiles()
        .some(([name, data]) => name === "output.txt" && data[0] === 75);
      pg.clearFiles();
      return result.code === 0 && ok && pg.getFiles().length === 0;
    });
    await check("Project header edits invalidate the build", async () => {
      if (!pg.fileRevision) return false;
      try {
        for (const n of [7, 19]) {
          const header = new TextEncoder().encode("#define ANSWER " + n + "\n");
          pg.setFiles([["answer.h", header]], "c");
          const result = await run(
            '#include "answer.h"\nint main(void){return ANSWER;}',
          );
          if (!result.ran || result.code !== n) return false;
        }
        return true;
      } finally {
        pg.clearFiles("c");
      }
    });
    await check("Memory trace and heap events", async () => {
      const result = await run(instrument(demo));
      const { frames } = decode(result.stderr);
      return (
        result.code === 0 &&
        frames.length > 2 &&
        frames.some((f) => f.heap.length)
      );
    });
    const source =
      "int twice(int x){return x*2;}\nint main(void){ return twice(21); }";
    const lsp = (method, position, extra) =>
      pg.lsp({ ...config, method, source, position, ...extra });
    const position = {
      line: 1,
      character: source.split("\n")[1].indexOf("twice") + 2,
    };
    await check(
      "C hover",
      async () => !!(await lsp("hover", position))?.contents,
    );
    await check(
      "Go to definition",
      async () => !!(await lsp("definition", position)),
    );
    await check("C completions", async () => {
      const partial = "int twice(int x);\nint main(void){ tw";
      const items = await lsp(
        "completion",
        { line: 1, character: partial.split("\n")[1].length },
        { source: partial },
      );
      return items.some((i) => i.label.includes("twice"));
    });
    await check("Stop and run again", async () => {
      let stopped = false;
      try {
        await pg.run({
          ...config,
          source: "int main(void){for(;;){}}",
          args: [],
          onEvent(e) {
            if (e.name === "Running") {
              stopped = true;
              pg.stop();
            }
          },
        });
      } catch {
        /* Cancellation rejects the pending run. */
      }
      return stopped && (await run("int main(void){return 0;}")).code === 0;
    });
    await check("Exercise tests with arguments", () =>
      cases(
        "echo",
        "#include <stdio.h>\nint main(int n,char**v){for(int i=1;i<n;i++){if(i>1)putchar(32);fputs(v[i],stdout);}putchar(10);return 0;}",
      ),
    );
    await check("Exercise tests with stdin and EOF", () =>
      cases(
        "cat",
        "#include <stdio.h>\nint main(void){int c;while((c=getchar())!=EOF)putchar(c);return 0;}",
      ),
    );
    await check("Rust and shared files", async () => {
      const source =
        'fn main(){println!("{}",std::fs::read_to_string("sample.txt").unwrap());}';
      return cases("rs", source, [
        {
          args: "",
          files: { "sample.txt": "ok" },
          stdout: "ok\n",
          stderr: "",
          code: 0,
        },
      ]);
    });
    async function cases(
      name,
      source,
      expected = suite("/unix/" + name + "/"),
    ) {
      const results = [];
      await runCases(
        { ...config, language: name === "rs" ? "rs" : "c", files: [], source },
        expected,
        AbortSignal.timeout(80000),
        (item, actual) => results.push(verdict(item, actual)),
        () => {},
      );
      return (
        results.length === expected.length &&
        results.length > 0 &&
        results.every(Boolean)
      );
    }
    await check(
      "Optional · Formatting",
      async () => {
        const r = await lsp("formatting");
        return Array.isArray(r)
          ? r.length > 0
          : typeof r === "string" && r !== source;
      },
      true,
    );
    await check(
      "Optional · Inlay hints",
      async () => {
        // A single-letter C parameter can legitimately produce no hint.
        // An inferred value plus named arguments makes this a positive probe.
        const r = await lsp(
          "inlayHint",
          { line: 0, character: 0 },
          {
            language: "cpp",
            standard: bridge.DEFAULT_CPP_STANDARD,
            source:
              "int area(int width, int height) { return width * height; }\nint main() { auto size = area(4, 3); return size; }",
            hints: { parameters: true, types: true },
          },
        );
        return Array.isArray(r) && r.length > 0;
      },
      true,
    );
    await check(
      "Optional · Reference search",
      async () => {
        const r = await pg.reference({ ...config, search: "printf" });
        return !!(r?.results?.length || r?.items?.length || r?.length);
      },
      true,
    );
    summary.textContent =
      passed +
      " passed · " +
      failed +
      " failed · " +
      optional +
      " optional features detected";
  } finally {
    pg.dispose();
  }
}
checks().catch(
  () =>
    (summary.textContent =
      "Checks stopped. Review the bridge and compiler pairing."),
);
