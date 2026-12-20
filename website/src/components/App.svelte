<script lang="ts">
  import { onMount, tick } from "svelte";
  import {
    ArrowRight,
    ArrowUpRight,
    Bookmark,
    Check,
    ChevronDown,
    Link2,
    Search,
    Terminal,
    UserRound,
  } from "@lucide/svelte";
  import Account from "./Account.svelte";
  import Review from "./Review.svelte";
  import { api, reason, type User } from "../lib/api";
  import {
    fresh,
    localDay,
    schedule,
    validStudy,
    type Check as QuizData,
    type History,
    type Rating,
    type Study,
  } from "../lib/review";
  import Reader from "./Reader.svelte";
  import ReferenceNav from "./ReferenceNav.svelte";
  import Prompt from "./Prompt.svelte";
  import Picker from "./Picker.svelte";
  import Dsa from "./Dsa.svelte";
  import type { Book, Project, Topic, Group } from "../lib/roadmap";
  import { defaultTheme, themes, themeKey, type Theme } from "../lib/themes";
  import {
    nextBuild,
    progressKey,
    paths,
    required,
    nextInPath,
    readProgress,
    toggle,
  } from "../lib/progress";
  let {
    projects,
    groups,
    books,
    topics,
    bookNotes,
  }: {
    projects: Project[];
    groups: Group[];
    books: Book[];
    topics: Topic[];
    bookNotes: string;
  } = $props();
  const nav = ["roadmap", "guide", "dsa", "library", "saved", "review"];
  let freeOnly = $state(false);
  let shared = $state("");
  const freeBooks = $derived(books.filter((b) => b.url));
  async function shareBuild(id: string) {
    const url = new URL(previousHost ? "https://oser.cc/" : location.href);
    url.searchParams.delete("layout");
    url.searchParams.delete("paths");
    url.hash = id;
    try {
      await navigator.clipboard.writeText(url.href);
      shared = id;
      setTimeout(() => {
        if (shared === id) shared = "";
      }, 1800);
    } catch {
      message =
        "Copy this link from the address bar or select it here. " + url.href;
    }
  }
  let filters = $state({ query: "", category: "", project: "" });
  let dsaScroll = 0;
  let pathName = $state("Foundation");
  const options = $derived(paths(projects, groups));
  const path = $derived(options.find((p) => p.name === pathName) ?? options[0]);
  const sequence = $derived(path.projects.flatMap((p) => p.builds));
  function choosePath(name: string) {
    pathName = name;
    try {
      localStorage.setItem("ser:path", name);
    } catch {
      storageOK = false;
    }
    if (!user) store();
  }
  const missing = (p: Project) =>
    p.prerequisites
      .map((id) => projects.find((q) => q.id === id)!)
      .filter((q) => nextBuild(q.builds, done));
  let account: Account;
  let user = $state<User | null>(null),
    version = 0,
    pending = $state(0),
    syncIssue = $state(""),
    ready = $state(false);
  let queue = Promise.resolve();
  let history = $state.raw<History>({}),
    goal = $state(3),
    checks = $state.raw<QuizData[]>([]);

  const guestReview = "ser:reviews:v1";
  function rate(id: string, r: Rating, daily: boolean) {
    history = { ...history, [id]: schedule(history[id], r, localDay(), daily) };
    store();
  }
  function guest() {
    const local = readProgress(localStorage, projects);
    const data = {
      ...fresh(),
      ...local,
      ...JSON.parse(localStorage.getItem(guestReview) ?? "{}"),
    };
    return validStudy(data) ? data : { ...fresh(), ...local };
  }
  function importGuest() {
    try {
      const g = guest();
      done = [...new Set<string>([...done, ...g.done])];
      saved = [...new Set<string>([...saved, ...g.saved])];
      history = { ...g.history, ...history };
      store();
    } catch {
      message = "Guest data unavailable.";
    }
  }
  function applyStudy(s: Study) {
    done = s.done;
    saved = s.saved;
    history = s.history;
    goal = s.goal;
  }
  let channel: BroadcastChannel | undefined;
  async function refreshAccount() {
    await reload();
    channel?.postMessage("changed");
  }
  async function reload() {
    const state = await api<{
      user: User | null;
      version: number;
      study: Study;
    }>("me");
    syncIssue = "";
    user = state.user;
    version = state.version ?? 0;
    if (user) applyStudy(state.study);
    else {
      applyStudy(fresh());
      load();
    }
  }
  let previousHost = $state(false);
  let overview = $state("");
  let builds = $derived(projects.flatMap((p) => p.builds));
  let route = $state("roadmap"),
    done = $state<string[]>([]),
    saved = $state<string[]>([]),
    theme = $state.raw<Theme>(defaultTheme);
  const study = $derived({ done, saved, history, goal });
  let storageOK = $state(true);
  let message = $state(""),
    lesson = $state(""),
    error = $state(false),
    retry = $state(0),
    copied = $state(false);
  let picker: Picker, main: HTMLElement;
  let current = $derived(builds.find((b) => b.id === route));
  let active = $derived(
    projects.find((p) => p.builds.some((b) => b.id === route)),
  );
  let savedProjects = $derived(projects.filter((p) => saved.includes(p.id)));
  const count = (p: Project) =>
    required(p.builds).filter((b) => done.includes(b.id)).length;
  const start = (p: Project) => nextBuild(p.builds, done) ?? p.builds[0];
  const label = (id: string) => builds.find((b) => b.id === id)?.code ?? id;
  const openSearch = () => picker.open("build");
  const openThemes = () => picker.open("theme");
  function apply(t: Theme) {
    theme = t;
    document.documentElement.dataset.theme = t.id;
  }
  function commit(t: Theme) {
    apply(t);
    try {
      localStorage.setItem(themeKey, t.id);
    } catch {
      message = "Theme changed for this visit. Browser storage is unavailable.";
    }
  }
  function load() {
    try {
      const state = readProgress(localStorage, projects);
      pathName = localStorage.getItem("ser:path") ?? state.path;
      applyStudy(guest());
      if (localStorage.getItem(progressKey) === null) store();
    } catch {
      storageOK = false;
      message = "Could not load progress from this browser.";
    }
  }
  function sync(event: StorageEvent) {
    if (event.key === themeKey || event.key === null)
      apply(themes.find((t) => t.id === event.newValue) ?? defaultTheme);
    if (
      !user &&
      (event.key === progressKey ||
        event.key === guestReview ||
        event.key === null)
    )
      load();
  }
  function store() {
    if (user) {
      const userId = user.id;
      const snapshot = $state.snapshot({ done, saved, history, goal });
      pending++;
      queue = queue
        .then(async () => {
          if (syncIssue || userId !== user?.id) return;
          const savedState = await api<{ version: number }>("study", {
            userId,
            version,
            study: snapshot,
          });
          version = savedState.version;
        })
        .catch((e) => {
          syncIssue = reason(e);
        })
        .finally(() => pending--);
      return;
    }
    try {
      localStorage.setItem(guestReview, JSON.stringify({ history, goal }));
      localStorage.setItem(
        progressKey,
        JSON.stringify({ done, saved, path: pathName }),
      );
      storageOK = true;
    } catch {
      storageOK = false;
      message = "Changes are temporary. Could not save in this browser.";
    }
  }
  async function go(focus = true) {
    const hash = location.hash.slice(1);
    const destination = builds.find((b) => b.legacy === hash)?.id ?? hash;
    if (route === "dsa") dsaScroll = window.scrollY;
    const returnToIndex = destination === "dsa" && !!current;
    message = "";
    route =
      builds.some((b) => b.id === destination) ||
      nav.includes(destination) ||
      destination === "techniques"
        ? destination
        : "roadmap";
    await tick();
    if (focus) main.focus({ preventScroll: true });
    window.scrollTo(0, returnToIndex ? dsaScroll : 0);
  }
  function keys(e: KeyboardEvent) {
    if (
      e.isComposing ||
      e.defaultPrevented ||
      document.querySelector("dialog[open]")
    )
      return;
    const typing =
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLSelectElement ||
      e.target instanceof HTMLTextAreaElement;
    if (
      ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") ||
      (!typing && e.key === "/")
    ) {
      e.preventDefault();
      openSearch();
    }
  }
  onMount(() => {
    previousHost =
      location.origin ===
      "https://systems-engineering-roadmap.gabrielmsampson.workers.dev";
    apply(
      themes.find((t) => t.id === document.documentElement.dataset.theme) ??
        defaultTheme,
    );
    load();
    void reload()
      .catch(() => {
        message = "Accounts unavailable. Studying as a guest.";
      })
      .finally(() => (ready = true));
    go(false);
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel("ser:account");
      channel.onmessage = () => location.reload();
      return () => channel?.close();
    }
  });
  $effect(() => {
    const reference = route === "guide" || route === "techniques";
    const id = reference ? route : current?.id;
    retry;
    if (!id) return;
    const controller = new AbortController();
    lesson = "";
    checks = [];
    overview = "";
    error = false;
    copied = false;
    fetch((reference ? "/reference/" : "/builds/") + id + ".json", {
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw Error();
        return res.json();
      })
      .then((data) => {
        if (!data.html) throw Error();
        if (!controller.signal.aborted) {
          lesson = data.html;
          checks = data.checks ?? [];
          overview = data.overview ?? "";
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) error = true;
      });
    return () => controller.abort();
  });
  async function copyCode() {
    const code = main.querySelector(".lesson .output pre code")?.textContent;
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      copied = true;
      setTimeout(() => (copied = false), 1600);
    } catch {
      message = "Select the example to copy it manually.";
    }
  }
</script>

<svelte:window onhashchange={() => go()} onkeydown={keys} onstorage={sync} />
<svelte:head>
  <title
    >{current?.title ??
      (route === "roadmap"
        ? "OSER · Open Systems Engineering Roadmap"
        : route === "dsa"
          ? "Data structures and algorithms"
          : route === "guide"
            ? "Study guide"
            : route === "techniques"
              ? "Technique and source index"
              : route === "saved"
                ? "Saved projects"
                : route === "review"
                  ? "Daily review"
                  : "Library")}{route === "roadmap" ? "" : " · OSER"}</title
  >
</svelte:head>
{#snippet bookmark(p: Project)}
  <button
    class="icon bookmark"
    class:kept={saved.includes(p.id)}
    aria-label={"Bookmark " + p.name}
    aria-pressed={saved.includes(p.id)}
    title={saved.includes(p.id) ? "Remove from saved" : "Save project"}
    onclick={() => {
      saved = toggle(saved, p.id);
      store();
    }}
  >
    <Bookmark size={17} fill={saved.includes(p.id) ? "currentColor" : "none"} />
  </button>
{/snippet}
<header>
  <div class="wrap flex items-center">
    <a
      class="brand"
      aria-label="Open Systems Engineering Roadmap home"
      href="#roadmap"
    >
      <Terminal size={24} strokeWidth={2.5} />OSER
    </a>
    <nav aria-label="Main">
      {#each nav as n}
        <a
          href={"#" + n}
          aria-current={route === n ||
          (current && n === "roadmap") ||
          (route === "techniques" && n === "library")
            ? "page"
            : undefined}
        >
          {n === "dsa" ? "DSA" : n}
        </a>
      {/each}
    </nav>
    <div class="tools flex items-center">
      <a
        class="repo-link"
        href="https://github.com/sampsn/oser"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="GitHub repository for OSER (opens in a new tab)"
      >
        GitHub <ArrowUpRight size={15} aria-hidden="true" />
      </a>
      <button
        class="finder"
        aria-label="Search projects and exercises"
        title="Search projects and exercises (Ctrl or Command + K)"
        onclick={openSearch}
      >
        <Search size={17} /><span>search</span><kbd>/</kbd>
      </button>
      <button
        class="identity"
        disabled={!ready || pending > 0}
        aria-label={user ? "Account for " + user.username : "Sign in"}
        title={user ? "Account settings" : "Sign in"}
        onclick={() => account.open()}
      >
        <UserRound size={17} /><span>
          {user ? "@" + user.username : "Sign in"}
        </span>
      </button>
      <button
        class="scheme"
        title="Change color scheme"
        aria-label={"Color theme, " + theme.name}
        onclick={openThemes}
      >
        <span class="swatches">
          {#each theme.swatches as hex}<i style:background={hex}></i>{/each}
        </span>
        <span>{theme.name}</span><ChevronDown size={15} />
      </button>
    </div>
  </div>
</header>
{#if previousHost}
  <aside class="migration wrap">
    OSER has moved to <a href={"https://oser.cc/#" + route}>oser.cc</a>.
    {#if user}
      Import any guest progress from the account menu here, wait for sync, then
      sign in there with the same account.
    {:else}
      To move guest progress, sign in here and choose “Copy guest progress”.
      Once synced, sign in on the new site.
    {/if}
  </aside>
{/if}
<main class="wrap" bind:this={main} tabindex="-1">
  {#if syncIssue}<p class="sync-error" role="alert">
      Changes unsaved. {syncIssue}
      <button
        onclick={() => {
          syncIssue = "";
          store();
        }}
      >
        Retry
      </button>
      · <button onclick={() => location.reload()}>Reload saved progress</button>
    </p>{/if}
  {#if message}<p role="alert">{message}</p>{/if}
  {#if current && active}
    {@const guided =
      path.name !== "Browse" && path.projects.some((p) => p.id === active?.id)}
    {@const following = guided
      ? nextInPath(sequence, current, done)
      : nextInPath(active.builds, current)}
    {@const remainder = active.builds.slice(active.builds.indexOf(current) + 1)}
    {@const boundaryIndex = remainder.findIndex((b) => !b.optional)}
    {@const extras =
      boundaryIndex < 0 ? remainder : remainder.slice(0, boundaryIndex)}
    {@const needed = missing(active)}
    {#snippet tools()}
      <div class="flex items-center gap-2">
        <button
          class="share-link"
          onclick={() => shareBuild(current!.id)}
          aria-live="polite"
        >
          <Link2 size={15} />{shared === current.id ? "Copied" : "Copy link"}
        </button>
        {@render bookmark(active)}
      </div>
    {/snippet}
    {#snippet prerequisites()}
      {#if current === active.builds[0] && needed.length}
        <p class="prereqs">
          Builds on {#each needed as p}<a href={"#" + start(p).id}>
              {p.code} · {p.name}
            </a>{/each}
        </p>
      {/if}
    {/snippet}
    {#snippet finish()}
      <div class="finish">
        <button
          class="action"
          aria-pressed={done.includes(current.id)}
          onclick={() => {
            done = toggle(done, current!.id);
            store();
          }}
        >
          <Check size={17} />{done.includes(current.id)
            ? "Completed"
            : "Mark complete"}
        </button>
        {#each extras as extra}
          <a href={"#" + extra.id}>Try {extra.code} (optional)</a>
        {/each}
        <a href={"#" + (following?.id ?? "roadmap")}>
          {following ? "Next · " + following.code : "Roadmap"}<ArrowRight
            size={16}
          />
        </a>
      </div>
    {/snippet}
    {#key current.id + ":" + (user?.id ?? "guest")}
      <Reader
        project={active}
        build={current}
        {checks}
        {rate}
        {history}
        {user}
        signIn={() => account.open()}
        {done}
        {lesson}
        {overview}
        {error}
        retry={() => retry++}
        {tools}
        {finish}
        {prerequisites}
        {copyCode}
        {copied}
      />
    {/key}
  {:else if route === "review"}
    {#key user?.id}<Review
        {study}
        {rate}
        setGoal={(n) => {
          goal = n;
          store();
        }}
      />{/key}
  {:else if route === "roadmap"}
    <Prompt
      {projects}
      {path}
      {options}
      {choosePath}
      {missing}
      {done}
      {bookmark}
      {start}
      {openSearch}
      {openThemes}
      {commit}
    />
  {:else}
    <div class="shelf" data-page={route}>
      <ReferenceNav {route} total={savedProjects.length} {lesson} />
      <div class="shelf-body">
        {#if route === "guide" || route === "techniques"}
          <div class="subhead">
            <h1>
              {route === "guide" ? "Study guide" : "Technique and source index"}
            </h1>
          </div>
          <div class="reference prose">
            {#if error}<p role="alert">
                Could not load this page. <button onclick={() => retry++}>
                  Retry
                </button>
              </p>
            {:else if !lesson}<p role="status">Loading…</p>
            {:else}{@html lesson}{/if}
          </div>
        {:else if route === "dsa"}
          <Dsa {projects} {topics} {done} bind:filters />
        {:else if route === "library"}
          <div class="subhead">
            <h1>Library</h1>
            <p>
              {books.length} books and manuals. Linked titles have free reading. Other
              titles are citations. Choose an exercise to see the assigned sections.
            </p>
            <a class="tech-link" href="#techniques">
              Browse by technique <ArrowRight size={16} />
            </a>
            <a class="tech-link ml-4" href="#dsa">
              Browse DSA <ArrowRight size={16} />
            </a>
            <details>
              <summary>Using these editions</summary>
              <div class="prose">{@html bookNotes}</div>
            </details>
          </div>
          <div class="book-switch" role="group" aria-label="Book availability">
            <button aria-pressed={!freeOnly} onclick={() => (freeOnly = false)}>
              All references ({books.length})
            </button>
            <button aria-pressed={freeOnly} onclick={() => (freeOnly = true)}>
              Free to read ({freeBooks.length})
            </button>
          </div>
          <div class="library">
            {#each freeOnly ? freeBooks : books as book (book.name)}
              <section>
                <h2>
                  {#if book.url}<a
                      href={book.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {book.name}
                      <ArrowUpRight size={18} />
                    </a>{:else}{book.name}{/if}
                </h2>
                <p>{book.author}</p>
                <div class="access">{@html book.access}</div>
                <div class="flex flex-wrap gap-2">
                  {#each book.ids as id}<a
                      class="tag"
                      title={builds.find((b) => b.id === id)?.title}
                      href={"#" + id}
                    >
                      {label(id)}
                    </a>{/each}
                </div>
              </section>
            {/each}
          </div>
        {:else if route === "saved"}
          <div class="subhead">
            <h1>Saved projects</h1>
            <p>Bookmarks in this browser.</p>
          </div>
          {#each savedProjects as p}
            <div class="saved-row">
              <a href={"#" + start(p).id}>
                <span>[{p.code}]</span><strong>{p.name}</strong><span>
                  {count(p)}/{required(p.builds).length}
                </span>
              </a>
              {@render bookmark(p)}
            </div>
          {:else}
            <div class="empty">
              <Bookmark size={22} />
              <p>Bookmark a project on the roadmap to find it here.</p>
              <a href="#roadmap">Browse projects →</a>
            </div>
          {/each}
        {/if}
      </div>
    </div>
  {/if}
</main>
<footer class="wrap">
  <a class="plain" href="https://github.com/sampsn/oser"> GitHub </a>
  <a class="plain" href="https://github.com/sampsn/oser/discussions">
    Discussions
  </a>
  <a class="plain" href="https://github.com/sampsn/oser/blob/main/PRIVACY.md">
    Privacy
  </a>
  <a class="plain" href="https://github.com/sampsn/oser#licensing">Licenses</a>
  <span>
    {user
      ? pending
        ? "Saving…"
        : syncIssue
          ? "Progress unsaved"
          : "Progress synced"
      : storageOK
        ? "Progress saved in this browser"
        : "Progress is temporary"}
  </span><button onclick={openThemes}>theme / {theme.name}</button>
</footer>
<Account
  bind:this={account}
  {user}
  reload={refreshAccount}
  syncing={pending > 0}
  {importGuest}
/>
<Picker bind:this={picker} {projects} {theme} {commit} />
