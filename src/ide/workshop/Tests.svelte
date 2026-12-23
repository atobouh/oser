<script>
  import { onMount, untrack } from "svelte";
  import { suite, verdict, visible } from "./cases.js";
  import { programFrom, runCases } from "./runner.js";
  import { records } from "./store.js";
  import { parseArgs } from "../editor/arguments.ts";
  let { studio } = $props();
  const { editor, route } = untrack(() => studio);
  const db = untrack(() => records(studio, "cases"));
  const builtIn = suite(route, untrack(() => studio.page.checks));
  let custom = $state.raw([]),
    cases = $derived([...builtIn, ...custom]);
  let results = $state.raw([]),
    passed = $derived(results.filter((r) => r.pass).length);
  let revision = $state(-1);
  let stale = $derived(revision !== -1 && revision !== studio.draftRevision);
  let requested = untrack(() => studio.testRequest);
  let ready = false;
  // A toolbar request reruns the tests, switching tabs preserves their state.
  $effect(() => {
    const next = studio.testRequest;
    if (next && requested !== next) {
      requested = next;
      untrack(() => {
        if (!ready || adding || running) return;
        if (cases.length) run();
        else edit();
      });
    }
  });
  let disposed = false,
    running = $state(false),
    status = $state(""),
    problem = $state(""),
    adding = $state(false),
    controller;
  let name = $state(""),
    args = $state(""),
    stdin = $state(""),
    stdout = $state(""),
    stderr = $state(""),
    code = $state(0);
  onMount(() => {
    db.list()
      .then((rows) => {
        if (disposed) return;
        ready = true;
        custom = rows;
        if (!cases.length) edit();
        if (cases.length && !editor.busy) run();
      })
      .catch(() => {
        problem = "Local storage is unavailable.";
      });
    return () => {
      disposed = true;
      controller?.abort();
    };
  });
  async function run() {
    if (running) return;
    if (editor.busy) {
      problem = "Stop the program in the editor first.";
      return;
    }
    problem = "";
    if (editor.editingLesson) studio.markWorking();
    revision = studio.draftRevision;
    results = [];
    running = true;
    controller = new AbortController();
    try {
      await runCases(
        programFrom(editor),
        cases,
        controller.signal,
        (test, actual) => {
          results = [...results, { actual, pass: verdict(test, actual) }];
        },
        (s) => (status = s),
      );
    } catch (error) {
      problem = controller.signal.aborted ? "Stopped" : error.message;
    } finally {
      running = false;
      status = "";
    }
  }
  function edit() {
    adding = true;
    problem = "";
    name = "";
    args = editor.programArgs.value;
    stdin = editor.stdin.value;
    stdout = "";
    stderr = "";
    code = 0;
  }
  async function add(e) {
    e.preventDefault();
    try {
      parseArgs(args);
      custom = [
        await db.add({ name: name.trim() || "Custom case", args, stdin, stdout, stderr, code }),
        ...custom,
      ];
      adding = false;
      problem = "";
      results = [];
      run();
    } catch (error) {
      problem = error.message;
    }
  }
  async function remove(test) {
    try {
      await db.remove(test.id);
      custom = custom.filter((t) => t.id !== test.id);
      revision = -1;
      results = [];
    } catch (error) {
      problem = error.message;
    }
  }
</script>

<div class="testBody">
  <div class="testControls toolRow">
    <span class="testedFile">main.{editor.lang}</span>
    <strong
      role="status"
      class:good={!stale && !running && results.length && passed === cases.length}
    >
      {#if adding}New case
      {:else if running}{status}…
      {:else if stale}Code changed
      {:else if results.length}{passed} of {cases.length} passed
      {:else}{cases.length} cases{/if}
    </strong>
    {#if running}
      <button class="outline push" onclick={() => controller.abort()}>Stop</button>
    {:else if !adding}
      <button class="outline push" aria-label="Add case" onclick={() => edit()}>+ Case</button>
      <button class="primary" disabled={!cases.length} onclick={run}>Run tests</button>
    {/if}
  </div>
  {#if stale && results.length}<p>Results are from an earlier draft.</p>{/if}
  {#if problem}<pre role="alert">{problem}</pre>{/if}
  {#if adding}
    <form class="caseForm" onsubmit={add}>
      <label>Case name<input bind:value={name} placeholder="Custom case" maxlength="90" /></label>
      <label>Arguments<input bind:value={args} placeholder="hello world" /></label>
      <label>Standard input<textarea rows="3" bind:value={stdin}></textarea></label>
      <label>Expected stdout<textarea rows="3" bind:value={stdout}></textarea></label>
      <label>Expected stderr<textarea rows="2" bind:value={stderr}></textarea></label>
      <label>Exit code<input required type="number" step="1" bind:value={code} /></label>
      <div class="toolRow wide">
        <p>Use Enter for a literal newline. Saved on this device.</p>
        <button type="button" class="outline push" onclick={() => (adding = false)}>
          Cancel
        </button><button class="primary">Save case</button>
      </div>
    </form>
  {:else}
    {#if cases.length}<div class="caseList">
        {#each cases as test, i}
          {@const row = results[i]}
          <details open={row && !row.pass && results.findIndex((r) => !r.pass) === i}>
            <summary>
              <span class:good={row?.pass} class:bad={row && !row.pass}>
                {row
                  ? row.pass
                    ? "✓ Pass"
                    : "× Fail"
                  : running && i === results.length
                    ? "… Run"
                    : "· " + String(i + 1).padStart(2, "0")}
              </span>{test.name}<small>{test.args}</small>
            </summary>
            <div class="caseDetail">
              {#if test.args}<p>Arguments <code>{test.args}</code></p>{/if}
              {#if test.stdin}<p>Input <code>{visible(test.stdin)}</code></p>{/if}
              {#each Object.entries(test.files || {}) as [path, contents]}{#if contents !== null}<p>
                    {path} <code>{visible(contents)}</code>
                  </p>{/if}{/each}
              <div class="compare">
                <small>Stream</small><small>Expected</small><small>Actual</small>
                {#each ["stdout", "stderr", "code", ...(test.checkFile ? ["file"] : [])] as key}
                  <span>
                    {key === "code" ? "Exit" : key === "file" ? test.checkFile : key}
                  </span><code>
                    {visible(test[key])}
                  </code><code class:bad={row && row.actual[key] !== test[key]}>
                    {row ? visible(row.actual[key]) : "—"}
                  </code>
                {/each}
              </div>
              {#if row?.actual.diagnostic}<pre>{row.actual.diagnostic}</pre>{/if}
              {#if test.id}<button
                  class="outline bad"
                  onclick={() => remove(test)}
                  disabled={running}
                >
                  Delete case
                </button>{/if}
            </div>
          </details>
        {/each}
      </div>{/if}
    <p class="testHelp">
      {#if !builtIn.length}Add a custom case for this exercise.
      {/if}Tests run on a copy of main.{editor.lang} and its files. Spaces and newlines count.
    </p>
  {/if}
</div>
