import { currentPath, remember, neighbor } from "../lib/journey";
import { bookIndex, bookLinks, updateBookLinks, localShelf } from "./books.js";
import { Practice } from "./practice.svelte";
import { tick } from "svelte";
import { SvelteSet } from "svelte/reactivity";
import {
  label,
  layouts,
  linkContent,
  type Curriculum,
  type Exercise,
} from "./catalog";
import { manualReference } from "./manual.js";
import { lesson } from "./lesson.js";
import {
  exerciseHistory,
  fixtures,
  recoverEdits,
  store,
  workshopAddress,
} from "./session.js";
import { attachDivider } from "./divider.js";
import type { startEditor } from "./editor/editor.js";
import type { openWorkspaces } from "../../lab/workspaces.js";

export type Storage = Awaited<ReturnType<typeof openWorkspaces>>;
export type Status = { state: string; message: string };
type Editor = Awaited<ReturnType<typeof startEditor>>;
type Draft = {
  source?: string;
  args?: string;
  input?: string;
  standard?: string;
};
type SidePane = "notes" | "memory" | "snapshots";
type Program = { lang: string; buffers: Record<string, Draft> };
const element = (id: string) => document.getElementById(id)!;
const screens: Record<string, string> = {
  reference: "splitPaper",
  overview: "splitPaper",
  discussion: "splitThread",
  projects: "splitList",
  quiz: "splitQuiz",
  review: "splitQuiz",
  lesson: "reading",
};

// One session per browser tab. Changing the reading pane never unmounts
// CodeMirror or switches the program's virtual filesystem.
export class Studio {
  route = $state("");
  bookTab = $state("");
  readonly books: ReturnType<typeof bookIndex>;
  readonly shelf: ReturnType<typeof localShelf>;
  attached = new Set<string>();
  bookRequest = $state.raw<{
    name: string;
    locator: string;
    manage: boolean;
  }>();
  async refreshBooks() {
    this.attached = new Set((await this.shelf.keys()) as string[]);
    updateBookLinks(document, this.books, this.attached);
  }
  layout = location.pathname.split("/")[1] || "split";
  page = $derived.by(() => this.catalog.pages[this.route] as Exercise);
  project = $derived.by(() => this.catalog.projects.get(this.page.project)!);
  pathId = $state(currentPath());
  paths = $derived.by(() =>
    this.catalog.paths.filter((p) => p.steps.includes(this.route)),
  );
  path = $derived(
    this.paths.find((p) => p.id === this.pathId) ??
      this.paths.find((p) => this.catalog.tracks.some((t) => t.id === p.id)),
  );
  career = $derived.by(() =>
    this.path && this.catalog.pages["/goals/" + this.path.id + "/"]
      ? this.path
      : undefined,
  );
  docsHref = $derived.by(() => {
    if (this.view === "discussion") return this.route + "#comments";
    if (this.catalog.pages[this.active]) return this.active;
    return this.route;
  });
  follow(id: string) {
    this.pathId = id;
    remember(id);
    void tick().then(() => this.decorate(element("reading")));
  }
  trackCount() {
    return this.catalog.tracks.filter((t) =>
      t.projects.some((p) => p.route === this.project.route),
    ).length;
  }
  neighbor(delta: number) {
    return neighbor(
      this.catalog.paths,
      this.route,
      this.path?.id ?? "",
      this.project.lessons,
      delta,
    );
  }
  content = $derived.by(() =>
    lesson(
      this.route,
      this.page,
      {
        ...this.project,
        track:
          (this.career
            ? this.career.name +
              " · Step " +
              (this.career.steps.indexOf(this.route) + 1) +
              " of " +
              this.career.steps.length
            : this.path?.name) ??
          (this.trackCount() > 1 ? this.project.label : this.project.track),
      },
      this.layout === "split",
    ),
  );
  done = new SvelteSet<string>();
  side = $state<SidePane | "">("");
  sideLabel = $derived(
    this.side === "notes"
      ? "Exercise notes"
      : this.side === "memory"
        ? "Memory visualizer"
        : "Snapshots",
  );
  noteTarget = $state("");
  paletteOpen = $state(false);
  testRequest = $state(0);
  draftRevision = $state(0);
  example = $state("");
  language = $state("");
  bufferKey = $derived([this.route, this.language, this.example].join(":"));
  openTool(name: SidePane | "palette" | "tests") {
    if (!this.route) return;
    if (name === "palette") {
      this.paletteOpen = true;
      return;
    }
    this.showPanel("code");
    if (name === "tests") this.editor.showTests();
    else void this.setSide(name);
  }
  async showNote(id: string) {
    this.showPanel("code");
    if (this.side !== "notes") await this.setSide("notes");
    this.noteTarget = id;
  }
  vim = $state(false);
  pane = $state("read");
  active = $state("lesson");
  view = $derived.by(() =>
    !this.route
      ? "lesson"
      : this.active === this.page.project
        ? "overview"
        : this.catalog.pages[this.active]
          ? "reference"
          : this.active,
  );
  collapsed = $state(Boolean(store.get("roadmap-collapsed", false)));
  canGoBack = $state(false);
  private readonly visits: ReturnType<typeof exerciseHistory>;
  readonly practice: Practice;
  started = $derived.by(
    () =>
      !!this.practice.resume ||
      !!this.visits.last ||
      !!this.done.size ||
      !!this.storage.notes.size,
  );
  resume = $derived.by(
    () => this.practice.resume || this.visits.last || this.route,
  );
  resuming = $state(false);
  quizIndex = $state(0);
  origin = $state("");
  track = $derived.by(
    () =>
      this.catalog.tracks.find(
        (t) =>
          t.id === this.path?.id &&
          t.projects.some((p) => p.route === this.page.project),
      ) ??
      this.catalog.tracks.find((t) =>
        t.projects.some((p) => p.route === this.page.project),
      )!,
  );
  browseTrack() {
    const id = this.track.id;
    this.follow(id);
    this.open("projects", id);
  }
  hasDiscussion = $state(false);
  hasProjects = $state(false);
  step = $state(0);
  expanded = $state(false);
  library = $state("projects");
  references = $state<{ dest: string; fragment: string }[]>([]);
  currentRef = $derived(this.references.at(-1));
  program!: Program;
  editor!: Editor;
  private request = 0;
  private dirty = false;
  private switching = false;
  private saveTimer?: number;

  constructor(
    readonly catalog: Curriculum,
    readonly storage: Storage,
    readonly status: Status,
  ) {
    for (const r of catalog.ordered)
      if (storage.completed.has(catalog.pages[r].thread)) this.done.add(r);
    for (const r of storage.userId ? [] : store.get("done", [])) {
      const id = catalog.pages[r]?.thread;
      if (id && !this.done.has(r)) {
        this.done.add(r);
        storage.complete(id, true);
      }
    }
    if (!storage.userId) store.set("done", []);
    this.books = bookIndex(catalog.pages["/books/"].body);
    this.shelf = localShelf(storage.userId);
    void this.refreshBooks().catch(() => {}); // Show storage errors on attachment.
    this.visits = exerciseHistory(storage.userId, catalog.ordered);
    this.practice = new Practice(catalog, storage);
    // Migrate a local-only visit once, never ahead of an account bookmark.
    if (
      !storage.study.has("resume") &&
      this.visits.last &&
      this.status.state !== "offline"
    )
      this.practice.visit(catalog.pages[this.visits.last].thread!);
  }

  private browsed() {
    this.practice.browse(this.page.thread);
    // The first genuine visit gives Start here a destination until work begins.
    if (!this.practice.resume && !this.visits.last) this.markWorking();
  }

  markWorking() {
    if (!this.route || this.switching) return;
    const last = this.storage.study.get("resume");
    if (
      last?.exercise === this.page.thread &&
      Date.now() - last.updated < 30000
    )
      return;
    this.visits.opened(this.route);
    this.practice.visit(this.page.thread);
    if (this.practice.recent[0] !== this.route)
      this.practice.browse(this.page.thread);
  }

  async continueExercise() {
    if (this.resuming) return;
    const request = this.request,
      address = location.href;
    this.resuming = true;
    try {
      if (this.storage.userId) {
        this.flush();
        const ok = await this.storage.refresh();
        if (request !== this.request || location.href !== address) return;
        // Clean edits from elsewhere are installed only before the editor mounts.
        if (ok && this.status.state === "stale" && !this.editor.busy) {
          location.assign("/split" + this.resume);
          return;
        }
      }
      if (this.resume !== this.route) {
        this.collapse(false);
        await this.choose(this.resume);
      } else this.open("lesson");
    } finally {
      this.resuming = false;
    }
  }

  saveDraft = () => {
    clearTimeout(this.saveTimer);
    const ide = this.editor;
    if (!this.dirty || this.switching || !this.route || !ide.editingLesson)
      return;
    this.dirty = false;
    this.program.lang = ide.lang;
    this.program.buffers[ide.lang] = {
      source: ide.source,
      args: ide.programArgs.value,
      input: ide.stdin.value,
      standard: ide.standard(),
    };
    this.storage.saveProgram(this.page.thread, this.program);
  };
  private changed = () => {
    if (this.switching || !this.editor.editingLesson) return;
    this.dirty = true;
    clearTimeout(this.saveTimer);
    this.saveTimer = window.setTimeout(this.saveDraft, 180);
  };
  activeBuffer = () => {
    const ide = this.editor;
    if (
      ide.editingLesson &&
      (this.switching || this.example) &&
      element("sidebar").classList.contains("showExamples")
    )
      element("exampleToggle").click();
    this.language = ide.lang;
    this.example = ide.editingLesson ? "" : ide.exampleName;
    if (
      ide.editingLesson &&
      !this.switching &&
      this.program.lang !== ide.lang
    ) {
      this.changed();
      this.saveDraft();
    }
    if (innerWidth > 880 && ide.workspace.clientWidth <= 1010)
      ide.workspace.classList.add("closed");
  };

  private conceptKey() {
    return "concepts:" + (this.storage.userId || "guest") + this.route;
  }
  private conceptList() {
    return [
      ...element("reading").querySelectorAll<HTMLDetailsElement>(
        "details.lessonConcept",
      ),
    ];
  }
  private syncConcepts() {
    const items = this.conceptList();
    const toggle = element("reading").querySelector("[data-concepts]");
    if (!toggle) return;
    const open = items.filter((d) => d.open);
    toggle.textContent =
      open.length === items.length ? "Collapse all" : "Expand all";
    store.set(
      this.conceptKey(),
      open.map((d) => d.parentElement!.id),
    );
  }
  private restoreConcepts() {
    const expanded = store.get(this.conceptKey(), []);
    for (const detail of this.conceptList())
      detail.open =
        Array.isArray(expanded) && expanded.includes(detail.parentElement!.id);
    this.syncConcepts();
  }

  async start(editor: Editor) {
    this.editor = editor;
    editor.workspace.classList.toggle(
      "closed",
      this.layout !== "guided" || innerWidth < 1060,
    );
    editor.editor.on("change", () => {
      if (editor.showingMain) this.draftRevision++;
      if (editor.editingMain) {
        this.changed();
        this.markWorking();
      }
    });
    for (const id of ["clearInput", "clearArgs"])
      element(id).addEventListener("click", this.changed);
    element("inputForm").addEventListener("submit", this.changed);
    for (const field of [
      editor.stdin,
      editor.programArgs,
      element("languages"),
    ])
      field.addEventListener("input", this.changed);
    element("shade").addEventListener("click", () => {
      if (innerWidth > 880) editor.workspace.classList.add("closed");
    });
    document.addEventListener(
      "toggle",
      (e) => {
        if (
          e.target instanceof HTMLDetailsElement &&
          e.target.matches("#reading .lessonConcept")
        )
          this.syncConcepts();
      },
      true,
    );
    await this.fromAddress();
    await tick();
    attachDivider({
      small: matchMedia("(max-width: 820px)"),
      store,
      refresh: () => editor.refresh(),
    });
    new ResizeObserver(() => editor.refresh()).observe(editor.workspace);
  }

  flush = () => {
    this.editor?.flushFiles();
    this.saveDraft();
  };
  fromAddress = async (event?: PopStateEvent) => {
    if (location.pathname === "/") {
      const home = workshopAddress(
        location.href,
        this.catalog.ordered,
        this.resume,
      );
      history.replaceState({}, "", home);
    }
    if (
      !event &&
      this.storage.userId &&
      this.practice.resume &&
      location.pathname.startsWith("/split/") &&
      new URL(location.href).searchParams.get("read") === "projects"
    ) {
      const menu = new URL(location.href);
      menu.pathname = "/split" + this.practice.resume;
      history.replaceState({}, "", menu);
    }
    const [, layout, ...tail] = location.pathname.split("/");
    const dest = "/" + tail.join("/").replace(/\/?$/, "/");
    if (this.editor.busy && this.route !== dest) {
      history.replaceState({}, "", "/" + this.layout + this.route);
      this.editor.notify("Stop the program before leaving this exercise.");
      return;
    }
    if (!layouts.includes(layout)) return;
    const { ordered, pages } = this.catalog;
    if (!(await this.choose(ordered.includes(dest) ? dest : ordered[0], false)))
      return;
    const requested = new URL(location.href).searchParams.get("read");
    if (this.layout === "split") {
      const section = this.catalog.tracks.some(
        (t) => t.id === location.hash.slice(1),
      );
      if (event || requested || section || location.hash) this.collapse(false);
      this.open(
        requested ||
          (location.hash === "#comments"
            ? "discussion"
            : section
              ? "projects"
              : "lesson"),
        location.hash.slice(1),
        false,
      );
    } else {
      if (requested === "/") this.map();
      else if (requested && pages[requested])
        this.read(requested, location.hash.slice(1));
      history.replaceState({}, "", "/" + this.layout + this.route);
    }
  };
  async choose(dest: string, push = true) {
    const ticket = ++this.request;
    const from =
      this.layout === "split" && this.view === "reference" ? this.active : "";
    if (push && from)
      history.replaceState(
        { ...history.state, scroll: element("splitPaper").scrollTop },
        "",
      );
    const page = this.catalog.pages[dest];
    if (!page?.thread) return false;
    if (dest !== this.route && this.editor.busy) {
      this.editor.notify("Stop the program before changing exercises.");
      return false;
    }
    this.closeDialogs();
    if (this.route !== dest) {
      this.paletteOpen = false;
      this.noteTarget = "";
      const saved = await this.storage.load(page.thread);
      if (ticket !== this.request) return false;
      if (this.editor.busy) {
        this.editor.notify("Stop the program before changing exercises.");
        return false;
      }
      this.flush();
      this.switching = true;
      this.route = dest;
      store.set("last-exercise", dest);
      this.program =
        saved.program ??
        (this.storage.userId
          ? { lang: "c", buffers: {} }
          : recoverEdits(dest, page));
      if (!saved.program && page.lang) this.program.lang = page.lang;
      if (!saved.program && Object.keys(this.program.buffers).length)
        this.storage.saveProgram(page.thread, this.program);
      this.active = "lesson";
      this.hasDiscussion = false;
      this.hasProjects = false;
      this.step = 0;
      this.pane = "read";
      this.editor.activate(
        page.thread,
        this.program.lang,
        this.program.buffers,
        saved.files,
      );
      this.switching = false;
      if (this.layout !== "split") this.browsed();
      this.activeBuffer();
      document.title = label(page) + " · " + page.title + " | OSER Workshop";
      await tick();
      if (ticket !== this.request) return false;
      this.decorate(element("reading"));
      this.restoreConcepts();
      element("reading").scrollTop = 0;
      element("splitThread").scrollTop = 0;
      this.editor.refresh();
    }
    if (push) {
      history.pushState({ from }, "", "/" + this.layout + dest);
      if (this.layout === "split") this.open("lesson", "", false);
    }
    return true;
  }

  next(delta: number) {
    const dest = this.neighbor(delta);
    if (dest) void this.choose(dest);
    else if (delta > 0) this.map();
  }
  complete() {
    this.markWorking();
    if (this.done.has(this.route)) this.done.delete(this.route);
    else this.done.add(this.route);
    this.storage.complete(this.page.thread, this.done.has(this.route));
  }
  async setSide(name: SidePane | "") {
    this.side = name;
    await tick();
    if (!this.side) this.editor.editor.focus();
    else if (this.editor.workspace.clientWidth <= 1010) {
      // The file tree switches to an overlay on narrower editor widths.
      this.editor.workspace.classList.remove("open");
      if (innerWidth > 880) this.editor.workspace.classList.add("closed");
    }
  }
  collapse(value: boolean) {
    this.collapsed = value;
    store.set("roadmap-collapsed", value);
  }
  showPanel(name: string) {
    this.pane = name;
    this.editor.refresh();
  }
  readHref(dest: string) {
    return "/" + this.layout + this.route + "?read=" + encodeURIComponent(dest);
  }
  decorate(root: HTMLElement) {
    linkContent(root, this.catalog.pages, this.layout, this.route);
    bookLinks(root, this.books);
    updateBookLinks(root, this.books, this.attached);
  }
  open(dest: string, fragment = "", push = true) {
    if (dest === "notes") {
      void this.setSide("notes");
      dest = "lesson";
    }
    if (push) this.collapse(false);
    const { pages } = this.catalog;
    // Old links to the two retired menus now open the same tree.
    if (dest === "/" || dest === "menu") dest = "projects";
    if (
      dest === this.route ||
      (!pages[dest] &&
        !["lesson", "projects", "discussion", "quiz", "review"].includes(dest))
    )
      dest = "lesson";
    const same = dest === this.active;
    const prior = this.active;
    this.active = dest;
    const view = this.view;
    const url = new URL("/split" + this.route, location.href);
    if (view === "discussion") url.hash = "comments";
    else {
      if (view !== "lesson") url.searchParams.set("read", dest);
      url.hash = fragment;
    }
    if (push && location.href !== url.href) {
      const from =
        view === "lesson" &&
        prior !== "lesson" &&
        pages[prior] &&
        prior !== this.page.project
          ? prior
          : "";
      if (from)
        history.replaceState(
          { ...history.state, scroll: element("splitPaper").scrollTop },
          "",
        );
      history.pushState({ site: true, from }, "", url);
    }
    this.origin = history.state?.from || "";
    if (view === "quiz")
      this.quizIndex = Math.max(
        0,
        Math.min(
          this.practice.deck(this.route).length - 1,
          /^q[1-9]\d*$/.test(fragment) ? Number(fragment.slice(1)) - 1 : 0,
        ),
      );
    this.canGoBack = !!history.state?.site;
    if (view === "lesson" || view === "quiz") this.browsed();
    if (view === "discussion") this.hasDiscussion = true;
    if (view === "projects") this.hasProjects = true;
    const title: Record<string, string> = {
      quiz: "Quiz · " + this.page.title,
      review: "Daily review",
      discussion: "Discussion · " + this.page.title,
      projects: "Browse roadmap",
      overview: this.project.label,
    };
    document.title =
      (title[view] ||
        pages[dest]?.title ||
        label(this.page) + " · " + this.page.title) + " | OSER Workshop";
    void tick().then(() => {
      if (this.active !== dest) return;
      const root = element(screens[view]);
      if (view === "projects") {
        if (innerWidth > 820) root.querySelector("input")?.focus();
        const topic =
          fragment &&
          root.querySelector<HTMLDetailsElement>(
            '[data-group="' + CSS.escape(fragment) + '"]',
          );
        if (topic) {
          for (
            let d: HTMLDetailsElement | null = topic;
            d;
            d = d.parentElement?.closest("details") ?? null
          )
            d.open = true;
          const current = topic.querySelector<HTMLAnchorElement>(
            'a[aria-current="page"]',
          );
          (current ?? topic).scrollIntoView({
            block: current ? "center" : "start",
          });
        }
        return;
      }
      if (view === "quiz" || view === "review") {
        root.scrollTop = 0;
        return;
      }
      this.decorate(root);
      if (view === "reference" && history.state?.scroll != null) {
        root.scrollTop = history.state.scroll;
        return;
      }
      if (fragment && view !== "discussion") {
        const target = root.querySelector("#" + CSS.escape(fragment));
        const detail = target?.querySelector<HTMLDetailsElement>(
          ":scope > .lessonConcept",
        );
        if (detail) detail.open = true;
        target?.scrollIntoView({ block: "start" });
      } else if (same || (pages[dest] && dest !== prior)) root.scrollTop = 0;
    });
  }
  toggle(view: string) {
    this.open(!this.collapsed && this.active === view ? "lesson" : view);
  }
  map() {
    if (this.layout === "split") return this.open("projects");
    this.showLibrary("projects");
  }
  showLibrary(name: string) {
    this.library = name;
    void tick().then(() => {
      const dlg = element("libraryDialog") as HTMLDialogElement;
      dlg.showModal();
      if (innerWidth > 820) dlg.querySelector("input")?.focus();
    });
  }
  closeDialogs() {
    for (const id of ["libraryDialog", "reference"]) {
      const dlg = document.getElementById(id) as HTMLDialogElement | null;
      if (dlg?.open) dlg.close();
    }
  }
  read(dest: string, fragment = "", back = false) {
    if (this.layout === "split") return this.open(dest, fragment);
    const dlg = element("reference") as HTMLDialogElement;
    if (!dlg.open) {
      this.references = [];
      dlg.showModal();
    }
    if (!back) this.references.push({ dest, fragment });
    void tick().then(() => {
      const body = element("referenceBody");
      if (dest === "lesson")
        body.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
      this.decorate(body);
      body.scrollTop = 0;
      if (fragment)
        body.querySelector("#" + CSS.escape(fragment))?.scrollIntoView();
    });
  }
  previousRef() {
    this.references.pop();
    if (this.currentRef)
      this.read(this.currentRef.dest, this.currentRef.fragment, true);
  }
  useInput() {
    const ide = this.editor;
    if (ide.busy)
      return ide.notify("Stop the program before changing its input.");
    this.closeDialogs();
    const sample = fixtures[this.route as keyof typeof fixtures];
    const args = "args" in sample ? sample.args : "";
    const input = "input" in sample ? sample.input : "";
    if (!ide.editingLesson) ide.returnToExercise();
    ide.setInput(args, input);
    ide.showIO(true);
    this.showPanel("code");
    const target = args ? ide.programArgs : ide.stdin;
    target.focus();
    target.select();
    ide.notify(args ? "Example arguments loaded" : "Sample text ready to send");
    this.changed();
    this.saveDraft();
  }
  click = (e: MouseEvent) => {
    if (!(e.target instanceof Element) || e.defaultPrevented || e.button !== 0)
      return;
    const book = e.target.closest<HTMLButtonElement>("button[data-book]");
    if (book?.dataset.book && this.books.has(book.dataset.book)) {
      this.bookRequest = {
        name: book.dataset.book,
        locator: book.dataset.locator || "",
        manage: book.hasAttribute("data-manage"),
      };
      return;
    }
    if (e.target.closest("[data-concepts]")) {
      const items = this.conceptList();
      const expand = items.some((d) => !d.open);
      for (const item of items) item.open = expand;
      this.syncConcepts();
      return;
    }
    const quiz = e.target.closest<HTMLElement>("[data-quiz]");
    if (quiz) return this.open("quiz", "q" + (Number(quiz.dataset.quiz) + 1));
    if (e.target.closest("[data-sample]")) return this.useInput();
    if (
      e.target instanceof HTMLDialogElement &&
      e.target.classList.contains("labDialog")
    ) {
      const rect = e.target.getBoundingClientRect();
      if (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      )
        e.target.close();
    }
    const a = e.target.closest<HTMLAnchorElement>("a[href]");
    if (
      !a ||
      a.hasAttribute("data-reader") ||
      a.id === "discuss" ||
      a.hasAttribute("download") ||
      a.closest("#workspace") ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      e.altKey
    )
      return;
    if (a.origin !== location.origin) {
      const manual = manualReference(a);
      if (manual && a.closest("#reader, #stepText, #referenceBody")) {
        e.preventDefault();
        this.closeDialogs();
        if (this.layout === "tabs") this.showPanel("code");
        void this.editor.openManual(manual);
      }
      return;
    }
    const dest =
      a.dataset.dest || a.pathname.replace(/^\/(split|tabs|guided)\//, "/");
    if (dest !== "/" && !this.catalog.pages[dest]) return;
    e.preventDefault();
    const path = a.closest<HTMLElement>("[data-path]")?.dataset.path;
    if (path !== undefined)
      this.follow(this.catalog.paths.some((p) => p.id === path) ? path : "");
    if (
      this.layout === "split" &&
      (!this.catalog.pages[dest]?.project || dest === this.route)
    )
      this.open(dest === this.route ? "lesson" : dest, a.hash.slice(1));
    else if (dest === "/") {
      this.closeDialogs();
      this.map();
    } else if (this.catalog.pages[dest]?.project) {
      void this.choose(dest).then((ok) => {
        if (ok && this.route === dest && a.hash)
          this.open("lesson", a.hash.slice(1), false);
      });
    } else this.read(dest, a.hash.slice(1));
  };
}
