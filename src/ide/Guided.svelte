<script lang="ts">
  import { label } from "./catalog";
  import Icon from "./Icon.svelte";
  import type { Studio } from "./studio.svelte";
  let { studio: s }: { studio: Studio } = $props();
  let steps = $derived(s.content.steps);
  let current = $derived(steps[s.step]);
  let expand = $derived(s.expanded ? "Collapse step" : "Expand step");
  let text: HTMLDivElement;
  $effect(() => {
    if (current) {
      text.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
      s.decorate(text);
      text.scrollTop = 0;
    }
  });
  function next() {
    if (s.step + 1 < steps.length) {
      s.step++;
      return;
    }
    if (s.editor.busy) return s.editor.notify("Stop the program first.");
    if (!s.done.has(s.route)) s.complete();
    s.next(1);
  }
</script>

<article id="walk" class:expanded={s.expanded}>
  <div id="walkSide">
    <button id="stepsTitle" title="Jump to a step" onclick={() => s.showLibrary("steps")}>
      {current.short || current.name}
      <Icon name="down" />
    </button>
    <div id="pips">
      {#each steps as step, i}
        <button
          title={step.name}
          aria-label={"Step " + (i + 1) + ", " + step.name}
          aria-current={s.step === i ? "step" : undefined}
          class:past={i < s.step}
          onclick={() => (s.step = i)}
        ></button>
      {/each}
    </div>
    <div id="stepTools">
      <button id="backStep" aria-label="Previous step" disabled={!s.step} onclick={() => s.step--}>
        <Icon name="left" />
      </button>
      <button id="nextStep" onclick={next}>
        {s.step === steps.length - 1 ? "Finish exercise" : "Next step"}
        <Icon name="arrow" />
      </button>
    </div>
  </div>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex (Allow keyboard scrolling within this pane.) -->
  <div id="stepText" class="prose" tabindex="0" bind:this={text}>
    <div class="eyebrow">Step {s.step + 1} of {steps.length} <b>·</b> {label(s.page)}</div>
    {@html current.content}
  </div>
  <div id="walkTools">
    <button
      id="expandStep"
      aria-label={expand}
      title={expand}
      onclick={() => {
        s.expanded = !s.expanded;
        s.editor.refresh();
      }}
    >
      <Icon name="down" />
    </button>
    <button
      id="fullLesson"
      title="Full lesson"
      aria-label="Full lesson"
      onclick={() => s.read("lesson")}
    >
      <Icon name="lesson" />
    </button>
  </div>
</article>
