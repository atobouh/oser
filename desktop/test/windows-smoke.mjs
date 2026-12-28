// Drives the installed Windows app over WebView2's debugging port. Run by CI:
//   node test/windows-smoke.mjs <oser.exe> <screenshot folder>
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { chromium } from "playwright-core";
import { course } from "../course.mjs";

const [exe, shots] = process.argv.slice(2);
mkdirSync(shots, { recursive: true });
const data = mkdtempSync(path.join(tmpdir(), "oser-smoke-"));
const good = `#include <stdio.h>

int main(int argc, char **argv) {
    for (int i = 1; i < argc; i++) {
        if (i > 1) putchar(' ');
        fputs(argv[i], stdout);
    }
    putchar('\\n');
    return 0;
}
`;
// Skips empty arguments, so exactly one of the five tests should fail.
const buggy = good.replace("if (i > 1)", "if (argv[i][0] == '\\0') continue;\n        if (i > 1)");
mkdirSync(path.join(data, "work", "unix-1"), { recursive: true });
writeFileSync(path.join(data, "work", "unix-1", "main.c"), buggy);

// If the app can't be reached, say what is running and what is on screen.
function report() {
  const script = `
    Get-CimInstance Win32_Process -Filter "name='oser.exe' or name='msedgewebview2.exe'" | ForEach-Object { "$($_.Name) $($_.CommandLine)" }
    Add-Type -AssemblyName System.Windows.Forms, System.Drawing
    $size = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
    $picture = New-Object System.Drawing.Bitmap $size.Width, $size.Height
    [System.Drawing.Graphics]::FromImage($picture).CopyFromScreen(0, 0, 0, 0, $picture.Size)
    $picture.Save('${path.resolve(shots, "desktop.png")}')`;
  console.log(execFileSync("pwsh", ["-NoProfile", "-Command", script], { encoding: "utf8" }));
}

const app = spawn(exe, [], { stdio: "inherit", env: { ...process.env, OSER_DATA: data, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: "--remote-debugging-port=9222" } });
let browser;
try {
  for (let tries = 0; !browser; tries++) {
    try {
      browser = await chromium.connectOverCDP("http://127.0.0.1:9222");
    } catch (error) {
      if (tries === 60) {
        report();
        throw error;
      }
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
  const context = browser.contexts()[0];
  const page = context.pages()[0] ?? (await context.waitForEvent("page"));
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const shot = async (name) => {
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(shots, `${name}.png`) });
  };
  const count = (css) => page.locator(css).count();

  await page.waitForFunction(() => window.ready === true);
  await page.click('[data-theme="light"]');
  await shot("1-today-light");

  // Learn C: solve the first exercise, watch an example, and run a program that reads a file.
  const lessons = course();
  const solve = async (code) => {
    await page.click(".cm-content");
    await page.keyboard.press("Control+a");
    await page.keyboard.insertText(code);
    await page.click("[data-check]");
    await page.waitForSelector(".done, .cases .fail, #tests .messages", { timeout: 60000 });
    assert.equal(await count(".done"), 1, await page.locator("#tests").innerText());
  };
  await page.click(".resume [data-open]");
  await page.waitForSelector(".tasks .task");
  await page.waitForSelector(".cm-content");
  await solve(lessons[0].tasks[0].solution);
  await shot("c1-lesson");
  await page.click(".example [data-example] >> nth=0");
  await page.waitForSelector(".stage .memory, .stage h4.bad", { timeout: 90000 });
  assert.equal(await count(".stage h4.bad"), 0, await page.locator(".stage").innerText());
  await shot("c2-example");
  await page.click("[data-back]");
  await page.waitForSelector(".tasks .task");
  await page.click('#rail [data-open="c-15"]');
  await page.waitForFunction(() => document.querySelector(".lesson h1")?.textContent === "Files" && document.querySelector(".cm-content"));
  await page.click(".cm-content");
  await page.keyboard.press("Control+a");
  await page.keyboard.insertText(lessons[14].tasks[0].solution);
  await page.click("[data-run]");
  await page.waitForSelector("#result figure", { timeout: 60000 });
  assert.match(await page.locator("#result").innerText(), /6↵/);
  await page.click("[data-steps]");
  await page.waitForSelector("#steps .memory, #steps h4.bad", { timeout: 90000 });
  assert.equal(await count("#steps h4.bad"), 0, await page.locator("#steps").innerText());
  for (let i = 0; i < 40; i++) await page.click('#steps [data-step="1"]');
  assert.match(await page.locator("#steps").innerText(), /Printed so far\s+6/);
  await shot("c3-file");

  // The projects.
  await page.click('[data-go="today"]');
  await page.click('#main [data-open="unix-1"]');
  await page.waitForSelector(".cm-content");
  await page.fill("#args", 'a "" b');
  await page.click("[data-run]");
  await page.waitForSelector("#result figure", { timeout: 60000 });
  assert.match(await page.locator("#result").innerText(), /a·b↵/);
  await shot("2-run");
  await page.click("[data-steps]");
  await page.waitForSelector("#steps .memory, #steps h4.bad", { timeout: 90000 });
  assert.equal(await count("#steps h4.bad"), 0, await page.locator("#steps").innerText());
  await shot("2-step-through");

  await page.click("[data-check]");
  await page.waitForSelector(".cases .fail", { timeout: 60000 });
  assert.deepEqual([await count(".cases .pass"), await count(".cases .fail")], [4, 1]);
  await shot("3-tests");

  await page.click(".cm-content");
  await page.keyboard.press("Control+a");
  await page.keyboard.insertText(good);
  await page.click("[data-check]");
  await page.waitForSelector(".done", { timeout: 60000 });
  await page.click('[data-theme="dark"]');
  await shot("4-passed-dark");

  // The Lab: each line's effect, told and drawn.
  await page.click('[data-go="lab"]');
  const watch = async (program) => {
    await page.click(`[data-program="${program}"]`);
    await page.waitForSelector(".lab .cm-content");
    await page.click("[data-watch]");
    await page.waitForSelector(".stage .memory, .stage h4.bad", { timeout: 90000 });
    assert.equal(await count(".stage h4.bad"), 0, await page.locator(".stage").innerText());
    const captions = [];
    const total = Number((await page.locator(".player .at").innerText()).split(" of ")[1]);
    for (let i = 0; i < total; i++) {
      captions.push(await page.locator(".stage .story").innerText());
      if (i < total - 1) await page.click('.stage [data-step="1"]');
    }
    console.log(program, JSON.stringify(captions));
    return captions;
  };
  const pointers = await watch("lab-2");
  assert.ok(pointers.includes("p now points at x."));
  assert.ok(pointers.includes("Followed p and changed x from 42 to 100."));
  assert.equal(await count(".arrows .arrow"), 1);
  await shot("5-lab-pointers");
  const list = await watch("lab-5");
  assert.ok(list.includes("block 2.next now points at block 1."));
  assert.ok(list.includes("Block 1 was handed back to the heap."));
  for (let i = 0; i < 19; i++) await page.click('.stage [data-step="-1"]');
  await shot("6-lab-list");
  assert.deepEqual(errors, []);
  console.log("Windows app: the C course, run, step-through, the Lab, tests, editing and themes all work.");
} finally {
  await browser?.close().catch(() => {});
  app.kill();
}
