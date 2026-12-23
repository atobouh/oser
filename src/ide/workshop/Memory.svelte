<script>
  import { onMount, untrack, tick } from "svelte";
  import { starters } from "../../../lab/workspaces.js";
  import { runCases, programFrom } from "./runner.js";
  import { demo, instrument, decode, hex } from "./trace.js";
  import Icon from "../Icon.svelte";
  let { studio } = $props();
  const { editor } = untrack(() => studio);
  let sample = $state(
    editor.lang !== "c" || !editor.source.trim() || editor.source.trim() === starters.c.trim(),
  );
  let frames = $state.raw([]),
    step = $state(0),
    problem = $state(""),
    log = $state(""),
    status = $state(""),
    controller,
    view = $state.raw(),
    disposed = false;
  let revision = $state(-1);
  let stale = $derived(!sample && revision !== -1 && revision !== studio.draftRevision);
  let visible = $state(true);
  let body;
  function showSource() {
    view?.show();
    view?.highlight(stale ? null : frame?.line);
  }
  function syncVisibility() {
    visible = view?.visible() ?? true;
  }
  let frame = $derived(frames[step]),
    previous = $derived(frames[step - 1]);
  let running = $state(false);
  onMount(() => {
    editor.editor.on("swapDoc", syncVisibility);
    tick().then(() => {
      if (!disposed) trace();
    });
    return () => {
      disposed = true;
      controller?.abort();
      editor.editor.off("swapDoc", syncVisibility);
      view?.destroy();
    };
  });
  $effect(() => {
    view?.highlight(stale ? null : frame?.line);
    // Keep the latest changed value visible without scrolling the editor
    // or the roadmap when the tools are stacked on small screens.
    if (!frame || stale || !body) return;
    const changes = body.querySelectorAll(".object.changed");
    const item = changes[changes.length - 1];
    if (!item) return;
    const bounds = body.getBoundingClientRect();
    const row = item.getBoundingClientRect();
    if (row.bottom > bounds.bottom) body.scrollTop += row.bottom - bounds.bottom + 4;
    else if (row.top < bounds.top) body.scrollTop -= bounds.top - row.top + 4;
  });
  async function trace() {
    if (running) return;
    frames = [];
    problem = "";
    step = 0;
    log = "";
    status = "Preparing trace";
    running = true;
    controller = new AbortController();
    try {
      revision = studio.draftRevision;
      view?.destroy();
      view = editor.traceView(sample ? demo : null);
      view.show();
      syncVisibility();
      const program = sample ? { language: "c", standard: "c17", files: [] } : programFrom(editor);
      program.source = instrument(sample ? demo : program.source);
      const input = sample ? {} : { args: editor.programArgs.value, stdin: editor.stdin.value };
      await runCases(
        program,
        [input],
        controller.signal,
        (_, actual) => {
          const { frames: steps, errors } = decode(actual.stderr);
          frames = steps;
          step = sample ? Math.max(0, Math.min(3, frames.length - 1)) : 0;
          log = [actual.stdout, errors, actual.code ? "Exit " + actual.code : ""]
            .filter(Boolean)
            .join("\n");
          if (!frames.length) problem = "No trace was captured. Check the program output.";
        },
        (s) => (status = s),
      );
    } catch (e) {
      problem = controller.signal.aborted ? "Trace stopped" : e.message;
    } finally {
      running = false;
    }
  }
  function changed(row, group) {
    return (
      previous?.[group].find((r) => r.name === row.name && r.address === row.address)?.value !==
      row.value
    );
  }
</script>

<div class="traceBar">
  <div class="toolRow traceSource">
    <select
      aria-label="Trace program"
      disabled={running}
      value={sample ? "demo" : "source"}
      onchange={(e) => {
        sample = e.currentTarget.value === "demo";
        trace();
      }}
    >
      <option value="source" disabled={editor.lang !== "c"}>My main.c</option>
      <option value="demo">Pointer demo</option>
    </select>
    {#if running}
      <button class="outline" onclick={() => controller.abort()}>Stop</button>
    {:else}
      <button class="outline" onclick={trace}>Trace again</button>
    {/if}
  </div>
  {#if stale}
    <p role="status">Code changed. Trace again to update memory.</p>
  {:else if running}
    <p role="status">{status}…</p>
  {:else if frame}
    <div class="traceControls toolRow">
      <button
        class="outline"
        aria-label="Previous step"
        title="Previous step"
        disabled={!step}
        onclick={() => {
          step--;
          view.show();
        }}
      >
        <Icon name="left" />
      </button>
      <input
        type="range"
        aria-label="Trace step"
        min="0"
        max={frames.length - 1}
        bind:value={step}
        oninput={() => view.show()}
      />
      <button
        class="primary"
        disabled={step === frames.length - 1}
        onclick={() => {
          step++;
          view.show();
        }}
      >
        Next <Icon name="right" />
      </button>
    </div>
    <div class="toolRow tracePosition">
      <span>Step {step + 1} of {frames.length}</span>
      <button class="push" title="Show in editor" onclick={showSource}>
        {visible ? "" : "Show "}{sample ? "demo.c" : "main.c"} · Line {frame.line}
      </button>
    </div>
  {/if}
</div>
<div class="pad scroll traceBody" bind:this={body}>
  {#if problem}<pre role="alert">{problem}</pre>{/if}
  {#if !stale && frame}
    <div class="objects">
      {#each ["locals", "heap"] as group}
        <div class="memoryGroup">
          <h3>{group === "locals" ? "Stack · main" : "Heap"}</h3>
          {#each frame?.[group] || [] as row}
            <div
              class="object"
              class:changed={changed(row, group)}
              title={row.type + " · " + row.size + " B · " + hex(row.address)}
            >
              <div>
                <strong>{row.name === "@" ? hex(row.address) : row.name}</strong><small>
                  {row.name !== "@" ? row.type + " · " : ""}{row.size} B
                </small>
              </div>
              <code class:bad={row.type === "freed"}>
                {row.value}{row.size > 24 && row.type !== "freed" ? " …" : ""}
              </code>
              {#if row.target}<span class:bad={row.target === "freed"}> → {row.target}</span>{/if}
              {#if row.name !== "@"}<small>{hex(row.address)}</small>{/if}
            </div>
          {:else}<p>{group === "locals" ? "No initialized locals" : "No tracked blocks"}</p>{/each}
        </div>
      {/each}
    </div>
    {#if log}
      <details>
        <summary>Program output</summary>
        <pre>{log}</pre>
      </details>
    {/if}
  {/if}
  <details>
    <summary>About this trace</summary>
    <p>
      {sample ? "The read-only demo leaves your draft untouched. " : ""}Gold marks changes in a
      recorded C run. Steps follow declarations and expressions in braced blocks of main, and pause
      before return.
    </p>
    <p>
      Up to 120 steps, 16 initialized locals, 16 direct allocations and 24 bytes per object. Adding
      probes can change memory layout.
    </p>
  </details>
</div>
