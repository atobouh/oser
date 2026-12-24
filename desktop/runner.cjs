// Compiles the learner's program and runs it. This is their own code on their own
// machine, so it runs with their permissions, the same as from a terminal.
const { spawn } = require("node:child_process");
const { mkdtempSync, rmSync, writeFileSync, readFileSync, existsSync } = require("node:fs");
const { tmpdir } = require("node:os");
const path = require("node:path");

const LIMIT = 64 * 1024;

function exec(command, args, { cwd, input = "", timeout = 5000, env } = {}) {
  return new Promise((resolve) => {
    // Its own process group, so a timeout also stops anything it started.
    const child = spawn(command, args, { cwd, env, detached: process.platform !== "win32" });
    const out = { stdout: [], stderr: [] };
    const size = { stdout: 0, stderr: 0 };
    let stopped = "";
    const stop = (why) => {
      stopped ||= why;
      try {
        process.kill(-child.pid, "SIGKILL");
      } catch {
        child.kill("SIGKILL");
      }
    };
    const timer = setTimeout(() => stop("timeout"), timeout);
    for (const stream of ["stdout", "stderr"])
      child[stream].on("data", (chunk) => {
        size[stream] += chunk.length;
        if (size[stream] > LIMIT) stop("output");
        else out[stream].push(chunk);
      });
    child.stdin.on("error", () => {});
    child.stdin.end(input);
    child.on("error", (error) => {
      clearTimeout(timer);
      resolve({ stdout: "", stderr: error.message, code: null, stopped: "missing" });
    });
    child.on("close", (code, signal) => {
      clearTimeout(timer);
      resolve({ stdout: Buffer.concat(out.stdout).toString(), stderr: Buffer.concat(out.stderr).toString(), code, signal, stopped });
    });
  });
}

const compilerFor = (language) => (language === "cpp" ? ["c++", "-std=c++20"] : ["cc", "-std=c17"]);
const fileFor = (language) => (language === "cpp" ? "main.cpp" : "main.c");

async function compile(source, language, dir) {
  const file = fileFor(language);
  writeFileSync(path.join(dir, file), source);
  const [command, standard] = compilerFor(language);
  const result = await exec(command, [standard, "-Wall", "-Wextra", "-g", "-pthread", file, "-o", "program"], { cwd: dir, timeout: 30000 });
  const missing = result.stopped === "missing";
  return {
    ok: result.code === 0,
    messages: missing ? `No ${command} compiler found. On a Mac, run: xcode-select --install` : (result.stdout + result.stderr).trim(),
  };
}

// Runs each case from a clean folder. A case is {args: [], stdin, files?, checkFile?}.
async function run(source, language, cases) {
  const build = mkdtempSync(path.join(tmpdir(), "oser-build-"));
  try {
    const compiled = await compile(source, language, build);
    if (!compiled.ok) return { compiled, results: [] };
    const results = [];
    for (const test of cases) {
      const dir = mkdtempSync(path.join(tmpdir(), "oser-run-"));
      try {
        for (const [name, content] of Object.entries(test.files ?? {})) if (content !== null) writeFileSync(path.join(dir, path.basename(name)), content);
        const actual = await exec(path.join(build, "program"), test.args, { cwd: dir, input: test.stdin });
        if (test.checkFile) {
          const file = path.join(dir, path.basename(test.checkFile));
          actual.file = existsSync(file) ? readFileSync(file, "utf8").slice(0, LIMIT) : null;
        }
        results.push(actual);
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    }
    return { compiled, results };
  } finally {
    rmSync(build, { recursive: true, force: true });
  }
}

// Records a step-by-step trace with tracer/tracer.py (needs python3 and lldb).
async function trace(source, language, { args, stdin }) {
  if (language !== "c") return { error: "Step-through works on C programs only." };
  if (stdin.includes("\0") || args.some((a) => a.includes("\0"))) return { error: "Step-through can't take input containing zero bytes." };
  const dir = mkdtempSync(path.join(tmpdir(), "oser-trace-"));
  try {
    writeFileSync(path.join(dir, "main.c"), source);
    const tracer = path.join(__dirname, "tracer", "tracer.py");
    const result = await exec("python3", [tracer, "main.c", "-o", "trace.json", `--stdin=${stdin}`, "--", ...args], { cwd: dir, timeout: 60000 });
    const out = path.join(dir, "trace.json");
    if (result.code === 0 && existsSync(out)) return { trace: JSON.parse(readFileSync(out, "utf8")) };
    const reason = result.stderr.split("\n").find((l) => l.startsWith("tracer:"));
    return { error: reason ? reason.slice(8) : "Step-through needs python3 and lldb. On a Mac, run: xcode-select --install" };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

module.exports = { run, trace, fileFor };
