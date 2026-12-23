<script lang="ts">
  import { onMount, tick } from "svelte";
  import RoadmapIntro from "./RoadmapIntro.svelte";
  import type { Project, Track } from "../ide/catalog";
  import type { Studio } from "../ide/studio.svelte";
  import { currentPath, remember } from "../lib/journey";
  import { careerProjects, lookup, type Outline, type Result } from "../lib/outline";

  let { tree, current, studio }: { tree: Outline; current: string; studio?: Studio } = $props();
  let query = $state("");
  let term = $derived(query.trim().toLowerCase());
  let matches = $state.raw<Result[]>([]);
  let status = $state("");
  let list: HTMLDivElement;
  let ready = $state(false);
  let readingPath = $state("");
  let selection = $derived(studio?.pathId ?? readingPath);
  let career = $derived(tree.careers.find(p => p.id === selection));
  let compact = $derived(studio?.layout === "split");
  let selected = $derived(tree.tracks.find(t => t.id === selection && contains(t.projects)) ??
    tree.tracks.find(t => contains(t.projects)));
  let foundation = $derived(tree.tracks.find(t => t.id === "foundation")!);
  let languages = $derived(tree.tracks.find(t => t.id === "language-practice")!);
  let specializations = $derived(tree.tracks.filter(t => t !== foundation && t !== languages));

  function contains(projects: Project[]) {
    return projects.some(p => p.route === current || p.lessons.includes(current));
  }
  function href(path: string) {
    if (!studio) return path;
    return tree.titles[path] ? "/" + studio.layout + path : studio.readHref(path);
  }
  function focusPath(id: string) {
    if (studio) studio.follow(id);
    else {
      readingPath = id;
      remember(id);
      window.dispatchEvent(new Event("oser:path"));
    }
    list.scrollTop = 0;
  }
  onMount(() => {
    ready = true;
    const restore = () => readingPath = currentPath();
    restore();
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  });
  $effect(() => {
    const q = term;
    if (!q) return;
    let stale = false;
    status = "Searching…";
    matches = [];
    lookup(q).then(items => {
      if (stale) return;
      matches = items.slice(0, 30);
      status = !items.length ? "No results. Try a shorter term." :
        (items.length > matches.length ? "First 30 of " : "") + items.length +
        (items.length === 1 ? " result" : " results") + " across the roadmap";
    }).catch(() => { if (!stale) status = "Search unavailable. Clear your search to browse."; });
    return () => { stale = true; };
  });
  $effect(() => {
    const q = term;
    const route = current;
    const active = career;
    void tick().then(() => {
      if (!list || !route) return;
      list.scrollTop = 0;
      if (q || (active && !active.steps.includes(route))) return;
      const row = list.querySelector<HTMLElement>('[aria-current="page"]');
      // Chromium can report a height for a row inside a collapsed section.
      if (!row || row.closest("details:not([open])") || !row.offsetHeight || !list.clientHeight) return;
      const offset = row.getBoundingClientRect().top - list.getBoundingClientRect().top;
      if (offset > list.clientHeight - 52) list.scrollTop = offset - list.clientHeight / 2;
    });
  });
</script>

{#snippet link(path: string, text: string, fragment = "")}
  <a href={href(path) + fragment} data-dest={path} aria-current={current === path && !fragment ? "page" : undefined}>{text}</a>
{/snippet}

{#snippet project(p: Project, path: string, active: boolean)}
  {@const here = active && contains([p])}
  <details class="project" open={here}>
    <summary class:here>
      <span>{p.label}{p.optional && !p.route.endsWith("-practice/") ? " (optional)" : ""}</span>
      <small>{p.lessons.length}</small>
    </summary>
    <div class="branch" data-path={path}>
      {@render link(p.route, "Project overview")}
      {#each p.lessons as route, i}
        {@const step = career ? career.steps.indexOf(route) + 1 : i + 1}
        <a href={href(route)} data-dest={route} aria-current={here && current === route ? "page" : undefined}>
          <span class:done={studio?.done.has(route)} class="number">{studio?.done.has(route) ? "✓" : !career && i === p.lessons.length - 1 ? "◆" : step}</span>
          <span>{tree.titles[route]}</span>
        </a>
      {/each}
    </div>
  </details>
{/snippet}

{#snippet track(t: Track, name: string)}
  {@const active = selected === t}
  <details data-group={t.id} open={active && !compact}>
    <summary class:here={active}>{name}
      {#if compact && (t === foundation || t === languages)}<small>{t === foundation ? t.projects.length + " projects" : "C, C++, Rust, Zig"}</small>{/if}
    </summary>
    <div class="branch">
      {#if t === languages}
        {@render link("/prerequisites/", "C basics", "#2--learn-enough-c-to-read-a-program")}
      {/if}
      {#each t.projects as p, i}
        {#if p.stage && t.projects[i-1]?.stage !== p.stage}
          <div class="stage">{p.stage}</div>
        {/if}
        {@render project(p, t.id, active)}
      {/each}
    </div>
  </details>
{/snippet}

<nav class="roadTree" aria-label="Roadmap">
  {#if ready}
    <div class="find">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></svg>
      <input type="search" aria-label="Search roadmap" placeholder="Search projects, topics, sources…" bind:value={query}
        onkeydown={(event) => { if (event.key === "Escape" && query) {event.preventDefault(); query = "";} }} />
    </div>
  {/if}
  <div class="treeList" bind:this={list}>
    {#if term}
      <p role="status">{status}</p>
      {#each matches as item}
        <a class="result" href={href(item.href)} data-dest={item.href}>
          <small>{item.kind}</small><span>{item.title}</span>
        </a>
      {/each}
    {/if}
    <div hidden={!!term}>
      {#if studio}<RoadmapIntro />{/if}
      {#if ready}
        <label class="focus">
          <span>Career path</span>
          <select value={career?.id ?? ""} onchange={e => focusPath(e.currentTarget.value)}>
            <option value="">Full roadmap</option>
            {#each tree.careers as path}<option value={path.id}>{path.name}</option>{/each}
          </select>
        </label>
      {:else}
        {@render link("/goals/", "Career paths")}
      {/if}
      {#if career}
        {@const start = career.steps.find(r => !studio?.done.has(r)) ?? career.steps[0]}
        <div class="caption">{career.steps.length} steps · {studio ? career.steps.filter(r => studio.done.has(r)).length + " complete" : "Career path"}</div>
        {@render link("/goals/" + career.id + "/", "Why these projects?")}
        {#if !career.steps.includes(current)}
        <a class="startPath" data-dest={start} data-path={career.id} href={href(start)}>
          {start === career.steps[0] ? "Start path" : "Continue path"} <span>→</span>
        </a>
        {/if}
        {#each careerProjects(tree, career.steps) as p}
          {@render project(p, career.id, true)}
        {/each}
      {:else}
        {@render link("/guide/", "How to use OSER")}
        {@render link("/prerequisites/", "Prerequisites")}
        {@render link("/toolchain/", "Development toolchain")}
        <div class="caption">Projects</div>
        {@render track(foundation, "Foundation")}
        <details data-group="specializations" open={!compact && selected && specializations.includes(selected)}>
          <summary class:here={selected && specializations.includes(selected)}>Specializations{#if compact}<small>{specializations.length} areas</small>{/if}</summary>
          <div class="branch">
            {#each specializations as t}{@render track(t, t.name)}{/each}
          </div>
        </details>
        {@render track(languages, "Languages")}
      {/if}
      <div class="caption">Reference</div>
      {@render link("/topics/", "Concepts")}
      {@render link("/dsa/", "Data structures and algorithms")}
      {@render link("/techniques/", "Techniques")}
      {@render link("/books/", "Books")}
    </div>
  </div>
</nav>

<style>
  .roadTree {
    color: var(--text);
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;
    min-width: 0;
    width: 100%;
    font: 14px/1.45 "Segoe UI",system-ui,sans-serif;
    container: map / inline-size;
  }
  .treeList { padding: 0 13px 28px; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; }
  .treeList [hidden] { display:none }
  .find { position: relative; flex: none; padding: 12px 16px; }
  .find svg { width:16px; height:16px; position:absolute; left:27px; top:22px; stroke:var(--muted); stroke-width:1.8; fill:none; }
  .roadTree input, .roadTree select {
    min-width:0; width:100%; height:36px; padding:0 10px 0 34px; font:inherit; font-size:13px;
    color:var(--text); background:var(--base); border:1px solid var(--border); border-radius:6px;
  }
  .focus { display:flex; gap:12px; align-items:center; padding:0 3px 12px; border-bottom:1px solid var(--line); color:var(--soft); font-size:13px; margin-bottom:8px; }
  .focus span { flex:none; }
  .focus select { flex:1; padding:0 6px; cursor:pointer; height:32px; background:var(--panel); }
  .caption, .result small { font:600 11px/1.4 var(--mono); text-transform:uppercase; letter-spacing:.09em; color:var(--muted); }
  .caption { margin:18px 9px 5px; }
  .stage { font-size:12px; color:var(--muted); font-weight:550; margin:14px 9px 4px; }
  .roadTree .treeList a, .roadTree summary {
    display:flex; align-items:baseline; gap:8px; padding:7px 9px; color:var(--subtle);
    text-decoration:none; border-radius:5px; cursor:pointer; overflow-wrap:anywhere; list-style:none;
  }
  .roadTree summary { font-weight:550; align-items:center; color:var(--text); }
  .roadTree summary::-webkit-details-marker { display:none; }
  .roadTree summary::before {
    content:""; flex:none; width:6px; height:6px; border:solid currentColor; border-width:0 1.5px 1.5px 0;
    transform:rotate(-45deg); margin:0 4px 0 1px; color:var(--muted);
  }
  .roadTree details[open] > summary::before { transform:rotate(45deg); margin-top:-3px; }
  .roadTree summary small { color:var(--muted); font:12px var(--mono); margin-left:auto; }
  .roadTree .branch { margin:0 0 4px 13px; border-left:1px solid var(--line); padding-left:7px; }
  .project .branch { font-size:13px; }
  .roadTree .number { flex:none; min-width:1.5em; color:var(--muted); text-align:center; font:12px var(--mono); }
  .roadTree .done { color:var(--green); }
  .roadTree .treeList :is(a,summary):hover { background:var(--hover); color:var(--strong); }
  .roadTree .treeList :is(.here,.startPath), .roadTree a[aria-current] .number { color:var(--accent-text); }
  .roadTree .treeList a[aria-current] { color:var(--accent-text); background:var(--warm); box-shadow:inset 2px 0 var(--gold); font-weight:550; }
  .roadTree p { padding:0 9px; font-size:13px; color:var(--soft); }
  .roadTree .treeList .result { display:grid; gap:2px; padding:9px; }
  .roadTree .result small { font-size:10px; }
  @container map (width < 365px) {
    .treeList { font-size:13px; padding-inline:9px; }
    .focus { gap:6px; font-size:12px; }
    .roadTree .branch { margin-left:9px; padding-left:4px; }
    .find { padding-inline:12px; }
    .find svg { left:23px; }
  }
</style>
