<script lang="ts">
  import { tick, type Snippet } from "svelte";
  import type { Project, Build } from "../lib/roadmap";
  import { nextBuild, required, type Path } from "../lib/progress";
  import { interpret } from "../lib/commands";
  import { findTheme, type Theme } from "../lib/themes";
  import BuildList from "./BuildList.svelte";
  import Paths from "./Paths.svelte";
  import { CornerDownLeft, ArrowRight, Check, ListTree } from "@lucide/svelte";
  let {
    projects,
    path,
    options,
    choosePath,
    missing,
    done,
    bookmark,
    start,
    openSearch,
    openThemes,
    commit,
  }: {
    projects: Project[];
    path: Path;
    options: Path[];
    choosePath: (name: string) => void;
    missing: (p: Project) => Project[];
    done: string[];
    bookmark: Snippet<[Project]>;
    start: (p: Project) => Build;
    openSearch: () => void;
    openThemes: () => void;
    commit: (t: Theme) => void;
  } = $props();
  let command = $state(""),
    error = $state(""),
    help = $state(false),
    cursor = $state<number>();
  let prompt: HTMLInputElement;
  const browsing = $derived(path.name === "Browse");
  const pathBuilds = $derived(
    path.projects.flatMap((project) => project.builds),
  );
  const builds = $derived(browsing ? pathBuilds : required(pathBuilds));
  const next = $derived(nextBuild(builds, done));
  const visible = $derived(path.projects);
  const nextRow = $derived(visible.findIndex((p) => nextBuild(p.builds, done)));
  const selected = $derived(
    cursor !== undefined && cursor < visible.length
      ? cursor
      : Math.max(0, nextRow),
  );
  const chosen = $derived(visible[selected]);
  const dependencies = $derived([
    ...new Set(
      path.projects
        .flatMap((p) => missing(p))
        .filter((p) => !path.projects.some((q) => q.id === p.id)),
    ),
  ]);
  const count = (bs: Build[]) => bs.filter((b) => done.includes(b.id)).length;
  function switchPath(name: string) {
    cursor = undefined;
    error = "";
    choosePath(name);
  }
  const complete = $derived(count(builds));
  async function move(step: number) {
    cursor = (selected + step + visible.length) % visible.length;
    error = "";
    await tick();
    document
      .querySelector(".tty-row.current")
      ?.scrollIntoView({ block: "nearest" });
  }
  function submit() {
    if (
      ["start", "next"].includes(command.trim().toLowerCase()) &&
      (!next || browsing)
    ) {
      error = browsing
        ? "Choose a path for guided progress or open a project."
        : "Path complete. Choose a specialization or browse optional exercises.";
      command = "";
      return;
    }
    const action = interpret(
      command.trim() || visible[selected].code,
      projects,
      (p) => start(p).id,
      next?.id ?? "roadmap",
    );
    error = action.error ?? "";
    help = !!action.help;
    command = "";
    if (action.search) openSearch();
    if (action.theme !== undefined) {
      if (!action.theme) openThemes();
      else {
        const scheme = findTheme(action.theme);
        if (scheme) commit(scheme);
        else error = "Unknown theme. Type theme to browse color schemes.";
      }
    }
    if (action.route) {
      if (action.route === "roadmap") {
        cursor = undefined;
      }
      location.hash = action.route;
    }
  }
  function keys(e: KeyboardEvent) {
    if (
      e.defaultPrevented ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.isComposing ||
      document.querySelector("dialog[open]")
    )
      return;
    if (e.key === "Escape") {
      command = "";
      help = false;
      error = "";
      return;
    }
    if (
      e.target !== prompt &&
      e.target !== document.body &&
      e.target !== document.querySelector("main") &&
      e.target !== document.querySelector(".results")
    )
      return;
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      move(e.key === "ArrowUp" ? -1 : 1);
    } else if (e.key === "/" && !command) {
      e.preventDefault();
      openSearch();
    } else if (e.key === "?" && !command) {
      e.preventDefault();
      help = !help;
    } else if (e.target !== prompt && e.key === "Enter") {
      e.preventDefault();
      submit();
    } else if (e.target !== prompt && e.key.length === 1) {
      e.preventDefault();
      prompt.focus();
      command += e.key;
    }
  }
</script>

<svelte:window onkeydown={keys} />
{#snippet intro()}
  <div class="intro">
    <div>
      <h1>Open Systems Engineering Roadmap</h1>
      <p>
        Start with Unix tools in C. Build a shell, manage memory and coordinate
        processes and threads. Finish Foundation with a TCP server, then choose
        a specialization. <a class="guide-link" href="#guide">
          Getting started →
        </a>
      </p>
    </div>
  </div>
{/snippet}
{#snippet context()}
  {#if browsing}
    <p class="path-info">
      Select Foundation or a specialization for a guided sequence.
    </p>
  {:else if path.summary}
    <div class="path-summary">
      <p>{path.summary.work}</p>
      <p><strong>Portfolio example</strong> {path.summary.portfolio}</p>
      {#if dependencies.length}
        <p class="prereqs">
          Suggested prerequisites {#each dependencies as p}<a
              href={"#" + start(p).id}
            >
              {p.code} · {p.name}
            </a>{/each}
        </p>
      {/if}
    </div>
  {/if}
{/snippet}
{#snippet listing()}
  <div class="tty-head">
    <h2>{browsing ? "All projects" : path.name}</h2>
    <span>
      <b>{complete}</b>/{builds.length}
      {browsing ? "exercises" : "required exercises"} complete
    </span>
  </div>
  {@render context()}
  <div class="tty-table">
    {#each visible as p, i (p.id)}
      {@const stage = path.stages.find((group) => group.ids[0] === p.id)}
      {#if stage}
        {@const stageBuilds = required(
          visible
            .slice(i, i + stage.ids.length)
            .flatMap((project) => project.builds),
        )}
        <h3 class="stage-title">
          {stage.name}
          <span>{count(stageBuilds)}/{stageBuilds.length} exercises</span>
        </h3>
      {/if}
      {@const rowBuilds = browsing ? p.builds : required(p.builds)}
      {@const n = count(rowBuilds)}
      {@const target = start(p)}
      <div class="tty-row" class:current={selected === i}>
        <a
          href={"#" + target.id}
          onfocus={() => (cursor = i)}
          aria-label={p.name +
            ", " +
            n +
            " of " +
            rowBuilds.length +
            " exercises complete. Open " +
            target.title}
        >
          <span class="index">{p.code}</span>
          <strong>
            {p.name}
            <small>
              {[
                browsing ? p.path : "",
                p.environment,
                n === rowBuilds.length
                  ? "Complete"
                  : target.code + " · " + target.title,
              ]
                .filter(Boolean)
                .join(" · ")}
            </small>
          </strong>
          <span class="fraction">
            {#if n === rowBuilds.length}<Check
                size={16}
              />{/if}{n}/{rowBuilds.length}
          </span>
        </a>
        <button
          class="preview-project icon"
          aria-label={"Show mini-projects in " + p.name}
          title="Show mini-projects"
          aria-controls="project-outline"
          aria-pressed={selected === i}
          onclick={() => (cursor = i)}
        >
          <ListTree size={17} />
        </button>
        {@render bookmark(p)}
      </div>
    {/each}
  </div>
  {#if path.optionalProjects?.length}
    <div class="prereqs">
      <strong>Optional projects</strong>
      {#each path.optionalProjects as p}
        {@const bs = required(p.builds)}
        <a href={"#" + start(p).id}>
          {p.code} · {p.name} ({count(bs)}/{bs.length})
        </a>
      {/each}
    </div>
  {/if}
{/snippet}
{#snippet terminal()}
  <div class="keylist">
    <span>
      <button aria-label="Previous project" onclick={() => move(-1)}>
        ↑
      </button><button aria-label="Next project" onclick={() => move(1)}>
        ↓
      </button> select
    </span>
    <a href={"#" + start(visible[selected]).id}><kbd>↵</kbd> open</a>
    <button onclick={openSearch}><kbd>/</kbd> search</button>
    <button onclick={openThemes}><kbd>theme</kbd> colors</button>
    <button aria-expanded={help} onclick={() => (help = !help)}>
      <kbd>?</kbd> help
    </button>
  </div>
  {#if help}
    <div class="help">
      <p>
        Open a project to resume it. The list icon shows its mini-projects and
        final project.
      </p>
      <p>
        <b>open 03</b> resume a project · <b>open 05e</b> open a mini-project ·
        <b>next</b> next required exercise on your path
      </p>
      <p>
        <b>theme</b> browse palettes · <b>:colorscheme gruvbox</b> switch directly
      </p>
      <p>
        <b>review</b> daily questions · <b>guide</b> study paths ·
        <b>techniques</b>
        topic index · <b>saved</b>
        bookmarks · <b>dsa</b> topics · <b>library</b> books · <b>ls</b> reset
        selection · <b>esc</b> dismiss help
      </p>
    </div>
  {/if}
  {#if error}<p role="alert">{error}</p>{/if}
  <form
    class="prompt"
    onsubmit={(e) => {
      e.preventDefault();
      submit();
    }}
  >
    <label for="command"><span>guest@oser</span> <b>~/systems</b> $</label>
    <input
      id="command"
      placeholder="open 05e, next, help…"
      bind:this={prompt}
      aria-label="Roadmap command"
      autocomplete="off"
      autocorrect="off"
      autocapitalize="none"
      spellcheck="false"
      bind:value={command}
    />
    <button class="icon" type="submit" aria-label="Run roadmap command">
      <CornerDownLeft size={17} />
    </button>
  </form>
{/snippet}
{#snippet resume()}
  {#if !browsing}
    {#if next}
      {@const owner = path.projects.find((p) =>
        p.builds.some((b) => b.id === next?.id),
      )}
      <a class="continue" href={"#" + next.id}>
        <b>{complete ? "Continue" : "Start"}<ArrowRight size={16} /></b>
        <span>{next.code} · {owner?.name} / {next.title}</span>
      </a>
    {:else}
      <p class="path-info">
        {path.name} complete. Choose a specialization or explore optional exercises.
      </p>
    {/if}
  {/if}
{/snippet}

{#snippet outline()}
  {#key chosen.id}
    <div class="outline-pane" id="project-outline">
      <div class="eyebrow"><ListTree size={16} />Project {chosen.code}</div>
      <h2>{chosen.name}</h2>
      <BuildList builds={chosen.builds} {done} />
    </div>
  {/key}
{/snippet}

<div class="map">
  <Paths {options} {path} {done} choose={switchPath}>
    <div class="map-body">
      {@render intro()}
      {@render resume()}
      {@render listing()}
      {@render terminal()}
    </div>
    {@render outline()}
  </Paths>
</div>

<style>
  .stage-title span {
    color: var(--muted);
    font-weight: 400;
  }
  .stage-title {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 4px 12px;
    color: var(--path);
    font-size: 13px;
    background: var(--surface);
    border-bottom: 1px solid var(--line);
    padding: 8px 16px;
  }
</style>
