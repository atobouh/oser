<script>
  import Icon from "../Icon.svelte";
  import Notes from "../Notes.svelte";
  let { studio } = $props();
  const panels = {
    memory: { name: "Memory", icon: "trace", load: () => import("./Memory.svelte") },
    snapshots: { name: "Snapshots", icon: "history", load: () => import("./Snapshots.svelte") },
  };
  let active = $derived(panels[studio.side]);
</script>

{#if studio.side === "notes"}
  {#key studio.page.thread}<Notes {studio} />{/key}
{:else if active}
  <div class="noteBar sideHeader">
    <h2><Icon name={active.icon} /><span>{active.name}</span></h2>
    <button
      aria-label={"Close " + studio.side}
      title={"Close " + studio.side}
      onclick={() => studio.setSide("")}
    >
      <Icon name="close" />
    </button>
  </div>
  <div class="workshop sideBody">
    {#key studio.bufferKey}
      {#await active.load()}
        <p class="pad">Loading…</p>
      {:then module}
        {@const Panel = module.default}
        <Panel {studio} />
      {:catch problem}
        <p role="alert">{problem.message}</p>
      {/await}
    {/key}
  </div>
{/if}
