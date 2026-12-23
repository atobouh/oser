<script lang="ts">
  import { tick, untrack } from "svelte";
  import { noteEditor } from "./editor/note-editor.js";
  import Icon from "./Icon.svelte";
  import type { Studio } from "./studio.svelte";
  import { snippet } from "./workshop/links.js";
  import { label } from "./catalog";

  type Note = { id: string; title: string; context: string; text: string; updated: number };
  // The parent keys this component by the stable exercise ID.
  let { studio }: { studio: Studio } = $props();
  const workspaces = untrack(() => studio.storage);
  const current = untrack(() => ({
    id: studio.page.thread,
    title: studio.page.title,
    context: studio.project.label + " · " + label(studio.page),
  }));
  let selected = $state(current);
  let own = $derived(selected.id === current.id);
  let mode = $state("NORMAL");
  let notes = $state.raw<Note[]>([]);
  let list = $state(false);
  let query = $state("");
  let search: HTMLInputElement;
  let sheet: HTMLDivElement;
  let writer: ReturnType<typeof noteEditor>;
  let preview = $state(false);
  let text = $state<string>(workspaces.notes.get(current.id)?.text ?? "");
  let linking = $state(false);
  let target = $derived(
    studio.catalog.ordered.find((path) => studio.catalog.pages[path].thread === selected.id),
  );
  const renderer = () => import("./workshop/Markdown.svelte");
  function embed() {
    const ide = studio.editor;
    writer.insert(snippet(ide.editor.getSelection() || ide.source, ide.lang));
  }
  function insertLink(path: string) {
    if (!path) return;
    linking = false;
    writer.insert("[[" + path.slice(1, -1) + "]]");
  }
  $effect(() => {
    const id = studio.noteTarget;
    if (!id) return;
    studio.noteTarget = "";
    const note = workspaces.notes.get(id);
    if (id === current.id) show(current);
    else if (note) show(note, true);
  });
  $effect(() => {
    const id = selected.id;
    const cm = noteEditor(
      sheet,
      workspaces.notes.get(id)?.text ?? "",
      !own,
      update,
      (next: string) => (mode = next),
    );

    writer = cm;
    $effect(() => cm.setVim(studio.vim));
    $effect(() => {
      if (!list && !preview) cm.focus();
    });
    return cm.destroy;
  });
  let matches = $derived(
    notes.filter((n) =>
      [n.title, n.text, n.context].some((field) =>
        field.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    ),
  );
  function show(info = current, render = info.id !== current.id) {
    list = false;
    linking = false;
    preview = render;
    text = workspaces.notes.get(info.id)?.text ?? "";
    selected = info;
  }
  function update(value: string) {
    if (!own) return;
    text = value;
    studio.markWorking();
    workspaces.saveNote(
      current.id,
      text.trim() ? { ...current, text, updated: Date.now() } : undefined,
    );
  }
  function snapshot() {
    notes = [...workspaces.notes.values()].sort((a, b) => b.updated - a.updated);
  }
  async function index() {
    list = true;
    snapshot();
    await tick();
    if (innerWidth > 820 && list) search.focus();
    await workspaces.refreshNotes();
    if (list) snapshot();
  }
</script>

<div class="noteBar">
  <button
    id="currentNote"
    aria-pressed={!list && own}
    onclick={() => {
      show();
      tick().then(() => sheet.querySelector("textarea")?.focus());
    }}
  >
    Current note
  </button>
  <button id="allNotes" aria-pressed={list} onclick={index}><Icon name="book" /> All notes</button>
  <button
    id="closeNotes"
    aria-label="Close notes"
    title="Close notes"
    onclick={() => studio.setSide("")}
  >
    <Icon name="close" />
  </button>
</div>
<div id="noteSheet" hidden={list}>
  <div id="noteLabel" class="eyebrow">{selected.context}</div>
  <h2 id="noteTitle">{selected.title}</h2>
  <div class="noteActions">
    <button aria-pressed={!preview} onclick={() => (preview = false)}>
      {own ? "Edit" : "Source"}
    </button>
    <button
      aria-pressed={preview}
      onclick={() => {
        preview = true;
        linking = false;
      }}
    >
      Preview
    </button>
    {#if !preview && own}
      <button
        aria-label="Link exercise"
        title="Insert an exercise link"
        class="push"
        aria-pressed={linking}
        onclick={() => (linking = !linking)}
      >
        <Icon name="link" />
      </button>
      <button
        aria-label="Embed code"
        title="Embed selected code or the entire main file"
        onclick={embed}
      >
        <Icon name="snippet" />
      </button>
    {:else if !own && target}
      <button
        class="push"
        aria-label="Go to exercise"
        title="Go to exercise"
        onclick={() => {
          if (target) studio.choose(target);
        }}
      >
        <Icon name="arrow" />
      </button>
    {/if}
  </div>
  {#if linking}
    <select
      class="insertLink"
      aria-label="Choose an exercise to link"
      onchange={(e) => insertLink(e.currentTarget.value)}
    >
      <option value="">Choose exercise…</option>
      {#each studio.catalog.ordered as path}<option value={path}>
          {path.slice(1, -1)} · {studio.catalog.pages[path].title}
        </option>{/each}
    </select>
  {/if}
  <div id="noteText" hidden={preview} bind:this={sheet}></div>
  {#if preview}
    {#await renderer() then module}
      {@const Markdown = module.default}
      <Markdown {studio} {text} {show} />
    {/await}
  {/if}
  <div class="noteFooter">
    <span id="noteStatus" role="status">{studio.status.message}</span><span id="noteKind">
      {preview ? "Markdown " : studio.vim ? mode : ""}
      {own ? "" : "Read only"}
    </span>
  </div>
</div>
<div id="noteIndex" hidden={!list}>
  <div class="filterbox">
    <Icon name="search" /><input
      id="noteSearch"
      type="search"
      placeholder="Search notes and exercises…"
      aria-label="Search notes"
      bind:this={search}
      bind:value={query}
    />
  </div>
  <div id="noteMatches" class="explorer">
    {#each matches as note (note.id)}
      <button aria-current={note.id === current.id ? "true" : undefined} onclick={() => show(note)}>
        <small>{note.context}</small><strong>{note.title}</strong><span>
          {note.text.trim().slice(0, 180)}
        </span>
      </button>
    {:else}
      <p>
        {query.trim()
          ? "No matching notes."
          : "Your notes from every exercise will appear here. Start with Current note."}
      </p>
    {/each}
  </div>
</div>
