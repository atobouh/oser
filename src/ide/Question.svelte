<script lang="ts">
  import { tick } from "svelte";
  import type { Card, Rating } from "./review";
  import type { Studio } from "./studio.svelte";

  let { studio: s, card, rate, next, advance }: {
    studio: Studio;
    card: Card;
    rate: (rating: Rating) => void;
    next: string;
    advance: () => void;
  } = $props();
  let answer = $state("");
  let revealed = $state(false);
  let rated = $state(false);
  let recall = $derived(s.practice.recall(card));
  let options = $derived(card.alternative
    ? (card.key.charCodeAt(card.key.length - 1) % 2
      ? [card.answer, card.alternative] : [card.alternative, card.answer])
    : []);
  let feedback = $state<HTMLDivElement>();
  const labels = {again: "Missed it", hard: "Unsure", good: "Got it"};
  function mark(rating: Rating) {
    rated = true;
    rate(rating);
  }
  async function reveal(choice?: string) {
    revealed = true;
    if (choice) {
      answer = choice;
      mark(answer === card.answer ? "good" : "again");
    }
    await tick();
    if (feedback) s.decorate(feedback);
  }
</script>

<div class="question">
  <div class="questionHead">
    <span>{card.topic}</span>
    <button class="save" aria-pressed={!!recall?.saved} onclick={() => s.practice.toggle(card)}>
      {recall?.saved ? "✓ Saved for review" : "Save for review"}
    </button>
  </div>
  {#if card.context}
    <details class="context"><summary>First question for context</summary>{card.context}</details>
  {/if}
  <h2>{card.prompt}</h2>
  {#if options.length}
    {#each options as choice, i}
      <button class="option" disabled={revealed}
        class:right={revealed && choice === card.answer}
        class:wrong={revealed && choice === answer && answer !== card.answer}
        aria-pressed={choice === answer} onclick={() => reveal(choice)}>
        <span>{i === 0 ? "A" : "B"}</span>{choice}
      </button>
    {/each}
  {:else}
    <textarea aria-label="Your answer" placeholder="Try answering from memory, here or aloud." rows="3"
      bind:value={answer} readonly={revealed}></textarea>
    {#if !revealed}<button class="primary" onclick={() => reveal()}>Reveal answer</button>{/if}
  {/if}

  {#if revealed}
    <div class="feedback" bind:this={feedback}>
      {#if options.length}
        <strong role="status" class:correct={answer === card.answer}>
          {answer === card.answer ? "Correct" : "Incorrect · Added to Needs practice"}
        </strong>
      {/if}
      <h3>{card.explanation ? "Expected answer" : "Answer and explanation"}</h3>
      <p>{card.answer}</p>
      {#if card.explanation}
        <h3>Explanation</h3>
        <p>{@html card.explanation}</p>
      {/if}
      {#if card.misconception}
        <p class="mistake"><b>Common misconception</b> “{card.misconception}”</p>
      {/if}
      {#if card.reading}
        <details><summary>Relevant reading</summary>{@html card.reading}</details>
      {/if}
    </div>
    {#if !rated}
      <p>How well did you remember it?</p>
      <div class="ratings">
        {#each ["again", "hard", "good"] as const as r}
          <button onclick={() => mark(r)}>{labels[r]}</button>
        {/each}
      </div>
    {:else}
      <div class="advance">
        <span role="status">{recall?.interval === 1 ? "Review tomorrow" : "Review in " + recall?.interval + " days"}</span>
        <button class="primary" onclick={advance}>{next} →</button>
      </div>
    {/if}
  {/if}
</div>

<style>
  .questionHead, .advance, .ratings {
    display:flex; gap:6px 10px; align-items:center; flex-wrap:wrap; justify-content:space-between;
  }
  .questionHead { color:var(--accent-text); font-size:13px; font-weight:550; }
  .questionHead span {flex:1 1 130px}
  .save {font-size:12px; color:var(--link); padding:0 3px}
  .save[aria-pressed="true"] {color:var(--green)}
  .question h2 { margin:14px 0 18px; font-size:17px; color:var(--text); line-height:1.45; }
  .option, textarea, .ratings button {
    background:var(--panel); border:1px solid var(--border); min-height:36px;
  }
  .option, textarea {
    text-align:left; width:100%; padding:11px 12px; height:auto; white-space:normal;
    justify-content:flex-start; align-items:baseline; margin:0 0 10px; line-height:1.5;
    color:var(--text); border-radius:6px;
  }
  .option span {color:var(--muted); font:600 12px var(--mono); margin-right:3px;}
  .option:disabled { opacity:1; cursor:default; }
  .option.right { border-color:var(--green); color:var(--green); }
  .option.wrong { border-color:var(--accent-text); }
  textarea {resize:vertical; font:inherit; display:block;}
  .advance { color:var(--muted); font-size:13px; margin:16px 0; }
  .ratings button {flex:1; color:var(--text); font-size:13px; padding:0 9px}
  .primary {color:var(--accent-text); background:var(--warm); padding:0 12px; height:36px; font-size:13px;}
  .feedback {margin:18px 0 0; padding:14px 0; border-block:1px solid var(--line);}
  .feedback > strong { color:var(--accent-text); }
  .feedback > strong.correct {color:var(--green);}
  .feedback h3 {color:var(--text); margin:14px 0 0; font-size:14px;}
  .feedback h3:first-child {margin-top:0}
  .mistake {border-left:2px solid var(--border); padding-left:10px; color:var(--soft); font-size:13px;}
  .context, .feedback details {font-size:13px; line-height:1.65;}
  .context summary, .feedback summary {color:var(--link); cursor:pointer;}
</style>
