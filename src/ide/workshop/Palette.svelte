<script>
  import { onMount, tick, untrack } from "svelte";
  import Icon from "../Icon.svelte";
  import { manualTitles } from "../../../lab/workspaces.js";
  import { search } from "./search.js";
  let { studio, close } = $props();
  const { editor, catalog, storage } = untrack(() => studio);
  let input, list;
  let query = $state(""),
    kind = $state("All"),
    index = $state(0);
  let manuals = $state.raw([]),
    status = $state("Loading manuals…");
  const click = (id) => () => document.getElementById(id).click();
  const inEditor = (fn) => () => {
    studio.showPanel("code");
    fn();
  };
  const commands = [
    ["Test this exercise", "test", "tests"],
    ["Memory visualizer", "trace", "memory"],
    ["Code snapshots", "history", "snapshots"],
    ["Open current note", "note", () => studio.showNote(studio.page.thread)],
    ["Run program", "terminal", inEditor(click("run"))],
    ["Check for errors", "check", inEditor(click("check"))],
    ["Toggle file explorer", "directory", inEditor(click("toggle"))],
    ["Browse roadmap", "map", () => studio.map()],
    ["Editor settings", "settings", click("openSettings")],
    ["Switch theme", "sun", click("theme")],
  ].map(([title, icon, run]) => ({ kind: "Command", title, icon, run, detail: "" }));
  const files = editor.bufferPaths().map((path) => ({
    kind: "File",
    title: path || "main." + editor.lang,
    detail: "Current workspace",
    icon: "lesson",
    run: inEditor(() => editor.goToFile(path)),
  }));
  const projects = Array.from(catalog.projects.values(), (p) => ({
    kind: "Project",
    title: p.label,
    detail: p.track,
    icon: "directory",
    run: () => studio.read(p.route),
  }));
  const lessons = catalog.ordered.map((path) => {
    const p = catalog.pages[path];
    return {
      kind: "Exercise",
      title: p.title,
      detail: path,
      slug: path.split("/")[2],
      keywords: catalog.projects.get(p.project)?.label,
      icon: "lesson",
      run: () => {
        studio.collapse(false);
        studio.choose(path);
      },
    };
  });
  const notes = Array.from(storage.notes.values(), (n) => ({
    kind: "Note",
    title: n.title,
    detail: n.context,
    keywords: n.text,
    icon: "note",
    run: () => studio.showNote(n.id),
  }));
  const references = Object.entries(catalog.pages)
    .filter(([, page]) => page.kind)
    .map(([path, page]) => ({
      kind: page.kind === "goal" ? "Career" : "Topic",
      title: page.title,
      detail: path,
      slug: path.split("/")[2],
      icon: "book",
      run: () => studio.read(path),
    }));
  const base = [...commands, ...files, ...notes, ...projects, ...lessons, ...references];
  let results = $derived(search([...base, ...manuals], query, kind));
  onMount(() => {
    input.focus();
    manualTitles()
      .then((titles) => {
        manuals = titles.map((title) => ({
          kind: "Man",
          title,
          detail: "",
          icon: "book",
          run: inEditor(() => editor.openManual(title)),
        }));
        status = "";
      })
      .catch(() => (status = "Manual index unavailable"));
  });
  function select(row) {
    if (!row) return;
    close();
    tick().then(() => (typeof row.run === "string" ? studio.openTool(row.run) : row.run()));
  }
  function reset() {
    index = 0;
    list.scrollTop = 0;
    input.focus();
  }
  function keydown(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      select(results[index]);
      return;
    }
    const delta =
      e.key === "ArrowDown" || (e.ctrlKey && e.key === "n")
        ? 1
        : e.key === "ArrowUp" || (e.ctrlKey && e.key === "p")
          ? -1
          : 0;
    if (!delta || !results.length) return;
    e.preventDefault();
    index = (index + delta + results.length) % results.length;
    tick().then(() => list.children[index]?.scrollIntoView({ block: "nearest" }));
  }
</script>

<div class="queryBox">
  <Icon name="search" /><input
    aria-label="Search commands and resources"
    role="combobox"
    aria-autocomplete="list"
    aria-expanded="true"
    aria-controls="paletteList"
    aria-activedescendant={results.length ? "result-" + index : undefined}
    placeholder="Find a command, exercise, topic, career or file…"
    bind:this={input}
    bind:value={query}
    oninput={reset}
    onkeydown={keydown}
    spellcheck="false"
  /><button onclick={close} aria-label="Close"><kbd>Esc</kbd></button>
</div>
<div class="filters">
  {#each ["All", "Command", "Exercise", "Project", "Topic", "Career", "File", "Note", "Man"] as filter}<button
      aria-pressed={kind === filter}
      onclick={() => {
        kind = filter;
        reset();
      }}
    >
      {filter}
    </button>{/each}
</div>
<div class="options" id="paletteList" bind:this={list} role="listbox" aria-label="Matches">
  {#each results as row, i}
    <button
      role="option"
      id={"result-" + i}
      tabindex="-1"
      aria-selected={i === index}
      onclick={() => select(row)}
    >
      <Icon name={row.icon} /><span>
        {row.title}{#if row.detail}<small>{row.detail}</small>{/if}
      </span><small>{row.kind}</small>
    </button>
  {:else}<p class="pad">
      {status || "No matches. Try fewer letters or a different category."}
    </p>{/each}
</div>
<div class="hint">
  {status || "↑ ↓  Move   ·   Enter  Open   ·   Esc  Close"}<span class="push">Space Space</span>
</div>
