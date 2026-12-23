<script lang="ts">
  import Icon from "./Icon.svelte";
  import { label } from "./catalog";
  import type { Studio } from "./studio.svelte";
  let { studio }: { studio: Studio } = $props();
  let trigger = $state<HTMLButtonElement>()!;
  let popover = $state<HTMLDivElement>()!;
  let expanded = $state(false);
  function position() {
    const box = trigger.getBoundingClientRect();
    popover.style.top = box.bottom + 6 + "px";
    popover.style.left = Math.max(8, Math.min(innerWidth - 348, box.left - 16)) + "px";
  }
  function toggle() {
    if (popover.matches(":popover-open")) return popover.hidePopover();
    position();
    popover.showPopover();
    if (studio.storage.userId) void studio.storage.refresh();
  }
  function choose(route: string) {
    popover.hidePopover();
    studio.collapse(false);
    if (route === studio.route && studio.layout === "split") studio.open("lesson");
    else void studio.choose(route);
  }
</script>

<svelte:window onresize={() => { if (popover?.matches(":popover-open")) position(); }}/>
{#if studio.practice.recent.length}
  <button
    bind:this={trigger}
    id="recentExercises"
    aria-label="Recently opened exercises"
    aria-controls="recentList"
    aria-expanded={expanded}
    title="Recently opened exercises"
    onclick={toggle}
  ><Icon name="history" /></button>
  <div id="recentList" popover="auto" bind:this={popover}
    ontoggle={(e) => expanded = e.newState === "open"}>
    <strong>Recently opened</strong>
    {#each studio.practice.recent as route (route)}
      {@const exercise = studio.catalog.pages[route]}
      <button onclick={() => choose(route)} aria-current={route === studio.route ? "page" : undefined}>
        <small>{studio.catalog.projects.get(exercise.project!)?.label} · {label(exercise)}</small>
        <span>{exercise.title}</span>
      </button>
    {/each}
  </div>
{/if}

<style>
  #recentExercises { width:32px; height:32px; padding:0; flex:none; color:var(--soft); }
  #recentExercises[aria-expanded="true"] { color:var(--accent-text); background:var(--warm); }
  #recentList { margin:0; inset:auto; width:min(340px, 100vw - 16px); max-height:70dvh; overflow:auto; padding:5px; border-radius:8px; background:var(--bar); color:var(--text); border:1px solid var(--border); box-shadow:0 10px 30px #0003; }
  #recentList strong {display:block; padding:7px 10px 9px; font-size:13px; border-bottom:1px solid var(--line);}
  #recentList button {width:100%; height:auto; display:grid; justify-items:start; justify-content:stretch; text-align:left; gap:3px; padding:9px 10px; white-space:normal; line-height:1.4; font-size:13px;}
  #recentList button[aria-current] { color:var(--accent-text); }
  #recentList small {font-size:11px; color:var(--muted);}
</style>
