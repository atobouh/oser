<script lang="ts">
  import { Check, Search } from "@lucide/svelte";
  import { locateTopics, filterTopics, type Filters } from "../lib/dsa";
  import type { Project, Topic } from "../lib/roadmap";

  let {
    projects,
    topics,
    done,
    filters = $bindable(),
  }: {
    projects: Project[];
    topics: Topic[];
    done: string[];
    filters: Filters;
  } = $props();

  const index = $derived(locateTopics(topics, projects));
  const projectIds = $derived(
    new Set(index.flatMap((t) => t.locations.map((p) => p.id))),
  );
  const results = $derived(filterTopics(index, filters));
  const categories = ["Data structure", "Algorithm", "Analysis"];
</script>

<div class="subhead">
  <h1>Data structures and algorithms</h1>
  <p>
    Find the projects that use each topic. Open an exercise to see what to make
    and what to read.
  </p>
</div>
<div class="filters" role="search" aria-label="DSA topics">
  <label>
    <Search size={17} aria-hidden="true" />
    <input
      type="search"
      aria-label="Search topics and exercises"
      placeholder="Search topics and exercises"
      bind:value={filters.query}
    />
  </label>
  <select aria-label="Filter by category" bind:value={filters.category}>
    <option value="">All categories</option>
    {#each categories as category}
      <option value={category}>{category}</option>
    {/each}
  </select>
  <select aria-label="Filter by project" bind:value={filters.project}>
    <option value="">All projects</option>
    {#each projects as p}
      {#if projectIds.has(p.id)}
        <option value={p.id}>{p.code} · {p.name}</option>
      {/if}
    {/each}
  </select>
</div>
<div class="summary">
  <span role="status">{results.length} of {topics.length} topics</span>
  {#if filters.query || filters.project || filters.category}
    <button
      onclick={() => (filters = { query: "", category: "", project: "" })}
    >
      Clear filters
    </button>
  {/if}
</div>
<div class="library">
  {#each results as topic (topic.name)}
    <section>
      <div>
        <small>{topic.category}</small>
        <h2>{topic.name}</h2>
        <p>{topic.focus}</p>
      </div>
      <div>
        {#each topic.locations as p}
          <div class="location">
            <h3>Project {p.code} · {p.name}</h3>
            {#each p.builds as build}
              <a href={"#" + build.id}>
                <span class="id">{build.code}</span>
                <span>{build.title}</span>
                {#if done.includes(build.id)}
                  <span class="complete">
                    <Check size={16} aria-hidden="true" /><span class="sr-only">
                      Completed
                    </span>
                  </span>
                {/if}
              </a>
            {/each}
          </div>
        {/each}
      </div>
    </section>
  {:else}
    <div class="empty">
      <p>No topics match. Try a shorter search or clear the filters.</p>
    </div>
  {/each}
</div>

<style>
  .filters,
  section {
    display: grid;
    gap: 12px;
    grid-template-columns: minmax(0, 1.35fr) 19ch minmax(0, 1fr);
  }
  label,
  select {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    min-height: 44px;
    padding: 0 12px;
    background: var(--surface);
    border: 1px solid var(--line);
    font-size: 14px;
    color: var(--ink);
  }
  select {
    width: 100%;
    text-overflow: ellipsis;
    cursor: pointer;
  }
  input {
    width: 100%;
    min-width: 0;
    outline: none;
  }
  input::placeholder,
  label {
    color: var(--muted);
  }
  input {
    color: var(--ink);
  }
  label:focus-within,
  select:focus-visible {
    outline: 2px solid var(--path);
    outline-offset: 2px;
  }
  .summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 54px;
    color: var(--muted);
    font-size: 13px;
  }
  button {
    color: var(--accent);
    padding-block: 10px;
  }
  button:hover {
    text-decoration: underline;
  }
  section {
    grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
    gap: 6%;
  }
  h2 {
    margin-top: 4px;
  }
  .library section p {
    margin-bottom: 0;
  }
  h3 {
    font-size: 13px;
    color: var(--muted);
    margin-bottom: 4px;
  }
  .location + .location {
    margin-top: 12px;
  }
  a {
    display: flex;
    align-items: baseline;
    gap: 10px;
    font-size: 14px;
    padding: 6px 0;
  }
  a:hover {
    color: var(--accent);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .id {
    flex-shrink: 0;
    color: var(--accent);
    white-space: nowrap;
    min-width: 4ch;
  }
  .complete {
    color: var(--success);
    align-self: center;
  }
  @container (max-width: 720px) {
    .filters {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr);
      gap: 8px;
    }
    label {
      grid-column: 1/-1;
    }
    section {
      grid-template-columns: minmax(0, 1fr);
      gap: 16px;
    }
    a {
      padding-block: 9px;
    }
  }
  @container (max-width: 440px) {
    .filters {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
