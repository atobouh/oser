<script lang="ts">
  import type { Studio } from "./studio.svelte";
  import { label } from "./catalog";
  import { refs } from "./session.js";
  import Icon from "./Icon.svelte";
  import Projects from "./Projects.svelte";
  let { studio: s }: { studio: Studio } = $props();
  let dest = $derived(s.currentRef?.dest);
</script>

<dialog id="libraryDialog" class="labDialog" aria-label="Roadmap">
  <div id="library">
    {#if s.library === "steps"}
      <div class="refBar">
        <strong>{label(s.page)} · Steps</strong><button
          aria-label="Close steps"
          onclick={() => s.closeDialogs()}
        >
          <Icon name="close" />
        </button>
      </div>
      <div class="explorer">
        {#each s.content.steps as step, i}
          <button
            class="entry"
            aria-current={s.step === i ? "step" : undefined}
            onclick={() => {
              s.step = i;
              s.closeDialogs();
            }}
          >
            <span>{i + 1}</span>
            {step.name}
          </button>
        {/each}
      </div>
    {:else}<Projects studio={s} dialog />{/if}
  </div>
</dialog>
<dialog id="reference" class="labDialog" aria-label="Reading">
  <div class="refBar">
    <button id="refBack" hidden={s.references.length < 2} onclick={() => s.previousRef()}>
      <Icon name="left" /> Back
    </button>
    <span id="refTitle">
      {dest === "lesson" ? label(s.page) : refs[dest as keyof typeof refs] || "Project overview"}
    </span>
    <button aria-label="Close reading" onclick={(e) => e.currentTarget.closest("dialog")?.close()}>
      <Icon name="close" />
    </button>
  </div>
  <div class="prose" id="referenceBody">
    {#if dest === "lesson"}
      {@html s.content.html}
      <div class="readerExtras">
        <button data-overview onclick={() => s.read(s.page.project)}>Project overview</button><a
          target="_blank"
          rel="noopener noreferrer"
          href={"https://oser.cc" + s.route + "#comments"}
        >
          Discuss on OSER ↗
        </a>
      </div>
    {:else if dest}{@html s.catalog.pages[dest].body}{/if}
  </div>
</dialog>
