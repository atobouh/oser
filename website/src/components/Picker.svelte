<script lang="ts">
  import { tick } from "svelte";
  import { Check, Search, X, Palette } from "@lucide/svelte";
  import { themes, normalize, type Theme } from "../lib/themes";
  import type { Project } from "../lib/roadmap";
  let {
    projects,
    theme,
    commit,
  }: { projects: Project[]; theme: Theme; commit: (theme: Theme) => void } =
    $props();
  type Entry = {
    title: string;
    detail: string;
    id: string;
    code?: string;
    palette?: Theme;
  };
  const builds = $derived(
    projects.flatMap((p) =>
      p.builds.map((b) => ({
        title: b.title,
        detail: p.name,
        id: b.id,
        code: b.code,
      })),
    ),
  );
  const colors = themes.map((t) => ({
    title: t.name,
    id: t.id,
    detail: t.dark ? "dark" : "light",
    palette: t,
  }));
  let dialog: HTMLDialogElement, input: HTMLInputElement;
  let mode = $state<"build" | "theme">("build"),
    query = $state(""),
    selected = $state(0);
  let ready = $state(false);
  let isTheme = $derived(mode === "theme");
  let results = $derived.by(() => {
    if (!ready) return [];
    const options: Entry[] = isTheme ? colors : builds;
    const parts = query.trim().split(/\s+/).map(normalize);
    const matches = options.filter((row) =>
      parts.every((q) =>
        normalize(
          (row.code ?? row.id) +
            row.title +
            row.detail +
            (row.id === "gabestheme" ? "monokai astro" : ""),
        ).includes(q),
      ),
    );
    const exact = matches.findIndex(
      (row) => normalize(row.code ?? row.id) === normalize(query.trim()),
    );
    if (exact > 0) matches.unshift(...matches.splice(exact, 1));
    return matches;
  });
  function preview(index: number) {
    selected = index;
    const palette = results[index]?.palette;
    if (isTheme) document.documentElement.dataset.theme = (palette ?? theme).id;
  }
  async function reveal(index: number) {
    preview(index);
    await tick();
    dialog
      .querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }
  export async function open(next: "build" | "theme") {
    if (dialog.open) return;
    ready = true;
    mode = next;
    query = "";
    selected = next === "theme" ? themes.indexOf(theme) : 0;
    await tick();
    dialog.showModal();
    input.focus();
    reveal(Math.max(0, selected));
  }
  function choose(index: number) {
    const choice = results[index];
    if (!choice) return;
    dialog.close();
    if (choice.palette) commit(choice.palette);
    else location.hash = choice.id;
  }
  function move(event: KeyboardEvent) {
    if (event.isComposing) return;
    if (event.key === "Enter") {
      event.preventDefault();
      choose(selected);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (results.length)
        reveal(
          (selected + (event.key === "ArrowUp" ? -1 : 1) + results.length) %
            results.length,
        );
    }
  }
  function outside(event: PointerEvent) {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (
      event.clientX < r.left ||
      event.clientX > r.right ||
      event.clientY < r.top ||
      event.clientY > r.bottom
    )
      dialog.close();
  }
</script>

<dialog
  bind:this={dialog}
  aria-label={isTheme
    ? "Choose a color scheme"
    : "Search projects and exercises"}
  onpointerdown={outside}
  onclose={() => (document.documentElement.dataset.theme = theme.id)}
>
  <div class="picker-input">
    {#if isTheme}<Palette size={19} />{:else}<Search size={19} />{/if}
    <input
      bind:this={input}
      type="text"
      autocomplete="off"
      spellcheck="false"
      role="combobox"
      aria-label={isTheme ? "Find a color scheme" : "Find an exercise"}
      aria-expanded="true"
      aria-autocomplete="list"
      aria-controls="results"
      aria-activedescendant={results[selected]
        ? "option-" + selected
        : undefined}
      placeholder={isTheme ? "Find a theme…" : "Search projects and exercises…"}
      value={query}
      oninput={(e) => {
        query = e.currentTarget.value;
        reveal(0);
      }}
      onkeydown={move}
    />
    <button class="icon" aria-label="Close" onclick={() => dialog.close()}>
      <X size={19} />
    </button>
  </div>
  <div
    class="picker-list"
    id="results"
    role="listbox"
    aria-label={isTheme ? "Color schemes" : "Exercises"}
  >
    {#each results as row, i (row.id)}
      <button
        type="button"
        role="option"
        id={"option-" + i}
        aria-selected={i === selected}
        tabindex="-1"
        onpointermove={(e) => {
          if (e.pointerType === "mouse" && selected !== i) preview(i);
        }}
        onclick={() => choose(i)}
      >
        {#if row.palette}
          <span class="swatches" style:background={row.palette.tokens.bg}>
            {#each row.palette.swatches as hex}<i style:background={hex}
              ></i>{/each}
          </span>
          <span>
            {row.title}{#if row.id === theme.id}<Check
                size={15}
                aria-label="Current theme"
              />{/if}
          </span><small>{row.detail}</small>
        {:else}
          <span class="index">{row.code}</span>
          <span>{row.title}<small>{row.detail}</small></span>
        {/if}
      </button>
    {/each}
  </div>
  {#if ready && !results.length}<p class="no-results" role="status">
      No results. Try a different name.
    </p>{/if}
  <div class="picker-keys">
    <span>↑ ↓ {isTheme ? "preview" : "move"}</span><span>
      ↵ {isTheme ? "apply" : "open"}
    </span><span>esc cancel</span>
  </div>
</dialog>
