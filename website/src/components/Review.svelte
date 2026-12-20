<script lang="ts">
  import { onMount } from "svelte";
  import Question from "./Question.svelte";
  import {
    dailyPlan,
    localDay,
    type Check,
    type Rating,
    type Study,
    type Card,
  } from "../lib/review";
  let {
    study,
    rate,
    setGoal,
  }: {
    study: Study;
    rate: (id: string, r: Rating, daily: boolean) => void;
    setGoal: (goal: number) => void;
  } = $props();
  let checks = $state.raw<Check[]>([]),
    failed = $state(false),
    day = $state(localDay()),
    practice = $state.raw<Card>();
  const plan = $derived(dailyPlan(checks, study, day));
  const current = $derived(practice ?? plan.queue[0]);
  let top: HTMLElement;
  async function load() {
    failed = false;
    try {
      const r = await fetch("/review.json");
      if (!r.ok) throw Error();
      checks = await r.json();
    } catch {
      failed = true;
    }
  }
  onMount(() => {
    void load();
    const timer = setInterval(() => (day = localDay()), 30000);
    return () => clearInterval(timer);
  });
  function advance() {
    practice = undefined;
    top.focus({ preventScroll: true });
    top.scrollIntoView({ block: "nearest" });
  }
</script>

<div class="review">
  <div class="subhead">
    <h1>Daily review</h1>
    <p>
      Review Foundation concepts you’ve practiced. Missed questions return
      tomorrow, uncertain ones in two days. A correct answer extends the
      interval from three days up to 60. Your answers are self-assessed.
    </p>
  </div>
  <div class="review-summary">
    <label>
      Daily goal <select
        value={study.goal}
        onchange={(e) => setGoal(Number(e.currentTarget.value))}
      >
        {#each [1, 2, 3, 4, 5] as n}<option value={n}>{n}</option>{/each}
      </select>
    </label>
    <span>{plan.today} of {study.goal} today · {plan.due} due</span>
  </div>
  <section class="daily-card" tabindex="-1" bind:this={top}>
    {#if failed}<button onclick={load}>Could not load questions. Retry</button>
    {:else if !checks.length}Loading questions…
    {:else if current}
      {#if practice}<button
          class="plain"
          onclick={() => (practice = undefined)}
        >
          ← Daily questions
        </button>
      {:else if plan.starter}<p>
          Try a question from the first mini-project. Complete Foundation
          exercises or rate a knowledge check to personalize this list.
        </p>{/if}
      <a class="plain" href={"#" + current.check.exercise}>
        {current.check.code} · Open exercise ↗
      </a>
      <h2>{current.check.title}</h2>
      {#key current.id}
        <Question
          check={current.check}
          number={current.number}
          history={study.history}
          {rate}
          {advance}
          daily={!practice}
        />
      {/key}
    {:else}
      <h2>
        {plan.today >= study.goal ? "Daily goal reached" : "You’re caught up"}
      </h2>
      <p>
        {plan.today >= study.goal
          ? "Your next session starts tomorrow. You can still practice below."
          : "Come back tomorrow or complete another Foundation exercise to add new topics."}
      </p>
      <a class="plain" href="#roadmap">Return to roadmap →</a>
    {/if}
  </section>
  <h2>Needs practice</h2>
  {#if plan.trouble.length}
    <p>
      Practice these anytime. Extra practice won’t count against tomorrow’s
      goal.
    </p>
    {#each plan.trouble as card}
      {@const h = study.history[card.id]}
      <button
        class="retry-card"
        onclick={() => {
          practice = card;
          top.scrollIntoView();
          top.focus();
        }}
      >
        <span>{card.check.code} · {card.check.title} · Q{card.number + 1}</span>
        <small>
          {h.last + h.interval <= day
            ? "Due"
            : "In " + (h.last + h.interval - day) + "d"} · {h.misses} difficult {h.misses ===
          1
            ? "attempt"
            : "attempts"}
        </small>
      </button>
    {/each}
  {:else}<p>
      Questions you mark “Missed it” or “Unsure” will appear here.
    </p>{/if}
</div>
