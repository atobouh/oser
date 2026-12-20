<script lang="ts">
  import Question from "./Question.svelte";
  import { cardId, type Check, type Rating, type History } from "../lib/review";
  let {
    check,
    history,
    rate,
  }: {
    check: Check;
    history: History;
    rate: (id: string, rating: Rating, daily: boolean) => void;
  } = $props();
  let number = $state(0);
  let panel: HTMLDetailsElement;
  const total = $derived(check.questions.length);
  const count = $derived(
    check.questions.filter((_, i) => history[cardId(check, i)]).length,
  );
  function advance() {
    if (number < total - 1) {
      number++;
      panel.scrollIntoView({ block: "nearest" });
    }
  }
</script>

<details class="quiz" bind:this={panel}>
  <summary>
    Knowledge check <span>
      {count ? count + "/" + total + " reviewed" : total + " questions"}
    </span>
  </summary>
  <div class="responses">
    {#each check.questions as _, i}
      <button
        aria-label={"Question " + (i + 1)}
        aria-pressed={number === i}
        onclick={() => (number = i)}
      >
        {i + 1}{history[cardId(check, i)] ? " ✓" : ""}
      </button>
    {/each}
  </div>
  {#key number}
    <Question
      {check}
      {number}
      {history}
      {rate}
      advance={number < total - 1 ? advance : undefined}
    />
  {/key}
  {#if count === total}<a href="#review">Go to daily review →</a>{/if}
</details>
