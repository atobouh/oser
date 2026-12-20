<script lang="ts">
  import { navigation, groups } from "../lib/curriculum";
  let { current }: { current?: string } = $props();
</script>

<nav class="directory" aria-label="Directory">
  <div>
    {#each navigation as item}
      {#if item.route === current}
        <b aria-current="page">{item.label}</b>
      {:else}
        <a href={item.route}>{item.label}</a>
      {/if}
    {/each}
  </div>
  <div>
    <strong>Projects</strong>
    {#each groups as group}
      <a href={"/#" + group.id}>{group.name}</a>
    {/each}
  </div>
</nav>
