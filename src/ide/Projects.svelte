<script lang="ts">
  import Icon from "./Icon.svelte";
  import RoadmapTree from "../components/RoadmapTree.svelte";
  import { outline } from "../lib/outline";
  import type { Studio } from "./studio.svelte";
  let { studio, dialog = false }: { studio: Studio; dialog?: boolean } = $props();
  const tree = $derived(outline(studio.catalog));
</script>

{#if dialog}
  <div class="refBar">
    <strong>Browse roadmap</strong>
    <button aria-label="Close roadmap" onclick={() => studio.closeDialogs()}><Icon name="close" /></button>
  </div>
{/if}
<RoadmapTree {studio} {tree} current={studio.route} />
