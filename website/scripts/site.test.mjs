import { locateTopics, filterTopics } from "../src/lib/dsa.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { themes, contrast, findTheme, themeCSS } from "../src/lib/themes.ts";
import {
  nextBuild,
  required,
  paths,
  nextInPath,
  previewKey,
  readProgress,
  toggle,
  legacyKey,
  progressKey,
} from "../src/lib/progress.ts";
import {
  groups,
  projects,
  lessons,
  books,
  topics,
  references,
  overviews,
  bookNotes,
} from "../src/lib/roadmap.ts";
import { interpret } from "../src/lib/commands.ts";
const all = projects.flatMap((p) => p.builds);
const find = (code) => all.find((b) => b.code === code);
const run = (text) =>
  interpret(text, projects, (p) => p.builds[0].id, all[0].id);
const byPath = paths(projects, groups);

test("theme IDs, palette commands and light options", () => {
  assert.equal(themes.length, new Set(themes.map((t) => t.id)).size);
  assert.ok(themes.some((t) => !t.dark));
  for (const t of themes) {
    assert.equal(findTheme(run(":colorscheme " + t.name).theme), t);
    assert.ok(themeCSS.includes('data-theme="' + t.id + '"'));
  }
  assert.equal(run("theme").theme, "");
  assert.equal(findTheme("catpuccin").name, "Catppuccin Mocha");
  assert.equal(findTheme(run("theme gruvbox").theme).name, "Gruvbox Dark");
  assert.equal(findTheme("unknown palette"), undefined);
});
test("all text roles retain at least 4.5:1 contrast", () => {
  for (const { tokens: t, name } of themes) {
    for (const base of ["bg", "surface", "active", "float"]) {
      for (const role of [
        "ink",
        "muted",
        "path",
        "accent",
        "alt",
        "warm",
        "success",
        "param",
        ...(t.keyword ? ["keyword"] : []),
      ]) {
        assert.ok(
          contrast(t[role], t[base]) >= 4.5,
          [name, role, base].join(" "),
        );
      }
    }
  }
});
test("old links and progress migrate to stable IDs across both renumbering and project moves", () => {
  const legacy = all.filter((b) => b.legacy);
  assert.equal(new Set(legacy.map((b) => b.legacy)).size, 168);
  assert.equal(legacy.length, 168);
  for (const key of [legacyKey, previewKey]) {
    const old = {
      done: ["0a", "0a", "4e", "9e", "7.5a", "other"],
      saved: ["1", "3", "21"],
    };
    const memory = new Map([[key, JSON.stringify(old)]]);
    const storage = { getItem: (key) => memory.get(key) ?? null };
    const state = readProgress(storage, projects);
    assert.deepEqual(state.done, [
      find("01a").id,
      find("05e").id,
      find("K04b").id,
      find("08a").id,
      "other",
    ]);
    assert.deepEqual(state.saved, ["text", "shell", "storage"]);
    assert.equal(state.path, "Foundation");
    state.saved = toggle(state.saved, "shell");
    state.path = "Networking";
    memory.set(progressKey, JSON.stringify(state));
    assert.deepEqual(readProgress(storage, projects), state);
  }
});
test("project codes, slugs, citations and commands resolve", () => {
  assert.equal(projects.length, 29);
  assert.equal(books.length, 35);
  assert.equal(lessons.size, 176);
  assert.equal(groups.length, 7);
  for (const p of projects) {
    for (const key of [p.code, p.id])
      assert.equal(run("cd " + key).route, p.builds[0].id);
    for (const b of p.builds) {
      for (const key of [b.code, b.id])
        assert.equal(run("open " + key).route, b.id, key);
      const html = lessons.get(b.id);
      for (const word of ["Description", "Concepts to learn", "Scope", "Also"])
        assert.ok(html.includes(word), b.id + " " + word);
      assert.match(html, /<h2>(?:Example|Expected behavior)/);
    }
  }
  assert.equal(run("next").route, all[0].id);
  assert.equal(run("open 5e").route, find("05e").id);
  assert.equal(run("open N02 final").route, find("N02 final").id);
  for (const page of [
    "library",
    "saved",
    "guide",
    "techniques",
    "dsa",
    "review",
  ])
    assert.equal(run(page).route, page);
  assert.equal(run("ls").route, "roadmap");
  assert.equal(run("?").help, true);
  assert.equal(run("/").search, true);
  assert.ok(run("open 99").error);
});
test("paid books are plain citations, and links only lead to free book hosts", () => {
  const openHosts = new Set([
    "pages.cs.wisc.edu",
    "beej.us",
    "jeffe.cs.illinois.edu",
    "opendatastructures.org",
    "pdos.csail.mit.edu",
    "lwn.net",
    "www.kernel.org",
    "sysprog21.github.io",
    "sre.google",
    "cmake.org",
    "sourceware.org",
    "www.fuzzingbook.org",
    "git-scm.com",
  ]);
  assert.equal(books.filter((b) => b.url).length, 14);
  for (const b of books) {
    assert.ok(b.ids.length && b.ids.every((id) => lessons.has(id)));
    if (b.url) assert.ok(openHosts.has(new URL(b.url).hostname), b.name);
    else assert.match(b.access, /reference/);
  }
  for (const html of [...lessons.values(), ...references.values(), bookNotes]) {
    assert.doesNotMatch(
      html,
      /https?:[^"]*(?:tlpi\/download|preface3e|_TOC_|samplepages|informit.com|oreilly.com|manning.com|pearson.com|springer.com)/i,
    );
    for (const [, url] of html.matchAll(/href="(https:[^"]+)"><em>/g))
      assert.ok(openHosts.has(new URL(url).hostname), url);
  }
});
test("Gabe’s Theme follows Monokai Astro and keeps classic Monokai separate", () => {
  const gabe = findTheme(run("theme gabe").theme);
  assert.equal(gabe, findTheme(run(":colorscheme monokai-astro").theme));
  assert.equal(gabe.name, "Gabe’s Theme");
  assert.notEqual(gabe, findTheme("monokai"));
  assert.deepEqual(gabe.tokens, {
    bg: "#11100f",
    surface: "#181614",
    float: "#211e1b",
    active: "#2b2724",
    line: "#2b2724",
    ink: "#f7f1ff",
    muted: "#a89984",
    accent: "#7bd88f",
    keyword: "#fc618d",
    param: "#fd9353",
    warm: "#fce566",
    success: "#7bd88f",
    path: "#5ad4e6",
    alt: "#948ae3",
  });
});
test("guide, technique index and prerequisites resolve across the entire catalog", () => {
  assert.equal(run("guide").route, "guide");
  assert.equal(run("techniques").route, "techniques");
  assert.ok(references.get("guide").includes("Choose a specialization"));
  assert.ok(references.get("techniques").includes("#" + find("08 final").id));
  assert.equal(overviews.size, lessons.size);
  for (const p of projects) {
    const html = overviews.get(p.builds[0].id);
    for (const label of ["Builds on", "First pass", "Read and investigate"])
      assert.ok(html.includes(label));
    assert.equal(p.builds.at(-1).id, p.id + "-final");
  }
  for (const html of [
    ...lessons.values(),
    ...overviews.values(),
    ...references.values(),
    bookNotes,
    ...books.map((b) => b.access),
  ]) {
    assert.doesNotMatch(html, /\]\(#|linux-kernel-interview-prep/);
    for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
      if (href.startsWith("#"))
        assert.ok(
          lessons.has(href.slice(1)) ||
            ["#roadmap", "#guide", "#library", "#techniques", "#dsa"].includes(
              href,
            ),
          href,
        );
      else assert.equal(new URL(href).protocol, "https:");
    }
  }
});

test("DSA topics map to real builds, including every new exercise", () => {
  assert.equal(run("DSA").route, "dsa");
  assert.equal(new Set(topics.map((t) => t.name)).size, topics.length);
  const index = locateTopics(topics, projects);
  const mapped = new Set();
  for (const t of index) {
    assert.ok(t.name && t.focus && t.ids.length);
    assert.ok(["Data structure", "Algorithm", "Analysis"].includes(t.category));
    const ids = t.locations.flatMap((p) => p.builds.map((b) => b.id));
    assert.deepEqual(ids.sort(), [...t.ids].sort());
    for (const id of ids) mapped.add(id);
  }
  for (const project of projects)
    assert.ok(
      project.builds.some((b) => mapped.has(b.id)),
      project.name,
    );
  for (const legacy of "1d 2d 3i 5f 8g 8h 14e 14f 14g 19d 20f 21d 21e".split(
    " ",
  ))
    assert.ok(mapped.has(all.find((b) => b.legacy === legacy).id));
});
test("DSA filters use new codes and share stable build IDs", () => {
  const index = locateTopics(topics, projects);
  const findTopics = (query, category = "", project = "") =>
    filterTopics(index, { query, category, project });
  assert.equal(findTopics("").length, topics.length);
  assert.equal(
    findTopics("breadth FIRST", "Algorithm", "packets")[0].locations[0]
      .builds[0].code,
    "N02e",
  );
  assert.equal(findTopics("BFS", "Algorithm", "cache").length, 0);
  assert.equal(
    findTopics("stack", "Data structure", "shell")[0].locations.length,
    1,
  );
  assert.ok(findTopics("S02e").some((t) => t.name === "Bloom filters"));
  assert.ok(
    findTopics("red black").some((t) => t.ids.includes(find("06g").id)),
  );
});
test("specializations preserve subject selections, project membership and portfolio guidance", () => {
  assert.doesNotMatch(
    references.get("guide"),
    /job title|job track| Engineer\b/i,
  );
  const former = [
    ["Network Software Engineer", "Networking", "N01"],
    ["Networking", "Networking", "N01"],
    ["OS and Kernel Engineer", "OS and Kernels", "K01"],
    ["Systems Performance Engineer", "Systems Performance", "A01"],
    ["Distributed Systems Engineer", "Distributed Systems", "D01"],
    ["Linux kernel and drivers", "OS and Kernels", "K01"],
    ["Architecture and optimization", "Systems Performance", "A01"],
    ["Storage and filesystems", "Distributed Systems", "S01"],
    ["Distributed systems", "Distributed Systems", "S02"],
    ["Darwin and macOS", "OS and Kernels", "M01"],
    ["Kernel testing and reliability", "OS and Kernels", "Q01"],
  ];
  for (const [path, title, code] of former) {
    const done = [find(code + "a").id];
    const saved = [projects.find((p) => p.code === code).id];
    const state = readProgress(
      {
        getItem: () => JSON.stringify({ path, done, saved }),
      },
      projects,
    );
    const job = byPath.find((p) => p.name === state.path);
    assert.equal(job.name, title);
    assert.ok(
      [...job.projects, ...job.optionalProjects].some((p) => p.code === code),
    );
    assert.deepEqual(state.done, done);
    assert.deepEqual(state.saved, saved);
    assert.ok(job.summary.work && job.summary.portfolio);
    assert.ok(references.get("guide").includes(job.name));
  }
  const jobs = byPath.slice(1, -1);
  for (const p of projects) {
    const names = [
      ...jobs.filter((t) => t.projects.includes(p)).map((t) => t.name),
      ...jobs
        .filter((t) => t.optionalProjects.includes(p))
        .map((t) => t.name + " (optional)"),
    ];
    assert.equal(byPath[0].projects.includes(p), names.length === 0, p.code);
    assert.equal(p.path, names.join(" / ") || "Foundation", p.code);
  }
});

test("each specialization builds on Foundation alone and optional projects never gate progress", () => {
  const foundation = byPath[0].projects;
  assert.deepEqual(
    foundation.map((p) => p.code),
    ["01", "02", "03", "04", "05", "06", "07", "08", "09", "12"],
  );
  assert.equal(required(foundation.flatMap((p) => p.builds)).length, 64);
  assert.equal(byPath.length, 6);
  for (const path of byPath.slice(0, -1)) {
    const ready = new Set(
      path.name === "Foundation" ? [] : foundation.map((p) => p.id),
    );
    for (const p of [...path.projects, ...(path.optionalProjects ?? [])]) {
      assert.ok(!ready.has(p.id), path.name + " repeats " + p.id);
      for (const id of p.prerequisites)
        assert.ok(ready.has(id), path.name + " " + p.name + " needs " + id);
      ready.add(p.id);
    }
    const seq = path.projects.flatMap((p) => p.builds);
    const done = [];
    for (const [i, b] of required(seq).entries()) {
      assert.equal(nextBuild(seq, done).id, b.id);
      assert.equal(nextInPath(seq, b)?.id, required(seq)[i + 1]?.id);
      done.push(b.id);
    }
    assert.equal(nextBuild(seq, done), undefined);
  }
  const core = foundation.flatMap((p) => p.builds);
  assert.equal(nextInPath(core, find("03 final")).code, "04a");
  assert.equal(nextInPath(core, find("04e")).code, "04g");
  assert.equal(nextInPath(core, find("04g")).code, "04 final");
  assert.equal(nextInPath(core, find("07 final")).code, "08a");
  assert.equal(nextInPath(core, find("09e")).code, "09 final");
  assert.equal(nextInPath(core, find("09 final")).code, "12a");
  assert.equal(nextInPath(core, find("12 final")), undefined);
});

test("progress follows projects when they move into Foundation", () => {
  const core = byPath[0].projects.flatMap((p) => p.builds);
  const previous = ["01", "02", "03", "08", "09", "04", "05", "12"];
  const done = required(
    projects.filter((p) => previous.includes(p.code)).flatMap((p) => p.builds),
  ).map((b) => b.id);
  const state = readProgress(
    {
      getItem: () =>
        JSON.stringify({ path: "Foundation", done, saved: ["shell"] }),
    },
    projects,
  );
  assert.deepEqual(state.saved, ["shell"]);
  assert.equal(nextBuild(core, state.done).code, "06a");
  assert.equal(nextInPath(core, find("07 final"), state.done), undefined);
});

test("shared projects count across specializations, including electives", () => {
  const [, os, network, distributed, performance] = byPath;
  const builds = (path) => path.projects.flatMap((p) => p.builds);
  const completed = (path) => required(builds(path)).map((b) => b.id);
  assert.equal(nextBuild(builds(performance), completed(os)).code, "A01a");
  assert.equal(nextBuild(builds(os), completed(performance)).code, "11a");
  assert.equal(
    nextInPath(builds(performance), find("A01 final"), completed(network)),
    undefined,
  );
  assert.deepEqual(
    os.optionalProjects.map((p) => p.code),
    ["M01", "Q01"],
  );
  assert.deepEqual(
    distributed.optionalProjects.map((p) => p.code),
    ["S01"],
  );
  assert.equal(nextInPath(builds(os), find("K04 final")), undefined);
  assert.equal(nextBuild(builds(distributed), completed(network)).code, "S02a");
  assert.equal(nextBuild(builds(network), completed(os)).code, "N01a");
  const filesystem = distributed.optionalProjects[0];
  assert.equal(nextBuild(filesystem.builds, completed(os)), undefined);
  assert.equal(
    nextInPath(
      builds(os),
      find("K01 final"),
      required(filesystem.builds).map((b) => b.id),
    ).code,
    "K02a",
  );
});
