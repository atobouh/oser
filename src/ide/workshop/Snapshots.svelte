<script>
  import { onMount, untrack } from "svelte";
  import { records } from "./store.js";
  import { compare, restore } from "./versions.js";
  let { studio } = $props();
  const { editor } = untrack(() => studio);
  const key = untrack(() => studio.bufferKey);
  const db = untrack(() => records(studio, "snapshots"));
  let versions = $state.raw([]),
    name = $state(""),
    problem = $state(""),
    message = $state(""),
    busy = $state(false);
  let from = $state(""),
    to = $state("");
  let current = $derived.by(() => {
    // CodeMirror owns the document. Re-read it on edits while this pane is open.
    void studio.draftRevision;
    return editor.source;
  });
  let left = $derived(versions.find((v) => v.id === from)),
    right = $derived(versions.find((v) => v.id === to));
  let source = $derived(right?.source ?? current);
  let lines = $derived(left && left.source !== source ? compare(left.source, source) : []);
  let added = $derived(lines.filter((l) => l.sign === "+").length),
    removed = $derived(lines.filter((l) => l.sign === "−").length);
  async function attempt(fn) {
    busy = true;
    problem = "";
    message = "";
    try {
      await fn();
    } catch (error) {
      problem = error.message;
    } finally {
      busy = false;
    }
  }
  onMount(() => {
    attempt(async () => {
      versions = await db.list();
      from = versions[0]?.id || "";
    });
  });
  function save(e) {
    e.preventDefault();
    if (!name.trim() || busy) return;
    attempt(async () => {
      const version = await db.add({ name: name.trim(), source: current });
      versions = [version, ...versions];
      to = "";
      from = version.id;
      name = "";
      message = "Saved " + version.name;
    });
  }
  function apply() {
    attempt(async () => {
      const target = left;
      const backup = await restore(db, editor, target, () => studio.bufferKey === key);
      if (!backup) return;
      versions = [backup, ...versions];
      to = "";
      from = backup.id;
      message = "Restored " + target.name + ". Your previous draft is saved.";
    });
  }

  const date = (ts) =>
    new Date(ts).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
</script>

<div class="pad scroll">
  <p class="fileLabel">main.{editor.lang} · Saved on this device</p>
  {#if studio.example}<p>Return to your exercise to save and restore snapshots.</p>
  {:else}
    <form class="toolRow capture" onsubmit={save}>
      <input
        aria-label="Snapshot name"
        placeholder="Version name…"
        maxlength="80"
        bind:value={name}
      /><button class="primary" disabled={busy || !name.trim()}>Save snapshot</button>
    </form>
    {#if problem}<p role="alert">{problem}</p>{:else if message}<p class="good" role="status">
        {message}
      </p>{/if}
    {#if left}
      <div class="toolRow versions">
        <label>
          Snapshot<select bind:value={from} disabled={busy} onchange={() => (message = "")}>
            {#each versions as v}<option value={v.id}>{v.name} · {date(v.created)}</option>{/each}
          </select>
        </label>
        <label>
          Compare with<select bind:value={to} disabled={busy} onchange={() => (message = "")}>
            <option value="">Current draft</option>{#each versions as v}<option value={v.id}>
                {v.name} · {date(v.created)}
              </option>{/each}
          </select>
        </label>
      </div>
      <div class="toolRow">
        <strong class="good">+{added}</strong><strong class="bad">−{removed}</strong><button
          class="push outline"
          onclick={apply}
          disabled={busy || left.source === current}
        >
          Restore snapshot
        </button>
      </div>
      <div class="codeBlock diff" aria-label="Snapshot diff">
        {#each lines as row}
          <div class:added={row.sign === "+"} class:removed={row.sign === "−"}>
            <span>{row.from}</span><span>{row.to}</span><b>{row.sign}</b>{row.line}
          </div>
        {:else}
          <p class="pad">No changes</p>
        {/each}
      </div>
      <p>
        Restoring replaces only main.{editor.lang}. A snapshot of your current draft is saved first.
      </p>
    {:else if !busy}
      <p>
        Save a version before you try a different approach. Compare it with your draft or another
        snapshot, then restore it at any time.
      </p>
    {/if}
  {/if}
</div>
