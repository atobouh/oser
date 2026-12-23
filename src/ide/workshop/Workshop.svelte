<script>
  import { onMount } from "svelte";
  let { studio } = $props();
  let modal;
  function close() {
    modal.close();
    studio.paletteOpen = false;
  }
  onMount(() => {
    modal.showModal();
    return () => modal.close();
  });
</script>

<dialog
  class="workshop labDialog palette"
  aria-label="Command palette"
  bind:this={modal}
  onclose={() => (studio.paletteOpen = false)}
>
  {#await import("./Palette.svelte")}
    <p class="pad">Loading…</p>
  {:then module}
    {@const Palette = module.default}
    <Palette {studio} {close} />
  {:catch problem}
    <p class="pad" role="alert">{problem.message}</p>
  {/await}
</dialog>
