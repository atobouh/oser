<script lang="ts">
  import { CheckCircle2, Circle, CircleDot } from "@lucide/svelte";
  import type { Build } from "../lib/roadmap";

  let {
    builds,
    done,
    current,
  }: { builds: Build[]; done: string[]; current?: string } = $props();
</script>

<div
  class="sequence"
  role="navigation"
  aria-label={current ? "Project exercises" : "Selected project exercises"}
>
  {#each builds as item}
    <a
      href={"#" + item.id}
      aria-current={current === item.id ? "step" : undefined}
    >
      {#if done.includes(item.id)}<CheckCircle2
          size={current ? 15 : 14}
          aria-label="Complete"
        />
      {:else if current === item.id}<CircleDot
          size={current ? 15 : 14}
        />{:else}<Circle size={current ? 15 : 14} />{/if}
      <span><b>{item.code}</b>{item.title}</span>
    </a>
  {/each}
</div>
