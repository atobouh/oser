<script lang="ts">
  import type { Neighbors } from "../lib/curriculum";
  let { project, before, after }: Neighbors = $props();
</script>

<nav class="neighbors" aria-label="Exercise navigation">
  {#if before}
    <a href={before.route}>Previous · {before.code}</a>
  {/if}
  <span><a href={project.route}>{project.title}</a></span>
  {#if after}
    <a href={after.route}>Next · {after.code}</a>
  {:else}
    <a href="/">All projects</a>
  {/if}
</nav>
