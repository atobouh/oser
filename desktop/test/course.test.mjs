// Every program in the course is compiled and run, so that nothing in a lesson
// is wrong: examples work, predictions are what really prints, each solution
// passes its tests and each starting file does not.
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { promisify } from "node:util";
import { course } from "../course.mjs";
import { parseArgs } from "../../src/ide/editor/arguments.ts";

const exec = promisify(execFile);
const windows = process.platform === "win32";

function compiler() {
  if (process.env.CC) return process.env.CC;
  if (!windows) return "cc";
  const onPath = process.env.PATH.split(";").map((d) => path.join(d, "gcc.exe")).find(existsSync);
  if (onPath) return onPath;
  const packages = path.join(process.env.LOCALAPPDATA, "Microsoft", "WinGet", "Packages");
  const winlibs = readdirSync(packages).find((n) => n.startsWith("BrechtSanders.WinLibs"));
  return path.join(packages, winlibs, "mingw64", "bin", "gcc.exe");
}

// Windows keeps a program's file locked for a moment after it ends.
const remove = (dir) => rm(dir, { recursive: true, force: true, maxRetries: 10 });

// Compiles once; returns null if it doesn't compile, else a way to run it.
async function build(source, strict) {
  const dir = await mkdtemp(path.join(tmpdir(), "oser-course-"));
  const exe = path.join(dir, windows ? "program.exe" : "program");
  await writeFile(path.join(dir, "main.c"), source);
  try {
    await exec(compiler(), ["-std=c17", "-Wall", "-Wextra", ...(strict ? ["-Werror"] : []), path.join(dir, "main.c"), "-o", exe, ...(windows ? ["-static"] : [])]);
  } catch (error) {
    await remove(dir);
    return { error: error.stderr };
  }
  const run = async ({ args = "", stdin = "", files = {}, checkFile }) => {
    const cwd = await mkdtemp(path.join(dir, "run-"));
    for (const [name, content] of Object.entries(files)) if (content !== null) await writeFile(path.join(cwd, name), content);
    const result = await new Promise((done) => {
      const child = execFile(exe, parseArgs(args), { cwd, timeout: 30000, encoding: "utf8" }, (error, stdout, stderr) => done({ stdout, stderr, code: error ? error.code : 0 }));
      child.stdin.on("error", () => {});
      child.stdin.end(stdin);
    });
    const unix = (s) => s.replace(/\r\n/g, "\n");
    result.stdout = unix(result.stdout);
    result.stderr = unix(result.stderr);
    if (checkFile) result.file = await readFile(path.join(cwd, checkFile), "utf8").then(unix, () => null);
    return result;
  };
  return { run, close: () => remove(dir) };
}

const passes = (c, r) => r.stdout === c.stdout && r.stderr === c.stderr && r.code === c.code && (!c.checkFile || r.file === c.file);

test("the course is complete", () => {
  const lessons = course();
  assert.equal(lessons.length, 17);
  for (const lesson of lessons) {
    assert.ok(lesson.title && lesson.summary && lesson.ideas.length >= 2 && lesson.predict?.output && lesson.predict.why, lesson.title);
    assert.equal(lesson.tasks.length, 3, lesson.title);
    assert.ok(lesson.questions.length >= 3 && lesson.questions.every((q) => q.q && q.a), lesson.title);
    for (const task of lesson.tasks) assert.ok(task.html && task.starter && task.solution && task.tests.length && task.hints.length, `${lesson.title}: ${task.title}`);
  }
});

for (const lesson of course()) {
  test(`lesson ${lesson.n}: ${lesson.title}`, { concurrency: true }, async (t) => {
    const examples = lesson.ideas.flatMap((i) => i.parts).filter((p) => p.run);
    await t.test("examples run", async () => {
      for (const example of examples) {
        const program = await build(example.code, true);
        assert.ok(!program.error, program.error);
        const r = await program.run(example);
        assert.equal(r.code, 0, example.code);
        await program.close();
      }
    });
    await t.test("the prediction is what prints", async () => {
      const program = await build(lesson.predict.code, true);
      assert.ok(!program.error, program.error);
      assert.equal((await program.run({})).stdout, lesson.predict.output);
      await program.close();
    });
    for (const task of lesson.tasks) {
      await t.test(task.title, async () => {
        const solution = await build(task.solution, true);
        assert.ok(!solution.error, solution.error);
        for (const c of task.tests) {
          const r = await solution.run(c);
          assert.ok(passes(c, r), `${c.name}: ${JSON.stringify(r)} but expected ${JSON.stringify(c.stdout)}`);
        }
        await solution.close();
        const starter = await build(task.starter, false);
        if (task.broken) return assert.ok(starter.error, "meant not to compile");
        assert.ok(!starter.error, starter.error);
        const results = await Promise.all(task.tests.map(async (c) => passes(c, await starter.run(c))));
        assert.ok(results.includes(false), "the starting file already passes");
        await starter.close();
      });
    }
  });
}
