<script lang="ts">
  import { BookOpen, Bookmark, Library, Network, Wrench } from "@lucide/svelte";

  let {
    route,
    total,
    lesson,
  }: { route: string; total: number; lesson: string } = $props();
  const entries = [
    { id: "guide", name: "Guide", icon: BookOpen },
    { id: "dsa", name: "DSA", icon: Network },
    { id: "library", name: "Library", icon: Library },
    { id: "techniques", name: "Techniques", icon: Wrench },
    { id: "saved", name: "Saved", icon: Bookmark },
  ];
  const headings = $derived(
    route === "guide"
      ? Array.from(lesson.matchAll(/<h[23]>(.*?)<\/h[23]>/g), (m) => m[1])
      : [],
  );
  function goTo(index: number) {
    const node = document.querySelectorAll<HTMLElement>(
      ".reference :is(h2,h3)",
    )[index];
    if (!node) return;
    node.tabIndex = -1;
    node.focus({ preventScroll: true });
    node.scrollIntoView();
  }
</script>

<div class="shelf-nav">
  <div class="eyebrow">Reference</div>
  <div class="shelf-links" role="navigation" aria-label="Reference pages">
    {#each entries as entry}
      <a
        href={"#" + entry.id}
        aria-current={route === entry.id ? "page" : undefined}
      >
        <entry.icon size={16} />{entry.name}{#if entry.id === "saved"}<span>
            {total}
          </span>{/if}
      </a>
    {/each}
  </div>
  {#if headings.length}
    <div class="guide-index">
      <div class="eyebrow">On this page</div>
      {#each headings as heading, i}
        <button onclick={() => goTo(i)}>{heading}</button>
      {/each}
    </div>
  {/if}
</div>
