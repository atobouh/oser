// Drives the installed Windows app over WebView2's debugging port. Run by CI:
//   node test/windows-smoke.mjs <oser.exe> <screenshot folder>
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { chromium } from "playwright-core";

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
  await page.click(".resume [data-open]");
  await page.waitForSelector(".cm-content");
  await page.fill("#args", 'a "" b');
  await page.click("[data-run]");
  await page.waitForSelector("#result figure", { timeout: 60000 });
  assert.match(await page.locator("#result").innerText(), /a·b↵/);
  await shot("2-run");
  await page.click("[data-steps]");
  await page.waitForSelector("#steps .bad");
  assert.match(await page.locator("#steps").innerText(), /isn't available on Windows/);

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
  assert.deepEqual(errors, []);
  console.log("Windows app: run, tests, editing and themes all work.");
} finally {
  await browser?.close().catch(() => {});
  app.kill();
}
