<script lang="ts">
  import type { Snippet } from "svelte";
  import type { Project, Build } from "../lib/roadmap";
  import { nextBuild, required, type Path } from "../lib/progress";
  import { interpret } from "../lib/commands";
  import { findTheme, type Theme } from "../lib/themes";
  import { CornerDownLeft, ArrowRight, Check } from "@lucide/svelte";
  let {
    projects,
    stage = $bindable(),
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
    stage?: string;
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
  const foundation = $derived(path.name === "Foundation");
  const pathBuilds = (p: Path) =>
    p.projects.flatMap((project) => project.builds);
  const builds = $derived(
    browsing ? pathBuilds(path) : required(pathBuilds(path)),
  );
  const all = $derived(projects.flatMap((p) => p.builds));
  const next = $derived(nextBuild(builds, done));
  const stageGroup = $derived(
    path.stages.find((g) => g.name === stage) ??
      path.stages.find((g) =>
        path.projects.some(
          (p) =>
            g.ids.includes(p.id) && p.builds.some((b) => b.id === next?.id),
        ),
      ) ??
      path.stages[0],
  );
  const visible = $derived(
    stageGroup
      ? path.projects.filter((p) => stageGroup.ids.includes(p.id))
      : path.projects,
  );
  const nextRow = $derived(visible.findIndex((p) => nextBuild(p.builds, done)));
  const selected = $derived(
    cursor !== undefined && cursor < visible.length
      ? cursor
      : Math.max(0, nextRow),
  );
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
  function chooseStage(name: string) {
    stage = name;
    cursor = undefined;
    error = "";
  }
  let complete = $derived(builds.filter((b) => done.includes(b.id)).length);
  function move(step: number) {
    cursor = (selected + step + visible.length) % visible.length;
    error = "";
  }
  function submit() {
    if (
      ["start", "next"].includes(command.trim().toLowerCase()) &&
      (!next || browsing)
    ) {
      error = browsing
        ? "Choose a path for guided progress or open a project."
        : "Path complete. Choose another track or browse optional builds.";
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
        stage = undefined;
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
      e.target !== document.querySelector("main")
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
<div class="history">
  <span>guest@ser</span> <b>~/systems</b> $ ./roadmap
  <em>{browsing ? "--all" : foundation ? "--foundation" : "--track"}</em>
</div>
<div class="intro">
  <pre class="ascii" aria-hidden="true">███████╗███████╗██████╗
██╔════╝██╔════╝██╔══██╗
███████╗█████╗  ██████╔╝
╚════██║██╔══╝  ██╔══██╗
███████║███████╗██║  ██║
╚══════╝╚══════╝╚═╝  ╚═╝</pre>
  <div>
    <h1>Systems Engineering Roadmap</h1>
    <p>
      Learn C and C++ by building Unix tools, operating system components and
      network services. <a class="guide-link" href="#guide">
        Getting started →
      </a>
    </p>
  </div>
</div>
<div class="path-switch" role="group" aria-label="Learning path">
  <button aria-pressed={foundation} onclick={() => switchPath("Foundation")}>
    Foundation
  </button>
  <select
    aria-label="Choose a specialization"
    class:chosen={!foundation && !browsing}
    value={foundation || browsing ? "" : path.name}
    onchange={(e) => switchPath(e.currentTarget.value)}
  >
    <option value="" disabled>Specializations</option>
    {#each options.slice(1, -1) as option}
      {@const bs = required(pathBuilds(option))}
      <option value={option.name}>
        {option.name} · {count(bs)}/{bs.length}
      </option>
    {/each}
  </select>
  <button aria-pressed={browsing} onclick={() => switchPath("Browse")}>
    Browse all
  </button>
  <span title="Includes optional builds">
    {count(all)} / {all.length} overall
  </span>
</div>
{#if foundation}
  <div class="stages" role="group" aria-label="Foundation stage">
    {#each path.stages as g, index}
      <button
        aria-pressed={stageGroup === g}
        onclick={() => chooseStage(g.name)}
      >
        <span>0{index + 1}</span>
        {g.name}
      </button>
    {/each}
  </div>
{:else if browsing}
  <p class="path-info">
    Open any project. Select Foundation or a specialization for a guided
    sequence.
  </p>
{:else if dependencies.length}
  <p class="prereqs">
    Suggested prerequisites {#each dependencies as p}<a
        href={"#" + start(p).id}
      >
        {p.code} · {p.name}
      </a>{/each}
  </p>
{/if}
<div class="tty-head">
  <h2>{browsing ? "All projects" : path.name}</h2>
  <span>
    <b>{complete}</b>/{builds.length}
    {browsing ? "builds" : "required builds"} complete
  </span>
</div>
<div class="tty-table">
  {#each visible as p, i (p.id)}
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
          " builds complete. Open " +
          target.title}
      >
        <span class="arrow">{selected === i ? "❯" : ""}</span><span
          class="index"
        >
          [{p.code}]
        </span>
        <strong>
          {p.name}{#if browsing || p.environment}<small>
              {[browsing ? p.path : "", p.environment]
                .filter(Boolean)
                .join(" · ")}
            </small>{/if}
        </strong>
        <span class="meter" aria-hidden="true">
          [<span>
            {"█".repeat(Math.round((10 * n) / rowBuilds.length))}
          </span>{"·".repeat(10 - Math.round((10 * n) / rowBuilds.length))}]
        </span>
        <span class="fraction">
          {#if n === rowBuilds.length}<Check
              size={16}
            />{/if}{n}/{rowBuilds.length}
        </span>
      </a>
      {@render bookmark(p)}
    </div>
  {/each}
</div>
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
    <p>Click a project or enter a command below.</p>
    <p>
      <b>open 03</b> resume a project · <b>open 05e</b> jump to a build ·
      <b>next</b> next required build on your path
    </p>
    <p>
      <b>theme</b> browse palettes · <b>:colorscheme gruvbox</b> switch directly
    </p>
    <p>
      <b>guide</b> study paths · <b>techniques</b> topic index · <b>saved</b>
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
  <label for="command"><span>guest@ser</span> <b>~/systems</b> $</label>
  <input
    id="command"
    placeholder=" "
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
{#if !browsing}
  {#if next}
    {@const owner = path.projects.find((p) =>
      p.builds.some((b) => b.id === next?.id),
    )}
    <a class="continue" href={"#" + next.id}>
      <ArrowRight size={16} />{complete ? "Continue" : "Start"}
      <span>{next.code} · {owner?.name} / {next.title}</span>
    </a>
  {:else}
    <p class="path-info">
      {path.name} complete. Choose another specialization or explore optional builds.
    </p>
  {/if}
{/if}
