<script lang="ts">
  import { localDay } from "./review";
  import Quiz from "./Quiz.svelte";
  import Icon from "./Icon.svelte";
  import Footer from "./Footer.svelte";
  import Projects from "./Projects.svelte";
  import Comments from "../components/Comments.svelte";
  import { refs } from "./session.js";
  import { label } from "./catalog";
  import type { Studio } from "./studio.svelte";
  import type { User } from "../lib/api";

  let {
    studio: s,
    user,
    signIn,
    unavailable,
  }: {
    studio: Studio;
    user: User | null | undefined;
    signIn: () => void;
    unavailable: boolean;
  } = $props();
  let view = $derived(s.view);
  let day = $state(localDay());
  let due = $derived(s.practice.due(day));
  $effect(() => {
    if (view !== "projects") return;
    day = localDay();
    const timer = setInterval(() => day = localDay(), 30000);
    return () => clearInterval(timer);
  });
  let page = $derived(s.page);
  let linked = $derived(["lesson", "overview", "discussion", "quiz"].includes(view));
  let paper = $derived(s.catalog.pages[s.active]);
  let last = $derived(!s.neighbor(1));
  let discuss = $derived("https://oser.cc" + s.route + "#comments");
</script>

{#snippet breadcrumb()}
  <nav class="trail" aria-label="Curriculum location">
    {#if s.origin && s.catalog.pages[s.origin]}
      <button class="origin" onclick={() => history.back()}>
        ← Back to {s.origin === "/dsa/" ? "Data structures and algorithms" : s.catalog.pages[s.origin].title}
      </button>
    {/if}
    <button onclick={() => s.browseTrack()}>{s.track.name}</button>
    <span aria-hidden="true">›</span>
    <button onclick={() => s.open(page.project)}>{s.project.label}</button>
    <span aria-hidden="true">›</span>
    <span aria-current="page">{label(page)}{page.position !== "final" ? " of " + (s.project.lessons.length - 1) : ""}</span>
    {#if s.career}
      <span class="path">{s.career.name} · Step {s.career.steps.indexOf(s.route)+1} of {s.career.steps.length}</span>
    {/if}
  </nav>
{/snippet}

<article id="reader" aria-label="Roadmap and lessons" data-screen={view}>
  <nav id="siteTabs" aria-label="Current exercise" hidden={!linked}>
    <button id="lessonTab" aria-pressed={view === "lesson"} onclick={() => s.open("lesson")}>
      <Icon name="lesson" />Exercise
    </button>
    <button
      id="overviewTab"
      aria-pressed={view === "overview"}
      onclick={() => s.open(page.project)}
      title="Project overview"
    >
      <Icon name="book" />Overview
    </button>
    <button id="quizTab" aria-pressed={view === "quiz"} onclick={() => s.open("quiz")}>
      <Icon name="quiz" />Quiz
    </button>
    <button
      id="discussionTab"
      aria-pressed={view === "discussion"}
      onclick={() => s.open("discussion")}
    >
      <Icon name="talk" />Discussion
    </button>
  </nav>
  <div id="siteBack" class="refBar" hidden={linked}>
    <button id="sitePrevious" hidden={!s.canGoBack || view === "projects"} onclick={() => history.back()}>
      <Icon name="left" /> Back
    </button>
    {#if view === "projects"}
      <strong>Roadmap</strong>
      <button id="dailyReview" onclick={() => s.open("review")}
        title={due ? `Daily review · ${due} due` : "Daily review"}>
        <Icon name="quiz" /><span>Daily review</span>
        {#if due}<small aria-label={`${due} due`}>{due}</small>{/if}
      </button>
    {/if}
    <button id="returnLesson" title={s.catalog.pages[s.resume]?.title} disabled={s.resuming} onclick={() => s.continueExercise()}>
      {s.started ? "Continue" : "Start here"}<Icon name="right" />
    </button>
  </div>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex (Allow keyboard scrolling within this pane.) -->
  <div class="prose splitPage" tabindex="0" id="splitPaper" hidden={!paper}>
    {#if paper}
      {#if !(s.active in refs) && !paper.kind}<div class="eyebrow">Project overview</div>{/if}
      {@html paper.body}
      <Footer page={paper} title={s.catalog.home.title} />
    {/if}
  </div>
  <div id="splitQuiz" class="prose splitPage" hidden={view !== "quiz" && view !== "review"}>
    {#if view === "quiz" || view === "review"}
      {#key view + s.route}
        {#if view === "quiz"}{@render breadcrumb()}{/if}
        <Quiz studio={s} />
      {/key}
    {/if}
  </div>
  <div class="splitPage" id="splitList" hidden={view !== "projects"}>
    {#if s.hasProjects}{#key s.route}<Projects studio={s} />{/key}{/if}
  </div>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex (Allow keyboard scrolling within this pane.) -->
  <div class="prose splitPage" tabindex="0" id="splitThread" hidden={view !== "discussion"}>
    <div class="eyebrow" id="threadLabel">{label(page)} · Discussion</div>
    <h1 id="threadTitle">{page.title}</h1>
    <div id="comments" data-thread={s.hasDiscussion ? page.thread : undefined}>
      {#if unavailable}Comments are unavailable.
      {:else if s.hasDiscussion && user !== undefined}
        {#key page.thread + ":" + user?.id}<Comments id={page.thread} {user} {signIn} />{/key}
      {/if}
    </div>
    {#if ["localhost", "127.0.0.1"].includes(location.hostname)}<p class="localNote">
        Preview only. Accounts and comments stay on this computer and reset when the preview server
        restarts.
      </p>{/if}
  </div>
  <div class="readerbar">
    <button data-overview onclick={() => s.read(page.project)}>
      <Icon name="book" /><span>Project overview</span>
    </button>
    <a
      id="discuss"
      hidden={!!page.lang}
      href={discuss}
      target="_blank"
      rel="noopener noreferrer"
      title="Open exercise discussion on oser.cc"
    >
      <Icon name="talk" /> Discuss <Icon name="external" />
    </a>
  </div>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex (Allow keyboard scrolling within this pane.) -->
  <div id="reading" class="prose" tabindex="0">
    {#if s.layout === "split"}{@render breadcrumb()}{/if}
    {#if s.route === "/unix/echo/"}
      <details class="orientation">
        <summary>How to use this roadmap</summary>
        <p>New to systems programming? Start here. Build seven Unix commands in C, then combine them into one program. Each mini-project gives you a task, the concepts behind it and sources to read as you go.</p>
        <p><a href="/prerequisites/">Check prerequisites</a> · <a href="/toolchain/">Set up your tools</a></p>
      </details>
    {/if}
    {@html s.content.html}
    <div class="readerExtras">
      <button data-overview onclick={() => s.read(page.project)}>Project overview</button><a
        target="_blank"
        rel="noopener noreferrer"
        href={discuss}
      >
        Discuss on OSER ↗
      </a>
    </div>
    <button class="joinDiscussion" onclick={() => s.open("discussion")}>
      <Icon name="talk" /> Open discussion <Icon name="right" />
    </button>
    <Footer {page} title={s.catalog.home.title} />
  </div>
  <div id="lessonNav">
    <button
      id="prev"
      aria-label="Previous exercise"
      disabled={!s.neighbor(-1)}
      onclick={() => s.next(-1)}
    >
      <Icon name="left" />
    </button>
    <button
      id="complete"
      title={user ? "Sync completion to your account" : "Remember completion in this browser"}
      aria-pressed={s.done.has(s.route)}
      onclick={() => s.complete()}
    >
      <Icon name="check" /> <span>{s.done.has(s.route) ? "Completed" : "Mark complete"}</span>
    </button>
    <button id="next" onclick={() => s.next(1)}>
      {last ? "Roadmap" : s.career ? "Next step" : s.route === s.project.lessons.at(-1) ? "Next project" : "Next exercise"}
      <Icon name="arrow" />
    </button>
  </div>
</article>

<style>
  #siteBack #dailyReview {margin-left:auto; font-size:12px; gap:5px; padding-inline:6px;}
  #siteBack #dailyReview + button {margin-left:0;}
  #dailyReview small {font:600 11px/17px var(--mono); padding-inline:5px; border-radius:9px; color:var(--accent-text); background:var(--warm);}
  #siteBack {container:back / inline-size;}
  @container back (max-width:345px) {
    #dailyReview :global(svg), #returnLesson :global(svg) {display:none;}
    #siteBack #dailyReview, #siteBack #returnLesson {padding-inline:3px;}
  }
  @container back (max-width:270px) {
    #siteBack strong {display:none;}
    #siteBack #dailyReview {margin-left:0;}
    #siteBack #dailyReview + button {margin-left:auto;}
  }
  nav.trail {
    color:var(--muted); font-size:12.5px; line-height:1.6; margin:0 0 14px;
    overflow-wrap:anywhere;
  }
  .trail button {
    display:inline; color:var(--link); font:inherit; height:auto; min-width:0; padding:0;
    text-align:left; white-space:normal; border-radius:2px;
  }
  .trail button:hover {text-decoration:underline; text-underline-offset:3px; background:none}
  .trail span[aria-hidden] {padding:0 3px}
  .trail [aria-current] {color:var(--accent-text); white-space:nowrap}
  .trail .origin, .trail .path {display:block}
  .trail .origin {margin-bottom:7px}
</style>
