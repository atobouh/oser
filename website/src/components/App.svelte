<script lang="ts">
  import { onMount, tick } from "svelte";
  import {
    ArrowLeft,
    ArrowRight,
    ArrowUpRight,
    Bookmark,
    Check,
    CheckCircle2,
    ChevronDown,
    Circle,
    Copy,
    Link2,
    Search,
    Terminal,
  } from "@lucide/svelte";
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
  const nav = ["roadmap", "guide", "dsa", "library", "saved"];
  let freeOnly = $state(false);
  let shared = $state("");
  const freeBooks = $derived(books.filter((b) => b.url));
  async function shareBuild(id: string) {
    const url = new URL(location.href);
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
  let stage = $state<string>();
  let pathName = $state("Foundation");
  const options = $derived(paths(projects, groups));
  const path = $derived(options.find((p) => p.name === pathName) ?? options[0]);
  const sequence = $derived(path.projects.flatMap((p) => p.builds));
  function choosePath(name: string) {
    pathName = name;
    stage = undefined;
    store();
  }
  const missing = (p: Project) =>
    p.prerequisites
      .map((id) => projects.find((q) => q.id === id)!)
      .filter((q) => nextBuild(q.builds, done));
  let overview = $state("");
  let builds = $derived(projects.flatMap((p) => p.builds));
  let route = $state("roadmap"),
    done = $state<string[]>([]),
    saved = $state<string[]>([]),
    theme = $state.raw<Theme>(defaultTheme);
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
      pathName = state.path;
      done = state.done;
      saved = state.saved;
      if (localStorage.getItem(progressKey) === null) store();
    } catch {
      storageOK = false;
      message = "Could not load progress from this browser.";
    }
  }
  function sync(event: StorageEvent) {
    if (event.key === themeKey || event.key === null)
      apply(themes.find((t) => t.id === event.newValue) ?? defaultTheme);
    if (event.key === progressKey || event.key === null) load();
  }
  function store() {
    try {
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
    if (active) {
      const id = active.id;
      stage = path.stages.find((g) => g.ids.includes(id))?.name;
    }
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
      e.target instanceof HTMLSelectElement;
    if (
      ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") ||
      (!typing && e.key === "/")
    ) {
      e.preventDefault();
      openSearch();
    }
  }
  onMount(() => {
    apply(
      themes.find((t) => t.id === document.documentElement.dataset.theme) ??
        defaultTheme,
    );
    load();
    go(false);
  });
  $effect(() => {
    const reference = route === "guide" || route === "techniques";
    const id = reference ? route : current?.id;
    retry;
    if (!id) return;
    const controller = new AbortController();
    lesson = "";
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
          overview = data.overview ?? "";
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) error = true;
      });
    return () => controller.abort();
  });
  async function copyCode() {
    const code = main.querySelector("article pre code")?.textContent;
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
        ? "Systems Engineering Roadmap"
        : route === "dsa"
          ? "Data structures and algorithms"
          : route)}{route === "roadmap" ? "" : " · SER"}</title
  >
</svelte:head>
{#snippet bookmark(p: Project)}
  <button
    class="icon bookmark"
    class:kept={saved.includes(p.id)}
    aria-label={"Save " + p.name}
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
      aria-label="Systems Engineering Roadmap home"
      href="#roadmap"
    >
      <Terminal size={24} strokeWidth={2.5} />SER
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
      <button
        class="finder"
        aria-label="Search builds"
        title="Search builds (Ctrl or Command + K)"
        onclick={openSearch}
      >
        <Search size={17} /><span>search</span><kbd>/</kbd>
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
<main class="wrap" bind:this={main} tabindex="-1">
  {#if message}<p role="alert">{message}</p>{/if}
  {#if current && active}
    {@const ordered =
      path.name !== "Browse" && path.projects.some((p) => p.id === active?.id)
        ? sequence
        : active.builds}
    {@const following = nextInPath(ordered, current)}
    {@const remainder = active.builds.slice(active.builds.indexOf(current) + 1)}
    {@const boundaryIndex = remainder.findIndex((b) => !b.optional)}
    {@const extras =
      boundaryIndex < 0 ? remainder : remainder.slice(0, boundaryIndex)}
    {@const needed = missing(active)}
    <div class="crumb">
      <a href="#roadmap"><ArrowLeft size={16} />roadmap</a> / {active.code} · {active.name}
    </div>
    <div class="reader">
      <aside>
        <h2>{active.name}</h2>
        <p>
          {count(active)} / {required(active.builds).length} required builds complete
        </p>
        {#each active.builds as item}
          <a
            aria-current={item === current ? "step" : undefined}
            href={"#" + item.id}
          >
            {#if done.includes(item.id)}<CheckCircle2
                size={16}
                aria-label="Complete"
              />{:else}<Circle size={16} />{/if}
            <span>{label(item.id)} · {item.title}</span>
          </a>
        {/each}
      </aside>
      <article>
        <select
          class="jump"
          aria-label="Jump to a build in this project"
          value={current.id}
          onchange={(e) => (location.hash = e.currentTarget.value)}
        >
          {#each active.builds as b}
            <option value={b.id}>
              {done.includes(b.id) ? "✓ " : ""}{label(b.id)} · {b.title}
            </option>
          {/each}
        </select>
        <div class="flex items-center justify-between">
          <small>
            Build {label(current.id)} / {active.name}
          </small>
          <div class="flex items-center gap-2">
            <button
              class="share-link"
              onclick={() => shareBuild(current!.id)}
              aria-live="polite"
            >
              <Link2 size={15} />{shared === current.id
                ? "Copied"
                : "Copy link"}
            </button>
            {@render bookmark(active)}
          </div>
        </div>
        <h1>{current.title}</h1>
        <p class="platform">{current.platform}</p>
        {#if current === active.builds[0] && needed.length}
          <p class="prereqs">
            Builds on {#each needed as p}<a href={"#" + start(p).id}>
                {p.code} · {p.name}
              </a>{/each}
          </p>
        {/if}
        <details>
          <summary>Project overview</summary>
          <div class="prose">{@html overview}</div>
        </details>
        {#if error}<p role="alert">
            Could not load this build. <button onclick={() => retry++}>
              Retry
            </button>
          </p>
        {:else if !lesson}<p role="status">Loading build…</p>
        {:else}
          {@const boundary = lesson.indexOf("</pre>")}
          <div class="prose">
            {#if boundary >= 0}
              {@html lesson.slice(0, boundary + 6)}
              <button class="copy" onclick={copyCode}>
                <Copy size={15} />{copied ? "Copied" : "Copy example"}
              </button>
              {@html lesson.slice(boundary + 6)}
            {:else}
              {@html lesson}
            {/if}
          </div>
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
        {/if}
      </article>
    </div>
  {:else if route === "guide" || route === "techniques"}
    <div class="subhead">
      <small>~/systems/{route}</small>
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
      <small>~/systems/library</small>
      <h1>Library</h1>
      <p>
        {books.length} books and manuals. Linked titles have free reading. Other titles
        are citations. Choose a build for its assigned sections.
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
            {#if book.url}<a href={book.url} target="_blank" rel="noreferrer">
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
      <small>~/systems/saved</small>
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
  {:else}
    <Prompt
      {projects}
      bind:stage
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
  {/if}
</main>
<footer class="wrap">
  <span>
    {storageOK ? "Progress saved in this browser" : "Progress is temporary"}
  </span><button onclick={openThemes}>theme / {theme.name}</button>
</footer>
<Picker bind:this={picker} {projects} {theme} {commit} />
