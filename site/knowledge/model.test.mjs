import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import {
  applications,
  registry,
  materialize,
  concepts,
  goal,
  acyclic,
} from "../../src/lib/knowledge.ts";
import { neighbor } from "../../src/lib/journey.ts";
const read = (f) => readFileSync(f, "utf8");
const graph = JSON.parse(read("dist/knowledge.json"));
const lab = JSON.parse(read("dist/lab.json"));
const find = JSON.parse(read("dist/find.json"));
const original = read("knowledge/sources.md");
const docs = registry(original);
const byRoute = new Map(graph.pages.map((page) => [page.route, page]));
const allPaths = [...graph.paths, ...graph.goals];
const exercise = (route) => byRoute.get(route).id;
const fixture = read("knowledge/topics/01-programs.md")
  .split("## Shell commands")[0]
  .trim();
test("unknown, duplicate, cyclic and malformed edges fail with useful context", () => {
  assert.throws(
    () =>
      acyclic(
        new Map([
          ["a", ["b"]],
          ["b", ["a"]],
        ]),
        "prerequisite",
      ),
    /cycle: a → b → a/,
  );
  assert.throws(
    () => acyclic(new Map([["a", ["z"]]]), "project"),
    /missing reference/,
  );
  assert.throws(
    () => acyclic(new Map([["a", ["b", "b"]]]), "project"),
    /Duplicate/,
  );
  const parse = (text) => concepts({ "area.md": text }, docs);
  assert.equal(parse(fixture).topics.size, 2);
  const cycle = fixture
    .replace("**Key** control", "**Key** control · **Part of** functions")
    .replace("**Key** functions", "**Key** functions · **Part of** control")
    .replace("control · **Needs** control", "control");
  assert.throws(() => parse(cycle), /hierarchy cycle/);
  assert.throws(
    () => parse(fixture.replace("**Key** functions", "**Key** control")),
    /Duplicate topic/,
  );
  assert.throws(
    () => parse(fixture.replace("**Needs** control", "**Needs** missing")),
    /missing reference/,
  );
  assert.throws(
    () => parse(fixture.replace("**Try it**", "**Typo**")),
    /invalid concept/,
  );
  const x = "1. **Example** <!-- use first | control -->";
  assert.throws(() => applications(x + "\n" + x, "bad.md"), /repeated/);
  assert.throws(() => applications("1. **Missing**", "bad.md"), /needs a use/);
  assert.equal(
    applications(x.replace("Example", "Changed"), "ok").uses[0].key,
    "first",
  );
  assert.throws(
    () => goal("test.md", read("knowledge/goals/memory.md"), new Map()),
    /Missing or repeated/,
  );
});
test("shared citations change in every use, retain locators and work without the site", () => {
  const url = docs.get("args");
  const changed = registry(original.replace(url, "https://example.org/guide"));
  const files = [
    "curriculum/01-unix-tools/01a.md",
    "knowledge/topics/01-programs.md",
  ];
  for (const file of files) {
    const { inline, portable } = materialize(read(file), file, changed);
    assert.ok(
      inline.includes("https://example.org/guide") && !inline.includes(url),
    );
    assert.ok(portable.includes("[@args]: https://example.org/guide"));
    assert.equal(materialize(portable, file, changed).portable, portable);
    assert.equal(materialize(portable, file, docs).portable, read(file));
  }
  assert.equal(
    materialize("[Section][@args#x]", "ok", changed).inline,
    "[Section](https://example.org/guide#x)",
  );
  assert.throws(
    () => materialize("[Missing][@nonexistent]", "case", docs),
    /unknown/,
  );
  assert.throws(
    () => materialize("[Bad](https://example.org)", "case", docs),
    /register/,
  );
  assert.throws(
    () => registry(original + "- [args](https://example.org/)"),
    /duplicate/,
  );
  assert.throws(
    () => registry(original.replace(url, "javascript:invalid")),
    /Expected/,
  );
  assert.throws(
    () => materialize(read(files[0]) + "unrelated prose", "case", docs),
    /footer/,
  );
});
test("every application has an address, a reading and working reverse links in both modes", () => {
  const used = new Set(),
    ids = new Set();
  for (const p of graph.pages) {
    for (const source of p.citations) used.add(source.split("#")[0]);
    if (!p.position) continue;
    assert.ok(!ids.has(p.id));
    ids.add(p.id);
    assert.ok(p.reviews > 0 && p.uses.length > 0, p.file);
    const reader = read("dist" + p.route + "index.html");
    assert.equal(lab.pages[p.route].thread, p.id);
    const html = lab.pages[p.route].body;
    for (const use of p.uses) {
      assert.ok(use.citations.length, p.file + " " + use.key);
      const anchor = "use-" + use.key;
      assert.ok(
        reader.includes('id="' + anchor + '"') &&
          html.includes('id="' + anchor + '"'),
      );
      for (const id of use.topics) {
        const dest = "/topics/" + id + "/";
        assert.ok(
          reader.includes('href="' + dest + '"') &&
            html.includes('href="' + dest + '"'),
          dest,
        );
        const back = 'href="' + p.route + "#" + anchor + '"';
        assert.ok(
          lab.pages[dest].body.includes(back) &&
            read("dist" + dest + "index.html").includes(back),
          back,
        );
      }
    }
    for (const key of p.background)
      assert.ok(html.includes('href="/topics/' + key + '/"'));
  }
  for (const t of graph.concepts) {
    assert.ok(t.citations.length && t.experiment && t.explanation);
    for (const key of t.citations) used.add(key.split("#")[0]);
    for (const dep of t.needs)
      assert.ok(
        graph.dependencyOrder.indexOf(dep) <
          graph.dependencyOrder.indexOf(t.id),
      );
    const route = "/topics/" + t.id + "/";
    assert.ok(find.some((r) => r.href === route && r.title === t.title));
    for (const needed of t.needs)
      assert.ok(lab.pages[route].body.includes("/topics/" + needed + "/"));
  }
  assert.deepEqual(used, new Set(Object.keys(graph.sources)));
  assert.equal(
    ids.size,
    lab.tracks
      .flatMap((t) => t.projects)
      .flatMap((p) => p.lessons)
      .filter((x, i, a) => a.indexOf(x) === i).length,
  );
});
test("sequence scan finds no unexplained prior topic in Foundation or any specialization", () => {
  const learned = new Set();
  for (const [i, path] of graph.paths.entries()) {
    const seen = i ? new Set(learned) : learned;
    for (const route of path.steps) {
      const step = byRoute.get(route);
      for (const topic of step.topics) seen.add(topic);
      for (const dep of step.background)
        assert.ok(seen.has(dep), path.id + " " + route + " assumes " + dep);
    }
  }
});
test("goals select the underlying work and disambiguate shared project exits", () => {
  for (const path of allPaths)
    for (const [i, r] of path.steps.entries()) {
      assert.equal(exercise(r), lab.pages[r].thread);
      assert.equal(neighbor(allPaths, r, path.id, [], 1), path.steps[i + 1]);
      assert.equal(
        neighbor(allPaths, r, path.id, [], -1),
        i ? path.steps[i - 1] : undefined,
      );
    }
  const last = "/scheduling/task-traces/";
  assert.equal(neighbor(allPaths, last, "os-and-kernels", [], 1), "/xv6/boot/");
  assert.equal(
    neighbor(allPaths, last, "systems-performance", [], 1),
    "/simd/assembly/",
  );
  assert.equal(neighbor(allPaths, last, "", [last], 1), undefined);
  const q = "/parallel-search/work-queue/";
  assert.equal(
    neighbor(allPaths, q, "network-service", [], 1),
    "/tcp/loopback/",
  );
  assert.equal(
    neighbor(allPaths, q, "foundation", [], 1),
    "/parallel-search/reader-writer-locks/",
  );
  assert.ok(
    !graph.goals
      .find((g) => g.id === "network-service")
      .steps.some((r) => r.includes("/shell/")),
  );
});
test("portable Markdown has all readings, explanations, goals and no dangling local links", () => {
  const single = read("dist/systems-engineering-roadmap.md");
  assert.doesNotMatch(single, /<!-- use |\]\[@|Generated source links/);
  for (const t of graph.concepts)
    assert.ok(single.includes(t.experiment), t.id);
  for (const g of graph.goals) assert.ok(single.includes(g.aim));
  for (const url of Object.values(graph.sources))
    assert.ok(single.includes(url), url);
  execFileSync("python3", [
    "-c",
    `
import json,posixpath,re,zipfile
index=json.load(open('dist/knowledge.json'))
with zipfile.ZipFile('dist/systems-engineering-roadmap.zip') as archive:
    assert archive.testzip() is None
    files={k:archive.read(k).decode() for k in archive.namelist()}
    expected=['curriculum/'+p['file'] for p in index['pages']]
    expected+=['curriculum/topics/'+c['id']+'.md' for c in index['concepts']]
    expected+=['curriculum/goals/'+g['id']+'.md' for g in index['goals']]
    assert sorted(files)==sorted(expected)
    for path,text in files.items():
        assert '<!-- use ' not in text
        for url in re.findall(r'\\]\\(([^)]+)\\)',text):
            if url.startswith(('https://','#')):continue
            target=posixpath.normpath(posixpath.join(posixpath.dirname(path),url.split('#')[0]))
            assert target in files,(path,target)
`,
  ]);
});

test("Markdown reference labels resolve away from Astro in ordinary Markdown", async () => {
  const { marked } = await import("marked");
  const { globSync } = await import("node:fs");
  for (const file of globSync([
    "curriculum/**/*.md",
    "knowledge/topics/*.md",
  ])) {
    const raw = read(file),
      html = marked.parse(raw);
    const expected = materialize(raw, file, docs).inline;
    assert.deepEqual(
      [...html.matchAll(/href="(https:\/\/[^"]+)"/g)].map((m) => m[1]),
      [...marked.parse(expected).matchAll(/href="(https:\/\/[^"]+)"/g)].map(
        (m) => m[1],
      ),
      file,
    );
    assert.doesNotMatch(html, /\]\[@/);
  }
});

test("optional Workshop examples have an unambiguous one-line contract", async () => {
  const { exampleChecks } = await import("../../src/lib/checks.ts");
  const parse = (s) => exampleChecks(s, "sample.md");
  const sample = [
    "## Workshop tests",
    "",
    "Read one line.",
    "",
    "| Case | Standard input | Expected output |",
    "| --- | --- | --- |",
    "| Sample | `x+2` | `7` |",
  ].join("\n");
  assert.equal(parse("# No tests"), undefined);
  assert.deepEqual(parse(sample), [
    { name: "Sample", stdin: "x+2\n", stdout: "7\n" },
  ]);
  for (const broken of [
    sample.replace("Expected output", "Incorrect column"),
    sample.replace("`x+2`", "`x|2`"),
    sample.replace("`7`", "7"),
    sample.replace("`7`", "`7 `"),
    sample + "\n| Sample | `y` | `9` |",
    sample + "\n\n" + sample,
  ])
    assert.throws(() => parse(broken), /Invalid Workshop tests in sample.md/);
});
