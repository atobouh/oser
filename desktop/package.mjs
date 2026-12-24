// Builds the downloadable apps into release/: macOS (Apple silicon and Intel) and Linux.
// Only the learning app is packaged, not the old prototypes.
// On Linux, set RCODESIGN to an rcodesign binary to ad-hoc sign the Mac apps.
import { packager } from "@electron/packager";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const here = import.meta.dirname;
const stage = path.join(here, "release", "stage");
const out = path.join(here, "release");
const { version, devDependencies } = JSON.parse(readFileSync(path.join(here, "package.json"), "utf8"));

execFileSync(process.execPath, [path.join(here, "build.mjs")], { stdio: "inherit" });
rmSync(out, { recursive: true, force: true });
for (const file of ["main.cjs", "preload.cjs", "runner.cjs", "store.cjs", "dist/study.html", "dist/study.js", "dist/study.css", "tracer/tracer.py", "tracer/runtime.c", "tracer/hooks.h"]) {
  mkdirSync(path.dirname(path.join(stage, file)), { recursive: true });
  cpSync(path.join(here, file), path.join(stage, file));
}
writeFileSync(path.join(stage, "package.json"), JSON.stringify({ name: "oser", productName: "OSER", version, main: "main.cjs" }));
cpSync(path.join(here, "..", "LICENSE"), path.join(stage, "LICENSE"));
cpSync(path.join(here, "..", "LICENSES", "CC-BY-4.0.txt"), path.join(stage, "LICENSE-lessons.txt"));

const electronVersion = JSON.parse(readFileSync(path.join(here, "node_modules", "electron", "package.json"), "utf8")).version;
for (const [platform, arch, name] of [["darwin", "arm64", "OSER-mac-apple-silicon"], ["darwin", "x64", "OSER-mac-intel"], ["linux", "x64", "OSER-linux-x64"]]) {
  // The tracer is run by python and lldb, which cannot read inside an asar archive.
  const [folder] = await packager({ dir: stage, out, platform, arch, electronVersion, name: "OSER", executableName: platform === "linux" ? "oser" : "OSER",
    appBundleId: "org.oser.learn", appCategoryType: "public.app-category.education", icon: path.join(here, "assets", "icon"), asar: false, overwrite: true, prune: false });
  const bundle = platform === "darwin" ? path.join(folder, "OSER.app") : folder;
  if (platform === "darwin") {
    if (process.platform === "darwin") execFileSync("codesign", ["--force", "--deep", "--sign", "-", bundle], { stdio: "inherit" });
    else if (process.env.RCODESIGN) execFileSync(process.env.RCODESIGN, ["sign", bundle], { stdio: "ignore" });
    else console.warn("Not signed: macOS will call this app damaged. Set RCODESIGN.");
  }
  execFileSync("zip", ["-qry9", path.join(out, `${name}.zip`), path.basename(bundle)], { cwd: path.dirname(bundle) });
  console.log(`release/${name}.zip`);
}
