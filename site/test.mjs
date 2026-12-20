import assert from "node:assert/strict";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";

const files = (dir) =>
  readdirSync(dir, { recursive: true }).map((f) => dir + "/" + f);
const read = (f) => readFileSync(f, "utf8");
const html = new Map(
  files("dist")
    .filter((f) => f.endsWith(".html"))
    .map((f) => [f, read(f)]),
);
test("pages link to real files, sections and editable source", () => {
  for (const [file, text] of html) {
    assert.match(text, /<h1[ >]/, file);
    if (file !== "dist/404.html") {
      const src = text.match(
        /href="https:\/\/github.com\/sampsn\/oser\/edit\/main\/([^"]+)"/,
      )?.[1];
      assert.ok(src && existsSync(src), file);
    }
    for (const [, url] of text.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (url.startsWith("https://")) continue;
      assert.ok(url.startsWith("/"), url);
      const [route, id] = url.split("#");
      const dest = "dist" + route + (route.endsWith("/") ? "index.html" : "");
      assert.ok(existsSync(dest), file + " → " + url);
      if (id)
        assert.ok(
          html.get(dest)?.includes('id="' + id + '"'),
          file + " → " + url,
        );
    }
  }
});
test("exercises have a brief, observable outcome, concepts, scope and balanced disclosures", () => {
  for (const f of files("curriculum").filter((x) =>
    /^curriculum\/[^/]+\/(?!README).+\.md$/.test(x),
  )) {
    const s = read(f);
    for (const pattern of [
      /^\*\*Platform\*\*/m,
      /^## Description$/m,
      /^## (Expected behavior|Example)$/m,
      /^## Concepts to learn$/m,
      /^\*\*Scope\*\*/m,
    ])
      assert.match(s, pattern, f);
    assert.equal(
      s.match(/<details>/g)?.length,
      s.match(/<\/details>/g)?.length,
      f,
    );
  }
});
test("Obsidian links resolve to unique headings", () => {
  const md = read("dist/systems-engineering-roadmap.md");
  const headings = [...md.matchAll(/^#+ (.+)/gm)].map((m) =>
    m[1].replaceAll("\x60", ""),
  );
  for (const [, ref] of md.matchAll(/\]\(#([^)]+)\)/g)) {
    const title = decodeURIComponent(ref);
    assert.equal(headings.filter((s) => s === title).length, 1, title);
  }
  assert.doesNotMatch(md, /\]\((?!https:|#)[^)]*\.md\)/);
});
test("the Directory remembers the color mode and tolerates blocked storage", () => {
  let stored;
  for (const blocked of [false, false, true]) {
    const button = { hidden: true };
    const attrs = new Set();
    const document = {
      documentElement: {
        toggleAttribute(k, on = !attrs.has(k)) {
          if (on) attrs.add(k);
          else attrs.delete(k);
          return on;
        },
        hasAttribute(k) {
          return attrs.has(k);
        },
      },
      addEventListener(_, fn) {
        fn();
      },
      getElementById() {
        return button;
      },
    };
    vm.runInNewContext(read("dist/mode.js"), {
      document,
      localStorage: {
        getItem() {
          if (blocked) throw Error();
          return stored;
        },
        setItem(_, v) {
          if (blocked) throw Error();
          stored = v;
        },
      },
    });
    assert.equal(button.hidden, false);
    const before = button.textContent;
    assert.equal(
      before,
      !blocked && stored === "light" ? "Dark mode" : "Light mode",
    );
    button.onclick();
    assert.notEqual(button.textContent, before);
  }
});
test("previous shared URLs point only to published local pages", () => {
  const legacy = JSON.parse(read("site/legacy.json"));
  for (const [key, id] of Object.entries(legacy))
    assert.ok(html.has("dist/" + id + "/index.html"), key);
  const location = {
    hash: "#guide",
    replace(url) {
      this.href = url;
    },
  };
  vm.runInNewContext(read("dist/legacy.js"), {
    location,
    window: { addEventListener() {} },
  });
  assert.equal(location.href, "/guide/");
});

test("every page has a home link, community links and matching mobile and desktop menus", () => {
  for (const [file, text] of html) {
    const header = text.match(/<header>(.*?)<\/header>/s)?.[1];
    const sidebar = text.match(/<aside>(.*?)<\/aside>/s)?.[1];
    assert.ok(header && sidebar, file);
    assert.match(
      header,
      /<a class="brand" href="\/" aria-label="OSER home">~oser\/<\/a>/,
      file,
    );
    assert.ok(
      header.includes('href="https://github.com/sampsn/oser">GitHub</a>'),
      file,
    );
    assert.ok(
      header.includes('href="https://discord.gg/T8PPGwX8hq">Discord</a>'),
      file,
    );
    assert.equal(text.match(/id="mode"/g)?.length, 1, file);
    assert.doesNotMatch(sidebar, /Elsewhere|GitHub|Discord|id="mode"/, file);
    const mobile = header.match(
      /<details class="mobile">\s*<summary>Menu<\/summary>(.*?)<\/details>/s,
    )?.[1];
    assert.ok(mobile?.includes('aria-label="Directory"'), file);
    assert.equal(mobile.trim(), sidebar.trim(), file);
  }
  const home = html.get("dist/index.html");
  for (const [, stage] of read("curriculum/README.md").matchAll(/^### (.+)$/gm))
    assert.ok(home.includes(`<h3>${stage}</h3>`), stage);
});

test("each narrow table cell is labeled by its column heading", () => {
  for (const name of ["guide", "techniques", "dsa", "books"]) {
    const page = html.get(`dist/${name}/index.html`);
    const tables = page.match(/<table>.*?<\/table>/gs);
    assert.ok(tables?.length, name);
    for (const table of tables) {
      const headers = [...table.matchAll(/<th scope="col">(.*?)<\/th>/gs)].map(
        (m) => m[1].replace(/<[^>]+>/g, ""),
      );
      assert.ok(headers.length, name);
      for (const [, row] of table
        .split("<tbody>")[1]
        .matchAll(/<tr>(.*?)<\/tr>/gs)) {
        const labels = [
          ...row.matchAll(
            /<td><span class="cell-label" aria-hidden="true">(.*?)<\/span>/gs,
          ),
        ].map((m) => m[1]);
        assert.deepEqual(labels, headers, name);
      }
    }
  }
});

test("review questions keep the original question and answer in separate elements", () => {
  let count = 0;
  for (const [file, text] of html) {
    const source = text.match(
      /href="https:\/\/github.com\/sampsn\/oser\/edit\/main\/([^"]+)"/,
    )?.[1];
    if (!source) continue;
    const md = read(source);
    const reviews =
      md.match(/<details><summary>Review questions<\/summary>/g)?.length ?? 0;
    assert.equal(
      text.match(/<details class="review">/g)?.length ?? 0,
      reviews,
      file,
    );
    const pairs = [
      ...md.matchAll(/<details><summary>(.*?)<\/summary>([^<\n]+)<\/details>/g),
    ];
    assert.equal(
      pairs.length,
      (md.match(/<details>/g)?.length ?? 0) - reviews,
      file,
    );
    for (const [, question, answer] of pairs) {
      assert.ok(
        text.includes(
          `<details class="question"><summary>${question}</summary><p class="answer"><b>Answer</b> ${answer}</p></details>`,
        ),
        file,
      );
      count++;
    }
  }
  assert.ok(count > 0);
});

test("Astro emits one static page per source with native navigation", () => {
  const sources = files("curriculum").filter((f) => f.endsWith(".md"));
  const rendered = [];
  for (const [file, text] of html) {
    if (file === "dist/404.html") continue;
    const source = text.match(
      /href="https:\/\/github.com\/sampsn\/oser\/edit\/main\/([^"]+)"/,
    )?.[1];
    rendered.push(source);
    const exercise = /^curriculum\/[^/]+\/(?!README)/.test(source);
    assert.equal(
      text.match(/aria-label="Exercise navigation"/g)?.length ?? 0,
      exercise ? 2 : 0,
      file,
    );
    assert.doesNotMatch(
      text,
      /<astro-island\b|<script(?! src="\/(?:mode|legacy)\.js"| type="module" src="\/_astro\/Directory\.[\w.-]+\.js")/,
      file,
    );
  }
  assert.deepEqual(rendered.sort(), sources.sort());
  assert.equal(
    html.get("dist/index.html").match(/<details open\b/g)?.length,
    1,
  );
});

test("only exercise pages have a discussion and each keeps its Workspace ID", () => {
  const legacy = JSON.parse(read("site/legacy.json"));
  const seen = new Set();
  for (const [file, text] of html) {
    assert.equal(text.match(/id="account"/g)?.length, 1, file);
    assert.equal(text.match(/<script type="module"/g)?.length, 1, file);
    const source = text.match(
      /edit\/main\/curriculum\/[^/]+\/([^/"]+)\.md"/,
    )?.[1];
    const exercise = source && source !== "README";
    const ids = [...text.matchAll(/id="comments" data-thread="([^"]+)"/g)];
    assert.equal(ids.length, exercise ? 1 : 0, file);
    if (!exercise) continue;
    const id = ids[0][1];
    assert.ok(!seen.has(id), id);
    seen.add(id);
    if (
      /^[a-z]?\d{2}(?:[a-z]|-final)$/i.test(source) &&
      Object.values(legacy).includes(source.toLowerCase())
    ) {
      assert.match(id, /^[a-z]/);
      assert.equal(legacy[id], source.toLowerCase(), file);
    } else {
      assert.match(id, /^exercise-/);
    }
  }
  assert.ok(seen.has("unix-tools-print-command-line-arguments-with-echo"));
  assert.ok(seen.has("releases-final"));
});
