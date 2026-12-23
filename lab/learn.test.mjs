import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { exerciseHistory, workshopAddress } from "../src/ide/session.js";
import { contents, scanFrontMatter, resolveCitation, printedLabel } from "../src/ide/bookNavigation.js";
import { localShelf, locatePage, citationPage } from "../src/ide/books.js";
import { IDBFactory } from "fake-indexeddb";
import { recentExercises } from "./sync.js";
import { starters } from "./workspaces.js";
const { tracks, pages } = JSON.parse(
  readFileSync(new URL("../dist/lab.json", import.meta.url)),
);
test("all language exercises have their own workspace and a valid editor starter", () => {
  const ids = new Set();
  const projects = tracks.at(-1).projects;
  assert.equal(projects.length, 3);
  for (const project of projects) {
    assert(project.optional);
    assert.equal(project.lessons.length, 3);
    for (const path of project.lessons) {
      const page = pages[path];
      assert(page.lang in starters);
      assert.match(page.thread, /^[a-z0-9-]+$/);
      assert(!ids.has(page.thread));
      ids.add(page.thread);
      assert.equal(page.project, project.route);
      assert.match(path, /^\/[a-z0-9-]+\/[a-z0-9-]+\/$/);
      for (const id of ["description", "example", "concepts-to-learn"])
        assert(page.body.includes('id="' + id + '"'));
    }
  }
  assert.equal(ids.size, 9);
});
test("all internal learning links resolve in the split pane", () => {
  for (const page of Object.values(pages).filter(
    (p) => p.lang || p.title === "Beginner prerequisites",
  )) {
    for (const [, href] of page.body.matchAll(/href="([^"]+)"/g)) {
      if (!href.startsWith("https://")) assert(pages[href], href);
    }
  }
});

test("home opens the roadmap beside the first or last workspace, preserving deep links", () => {
  const routes = ["/unix/echo/", "/cpu/adder/"];
  const open = (path, last = "") =>
    workshopAddress("https://example.org" + path, routes, last);
  assert.equal(open("/").searchParams.get("read"), "projects");
  assert.equal(open("/").pathname, "/split/unix/echo/");
  assert.equal(open("/", "/removed/").pathname, "/split/unix/echo/");
  const resume = open("/?ref=home", routes[1]);
  assert.equal(resume.pathname, "/split/cpu/adder/");
  assert.equal(resume.searchParams.get("read"), "projects");
  assert.equal(resume.searchParams.get("ref"), "home");
  assert.equal(open("/?read=/guide/").searchParams.get("read"), "/guide/");
  assert.equal(open("/#comments").search, "");
  for (const path of [
    "/split/unix/echo/",
    "/split/cpu/adder/#comments",
    "/unix/echo/",
    "/split/unix/echo/?read=/books/",
  ])
    assert.equal(open(path, routes[1]).href, "https://example.org" + path);
});

test("browsing keeps Start here until an exercise opens, then resumes per account", () => {
  const routes = ["/unix/echo/", "/cpu/adder/"];
  const records = new Map();
  const browser = {
    localStorage: {
      getItem: (key) => records.get(key),
      setItem: (key, route) => records.set(key, route),
    },
  };
  const historyFor = (userId, ordered = routes) =>
    exerciseHistory(userId, ordered, browser);
  const visits = historyFor("");
  workshopAddress("https://example.org/", routes, visits.last);
  assert.equal(historyFor("").last, "");
  visits.opened(routes[1]);
  const returning = historyFor("");
  assert.equal(returning.last, routes[1]);
  assert.equal(
    workshopAddress("https://example.org/", routes, returning.last).pathname,
    "/split/cpu/adder/",
  );
  assert.equal(historyFor("learner").last, "");
  historyFor("learner").opened(routes[0]);
  assert.equal(historyFor("learner").last, routes[0]);
  assert.equal(historyFor("").last, routes[1]);
  assert.equal(historyFor("", [routes[0]]).last, "");
});

test("Workshop opens first and Docs shares the tree without loading the editor", () => {
  const home = readFileSync("dist/index.html", "utf8");
  assert.match(home, /component-url="[^"]*Workbench/);
  const docs = readFileSync("dist/unix/echo/index.html", "utf8");
  assert.match(docs, /component-url="[^"]*RoadmapTree/);
  assert.doesNotMatch(
    docs,
    /Workbench\.|playground\.wasm|playground\.js|lab\.json/,
  );
  assert.ok(docs.includes('href="/split/unix/echo/"'));
  for (const link of [
    "/guide/",
    "/prerequisites/",
    "/books/",
    "/topics/",
    "/dsa/",
    "/techniques/",
  ]) {
    assert.ok(docs.includes('href="' + link + '"'), link);
  }
  for (const track of tracks) {
    assert.ok(docs.includes('data-group="' + track.id + '"'), track.name);
    for (const project of track.projects)
      for (const route of [project.route, ...project.lessons])
        assert.ok(docs.includes('href="' + route + '"'), route);
  }
});

test("each mini-project has one optional topic list with unique destinations", () => {
  for (const page of Object.values(pages).filter((page) => page.thread)) {
    assert.doesNotMatch(page.body, /Explore ·/);
    const groups = [
      ...page.body.matchAll(/<details class="topicPages">(.*?)<\/details>/gs),
    ];
    assert.equal(groups.length, 1, page.title);
    const links = [...groups[0][1].matchAll(/href="([^"]+)"/g)].map(
      (m) => m[1],
    );
    assert.ok(links.length);
    assert.equal(links.length, new Set(links).size);
    for (const route of links) assert.equal(pages[route].kind, "topic");
  }
});

test("career filters keep the exact order across projects without cloning exercises", async () => {
  const { outline, careerProjects } = await import("../src/lib/outline.ts");
  const tree = outline(JSON.parse(readFileSync("dist/lab.json", "utf8")));
  assert.ok(tree.careers.length >= 4);
  for (const path of tree.careers) {
    const groups = careerProjects(tree, path.steps);
    assert.deepEqual(
      groups.flatMap((g) => g.lessons),
      path.steps,
    );
    assert.ok(groups.length > 1);
    for (const group of groups)
      for (const r of group.lessons)
        assert.equal(pages[r].project, group.route);
  }
});

import { questions, dailyPlan, schedule } from "../src/ide/review.ts";
test("quizzes cover each authored question once, with explanations and sources", () => {
  const ids = new Set();
  for (const page of Object.values(pages).filter((p) => p.thread)) {
    const deck = questions(page);
    assert.ok(deck.length, page.file);
    assert.equal(
      deck.length,
      page.body.match(/class="question"/g).length,
      page.file,
    );
    assert.equal(
      deck.filter((c) => c.alternative).length,
      (page.body.match(/Common misconception<\/strong>/g) ?? []).length,
    );
    for (const card of deck) {
      const id = card.exercise + ":" + card.key;
      assert.ok(!ids.has(id), id);
      ids.add(id);
      assert.match(card.key, /^[a-z0-9-]{1,160}:[a-z0-9]+$/);
      assert.ok(card.prompt && card.answer && card.reading && card.topic, id);
      if (card.misconception) assert.ok(card.explanation, id);
      assert.notEqual(card.alternative, card.answer);
    }
  }
});
test("daily review prioritizes missed and uncertain questions, saves pins independently and caps repeats", () => {
  const cards = questions(pages["/unix/echo/"]);
  const history = new Map();
  const plan = (day) => dailyPlan(cards, (c) => history.get(c), day, 3);
  assert.equal(new Set(plan(1).queue.map((c) => c.topic)).size, 3);
  history.set(cards[2], schedule(undefined, "again", 1, true));
  history.set(cards[0], schedule(undefined, "hard", 1));
  history.set(cards[1], { saved: true, misses: 0, updated: 0 });
  assert.deepEqual(plan(1).saved, [cards[1]]);
  assert.deepEqual(plan(1).trouble, [cards[2], cards[0]]);
  assert.equal(plan(1).today, 1);
  assert.equal(plan(1).queue.length, 2);
  assert.equal(plan(2).due, 1);
  assert.deepEqual(plan(3).queue.slice(0, 2), [cards[2], cards[0]]);
  const success = schedule(history.get(cards[2]), "good", 3, true);
  history.set(cards[2], success);
  assert.deepEqual(plan(3).trouble, [cards[0]]);
  assert.equal(success.misses, 1);
  assert.equal(schedule(success, "good", 3).interval, 3);
  assert.equal(schedule(success, "good", 6).interval, 6);
  assert.equal(schedule({ ...success, interval: 48 }, "good", 60).interval, 60);
});

test("recent exercises keep five distinct visits in order across devices", () => {
  const entries = [..."abcdeaf"].map((exercise, updated) => ({
    exercise,
    updated,
  }));
  assert.deepEqual(
    recentExercises(entries.reverse()).map((v) => v.exercise),
    [..."faedc"],
  );
});

test("book references prefer calibration, then embedded labels, and avoid false page matches", () => {
  const labels = ["i", "ii", "1", "2", "3"];
  assert.equal(citationPage("§6.6, p. 122"), 122);
  assert.equal(citationPage("§1.2, pp. 4–6"), 4);
  assert.equal(citationPage("§6.6"), null);
  assert.equal(locatePage(1, labels, null, 5), 3);
  assert.equal(locatePage(2, labels, 2, 5), 3);
  assert.equal(locatePage(5, null, null, 5), 5);
  assert.equal(locatePage(4, null, 3, 5), null);
});
test("CS:APP references follow nested, named bookmarks before raw PDF indices", async () => {
  const doc = {
    numPages: 1050,
    getDestination: async name => name === "sec12" ? [{num:21}, {name:"Fit"}] : null,
    getPageIndex: async ref => ref.num === 21 ? 28 : 3,
  };
  const outline = contents([{ title:"Chapter 1", items:[
    {title:"1.20 Unrelated section", dest:[39]},
    {title:"1.2.1 A subsection", dest:[32]},
    {title:"Section 1.2 Programs", dest:"sec12"},
    {title:"1.3 Next", dest:[31]},
  ]}]);
  assert.equal(outline[3].depth,1);
  const locator = "§1.2, p. 4";
  const numbered = {outline,labels:["1","2","3","4"]};
  const match = await resolveCitation(doc,locator,numbered);
  assert.equal(match.page,29);
  assert.equal(match.dest,"sec12");
  assert.equal((await resolveCitation(doc,locator,{...numbered,first:11})).page,14);
  assert.equal((await resolveCitation(doc,"§§1.3–1.5",numbered)).page,32);
  assert.equal(await resolveCitation(doc,"§1.4",numbered),null);
  const labels=["i","ii","1","2","3","4"];
  assert.equal((await resolveCitation(doc,locator,{outline:[{title:"1.2",dest:"broken"}],labels})).page,6);
  assert.equal(printedLabel(6,labels,null),"4");
  assert.equal(printedLabel(8,labels,5),"4");
  assert.equal(printedLabel(2,labels,5),null);
});

test("front matter scan recognizes repeated page numbers and a textual contents list", async () => {
  const line = (str,y) => ({str,transform:[1,0,0,1,10,y],hasEOL:true});
  const doc = {numPages:1000, async getPage(n) {
    assert.ok(n<=8);
    const items = n===2 ? [line("1.1 Introduction ... 1",320),line("1.2 Programs .... 4",300)]
      : n<=5 ? [line("1",220)] : [line("Chapter 1    "+(n-5),538)];
    return {view:[0,0,450,560],getTextContent:async()=>({items})};
  }};
  const {first,rows}=await scanFrontMatter(doc);
  assert.equal(first,6);
  assert.equal(rows.length,2);
  const target = await resolveCitation(doc,"§1.2",{outline:rows,detected:first});
  assert.equal(target.page,9);
  assert.equal((await resolveCitation(doc,"p. 4",{outline:[]})).method,"estimate");
  assert.equal(await resolveCitation(doc,"p. 2000",{outline:[]}),null);
});
test("a PDF and its page mapping stay on one device, scoped to the reader", async () => {
  const db = new IDBFactory(),
    personal = localShelf("reader", db);
  await personal.replace("TLPI", new Blob(["example"]));
  await personal.calibrate("TLPI", 9);
  await personal.remember("TLPI", 42);
  assert.equal(await localShelf("reader", db).position("TLPI"), 42);
  assert.equal(await localShelf("other", db).position("TLPI"), undefined);
  assert.equal(await localShelf("reader", db).first("TLPI"), 9);
  assert.equal(await (await personal.file("TLPI")).text(), "example");
  assert.deepEqual(await localShelf("guest", db).keys(), []);
  assert.deepEqual(await localShelf("other", db).keys(), []);
  assert.deepEqual(await localShelf("reader", new IDBFactory()).keys(), []);
  await personal.replace("TLPI", new Blob(["second edition"]));
  assert.equal(await personal.first("TLPI"), undefined);
  assert.equal(await personal.position("TLPI"), undefined);
  await personal.replace("TLPI", null);
  assert.deepEqual(await personal.keys(), []);
});
