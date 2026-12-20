<script lang="ts">
  import type { Snippet } from "svelte";
  import { tick } from "svelte";
  import {
    BookOpen,
    Check,
    Cpu,
    Database,
    Files,
    Gauge,
    Network,
  } from "@lucide/svelte";
  import { required, type Path } from "../lib/progress";

  let {
    options,
    path,
    done,
    choose,
    children,
  }: {
    options: Path[];
    path: Path;
    done: string[];
    choose: (name: string) => void;
    children: Snippet;
  } = $props();

  const icons: Record<string, typeof BookOpen> = {
    "OS and Kernels": Cpu,
    Networking: Network,
    "Distributed Systems": Database,
    "Systems Performance": Gauge,
  };
  const entries = $derived(
    options.map((option) => {
      const builds = option.projects.flatMap((project) => project.builds);
      const sequence = option.name === "Browse" ? builds : required(builds);
      return {
        ...option,
        completed: sequence.filter((b) => done.includes(b.id)).length,
        total: sequence.length,
      };
    }),
  );
  const core = $derived(entries[0]);
  const tracks = $derived(entries.slice(1, -1));
  const browse = $derived(entries[entries.length - 1]);
  let results: HTMLElement;

  async function select(name: string) {
    choose(name);
    await tick();
    const top = results.getBoundingClientRect().top;
    if (top < 0 || top >= window.innerHeight - 120) {
      results.focus({ preventScroll: true });
      results.scrollIntoView({ block: "start" });
    }
  }
</script>

{#snippet choice(entry: (typeof entries)[number])}
  {@const Icon = icons[entry.name] ?? BookOpen}
  {@const current = entry.name === path.name}
  <button
    class="unit"
    aria-pressed={current}
    onclick={() => select(entry.name)}
  >
    <span class="unit-top">
      <Icon size={17} aria-hidden="true" />
      <strong>{entry.name}</strong>
      {#if entry.completed === entry.total}<Check
          size={16}
          aria-label="Complete"
        />{/if}
    </span>
    <span class="stats">
      <span>{entry.projects.length} projects</span>
      <span>
        {entry.completed}/{entry.total} <span class="units">exercises</span>
      </span>
    </span>
    <span class="bar" aria-hidden="true">
      <i style:width={(100 * entry.completed) / entry.total + "%"}></i>
    </span>
  </button>
{/snippet}

<div class="paths branches">
  <section class="menu" aria-label="Learning paths">
    <div class="tools-row">
      <button
        class="browse"
        aria-pressed={path.name === browse.name}
        onclick={() => select(browse.name)}
      >
        <Files size={15} aria-hidden="true" /> Browse all {browse.projects
          .length}
      </button>
      <span title="Includes optional exercises">
        {browse.completed}/{browse.total} overall
      </span>
    </div>
    <div class="root">{@render choice(core)}</div>
    <h2>Specializations</h2>
    <div class="tracks">
      {#each tracks as entry (entry.name)}
        {@render choice(entry)}
      {/each}
    </div>
  </section>
  <section
    class="results"
    bind:this={results}
    tabindex="-1"
    aria-label={path.name + " projects"}
  >
    {@render children()}
  </section>
</div>

<style>
  .paths {
    --wire: color-mix(in srgb, var(--path) 45%, var(--line));
    display: grid;
    gap: 28px;
    grid-template-columns: minmax(0, 1fr);
  }
  .menu,
  .results {
    min-width: 0;
    scroll-margin-top: 20px;
  }
  .results {
    outline: none;
  }
  .tools-row,
  .browse,
  .unit-top,
  .stats {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .tools-row,
  .stats {
    justify-content: space-between;
    font-size: 12px;
    color: var(--muted);
    flex-wrap: wrap;
  }
  .tools-row {
    margin-bottom: 14px;
  }
  .browse {
    color: var(--path);
    min-height: 36px;
    font-size: 13px;
  }
  .browse:hover,
  .browse[aria-pressed="true"] {
    color: var(--accent);
    text-decoration: underline;
    text-underline-offset: 4px;
  }
  .menu h2 {
    color: var(--muted);
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.11em;
    margin: 22px 0 12px;
  }
  .unit {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 8px;
    width: 100%;
    text-align: left;
    padding: 15px;
    background: var(--surface);
    border: 1px solid var(--line);
    color: var(--ink);
    position: relative;
  }
  .unit:hover {
    border-color: var(--path);
  }
  .unit[aria-pressed="true"] {
    background: var(--active);
    border-color: var(--accent);
  }
  .unit-top,
  .stats {
    width: 100%;
  }
  .unit-top {
    line-height: 1.4;
    font-size: 14px;
  }
  .unit-top strong {
    flex: 1;
  }
  .unit-top :global(svg) {
    color: var(--path);
  }
  .unit[aria-pressed="true"] .unit-top,
  .unit[aria-pressed="true"] .unit-top :global(svg) {
    color: var(--accent);
  }
  .stats {
    margin-top: auto;
  }
  .bar {
    display: block;
    background: var(--line);
    height: 3px;
    width: 100%;
  }
  .bar i {
    height: 100%;
    display: block;
    background: var(--success);
  }
  .tracks {
    display: grid;
    gap: 12px;
  }
  /* The trunk splits at the center of the first and last node. */
  .branches .root {
    width: min(310px, 100%);
    margin: auto;
  }
  .branches .tracks {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0;
  }
  .branches .unit {
    padding: 13px;
    gap: 10px;
  }
  .branches .menu h2 {
    position: relative;
    text-align: center;
    margin: 0;
    padding: 17px 0;
  }
  .branches .menu h2::before,
  .branches .menu h2::after {
    content: "";
    position: absolute;
    left: 50%;
    height: 12px;
    border-left: 1px solid var(--wire);
  }
  .branches .menu h2::before {
    top: 0;
  }
  .branches .menu h2::after {
    bottom: 0;
  }
  .branches .tracks .unit {
    width: calc(100% - 12px);
    justify-self: center;
    margin-top: 17px;
  }
  .branches .tracks .unit::before,
  .branches .tracks .unit::after {
    position: absolute;
    content: "";
    top: -18px;
    left: 50%;
    height: 17px;
    border-left: 1px solid var(--wire);
  }
  .branches .tracks .unit::after {
    height: 1px;
    border: 0;
    background: var(--wire);
    width: calc(100% + 14px);
  }
  .branches .tracks .unit:last-child::after {
    display: none;
  }
  .branches .tracks .unit-top {
    font-size: clamp(13px, 1.43vw, 15px);
  }
  @container (max-width: 830px) {
    .branches .units {
      display: none;
    }
  }
  @container (max-width: 740px) {
    .branches .root {
      width: 100%;
    }
    .branches .menu h2 {
      text-align: left;
      padding: 14px 0 14px 28px;
    }
    .branches .menu h2::before {
      left: 10px;
      height: 100%;
    }
    .branches .menu h2::after {
      display: none;
    }
    .branches .tracks {
      grid-template-columns: minmax(0, 1fr);
      gap: 6px;
      position: relative;
      margin-left: 10px;
      border-left: 1px solid var(--wire);
      padding-left: 14px;
    }
    .branches .tracks .unit {
      width: 100%;
      margin-top: 0;
      padding: 10px;
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 4px;
      font-size: 12px;
    }
    .branches .tracks .unit::before {
      left: -15px;
      top: 50%;
      width: 14px;
      border-left: 0;
      border-top: 1px solid var(--wire);
    }
    .branches .tracks .unit::after {
      display: none;
    }
    .branches .tracks .stats {
      margin: 0;
    }
    .branches .tracks .stats span:first-child,
    .branches .tracks .bar {
      display: none;
    }
  }
  @media (max-width: 620px) {
    .paths {
      gap: 20px;
    }
  }
  .menu {
    container-type: inline-size;
  }
  @media (min-width: 791px) {
    @container (max-width: 355px) {
      .tools-row {
        margin-bottom: 8px;
        gap: 0 8px;
      }
      .branches .tracks .unit {
        display: flex;
        gap: 6px;
        align-items: start;
      }
      .branches .tracks .stats {
        font-size: 11px;
      }
      .branches .tracks .stats span:first-child,
      .branches .tracks .bar {
        display: block;
      }
      .branches .tracks .unit-top {
        font-size: 13px;
      }
      .unit-top strong {
        overflow-wrap: anywhere;
      }
    }
  }
  .branches .unit {
    border-radius: 5px;
  }
  @media (min-width: 791px) {
    .paths {
      grid-template-columns: var(--rail) minmax(0, 1fr);
      gap: var(--gutter);
      align-items: start;
    }
    .menu {
      position: sticky;
      top: 0;
      height: 100dvh;
      overflow: auto;
      padding: 20px 15px;
      background: var(--surface);
      border-right: var(--rule);
      scrollbar-width: thin;
    }
    .menu .unit:not([aria-pressed="true"]) {
      background: var(--bg);
    }
    .results {
      padding-right: var(--gutter);
    }
  }
  @media (min-width: 1141px) {
    .results {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(255px, 29%);
      align-items: start;
      gap: var(--gutter);
      padding-right: 0;
    }
  }
</style>
