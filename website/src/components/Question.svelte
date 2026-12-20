<script lang="ts">
  import { cardId, type Check, type Rating, type History } from "../lib/review";
  let {
    check,
    number,
    history,
    rate,
    advance,
    daily = false,
  }: {
    check: Check;
    number: number;
    history: History;
    rate: (id: string, rating: Rating, daily: boolean) => void;
    advance?: () => void;
    daily?: boolean;
  } = $props();
  const question = $derived(check.questions[number]);
  const id = $derived(cardId(check, number));
  const options = $derived(
    question.alternative ? [question.answer, question.alternative] : [],
  );
  const labels: Record<Rating, string> = {
    again: "Missed it",
    hard: "Unsure",
    good: "Got it",
  };
  let answer = $state(""),
    revealed = $state(false),
    rated = $state(false);
  const order = $derived(
    [...id].reduce((n, c) => n + c.charCodeAt(0), 0) % 2 ? [1, 0] : [0, 1],
  );
  function mark(r: Rating) {
    rate(id, r, daily);
    rated = true;
    advance?.();
  }
</script>

<div class="question">
  <p class="question-text">{question.prompt}</p>
  {#if options.length}
    <div class="choices">
      {#each order as i}
        <button
          disabled={revealed}
          aria-pressed={answer === options[i]}
          onclick={() => {
            answer = options[i];
            revealed = true;
          }}
        >
          {options[i]}
        </button>
      {/each}
    </div>
  {:else}
    <textarea
      bind:value={answer}
      disabled={revealed}
      aria-label="Your answer"
      placeholder="Answer from memory, aloud or here. Your notes stay on this page."
      rows="2"></textarea>
  {/if}
  {#if !revealed}
    <button class="plain" onclick={() => (revealed = true)}>
      Reveal answer →
    </button>
  {:else}
    <div class="feedback">
      {#if options.length && answer}<strong role="status">
          {answer === question.answer ? "Correct" : "Take another look"}
        </strong>{/if}
      <h4>Expected answer</h4>
      <p>{question.answer}</p>
      <h4>Explanation</h4>
      <p>{@html check.explanation}</p>
      <h4>Common misconception</h4>
      <p>{check.misconception}</p>
      {#if number > 0}<p>
          {check.questions[0].prompt}
          {check.questions[0].answer}
        </p>{/if}
      <h4>Relevant reading</h4>
      <div class="sources">{@html check.reading}</div>
    </div>
    {#if !rated}
      <p>Rate your recall to schedule review.</p>
      <div class="responses">
        {#each ["again", "hard", "good"] as const as r}
          {#if r !== "good" || !options.length || !answer || answer === question.answer}<button
              onclick={() => mark(r)}
            >
              {labels[r]}
            </button>{/if}
        {/each}
      </div>
    {:else if history[id]}
      <p role="status">
        Review in {history[id].interval}
        {history[id].interval === 1 ? "day" : "days"}.
      </p>
    {/if}
  {/if}
</div>
