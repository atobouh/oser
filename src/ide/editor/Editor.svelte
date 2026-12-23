<script>
  import { onMount } from "svelte";
  import Languages from "./Languages.svelte";
  import Icon from "../Icon.svelte";
  import markup from "./markup.html?raw";

  let { studio, ui } = $props();
  const tools = [
    ["notes", "Notes", "note"],
    ["memory", "Memory visualizer", "trace"],
    ["snapshots", "Snapshots", "history"],
  ];

  // CORE owns the surrounding editor DOM. Keep these controls live in Svelte.
  onMount(() => {
    for (const [slot, control] of [
      ["langSlot", "languages"],
      ["testSlot", "tests"],
      ["toolSlot", "paneTools"],
    ]) {
      document.getElementById(slot).replaceWith(document.getElementById(control));
    }
  });
</script>

<!-- Static, reviewed markup bundled with the application. -->
{@html markup}
<div id="paneTools" class="paneTools">
  {#each tools as [name, title, icon]}
    <button
      {title}
      aria-label={title}
      aria-controls="sidePane"
      disabled={!studio?.route}
      aria-pressed={studio?.side === name}
      onclick={() => studio?.setSide(studio.side === name ? "" : name)}
    >
      <Icon name={icon} />
    </button>
  {/each}
</div>
<Languages language={ui.language} />
<div id="tests" class="workshop" role="tabpanel" tabindex="0" aria-labelledby="testsTab" hidden>
  {#if studio?.route && studio.testRequest}
    {#key studio.bufferKey}
      {#await import("../workshop/Tests.svelte")}
        <p>Loading tests…</p>
      {:then module}
        {@const Tests = module.default}
        <Tests {studio} />
      {:catch problem}
        <p role="alert">{problem.message}</p>
      {/await}
    {/key}
  {/if}
</div>
