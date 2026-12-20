<script lang="ts">
  import type { Snippet } from "svelte";
  import {
    ArrowLeft,
    ArrowUp,
    BookOpen,
    ChevronDown,
    ClipboardList,
    Copy,
    FolderOpen,
    Monitor,
    ScanLine,
    SquareTerminal,
  } from "@lucide/svelte";
  import type { Project, Build } from "../lib/roadmap";
  import Quiz from "./Quiz.svelte";
  import Comments from "./Comments.svelte";
  import type { Check as QuizData, History, Rating } from "../lib/review";
  import type { User } from "../lib/api";
  import BuildList from "./BuildList.svelte";
  import { required } from "../lib/progress";
  import { groupReading, lessonSections } from "../lib/reader";

  let {
    project,
    build,
    done,
    lesson,
    overview,
    error,
    retry,
    tools,
    finish,
    prerequisites,
    copyCode,
    copied,
    checks = [],
    history = {},
    rate,
    user = null,
    signIn,
  }: {
    project: Project;
    build: Build;
    done: string[];
    lesson: string;
    overview: string;
    error: boolean;
    retry: () => void;
    tools: Snippet;
    finish: Snippet;
    prerequisites: Snippet;
    copyCode: () => void;
    copied: boolean;
    checks?: QuizData[];
    history?: History;
    rate?: (id: string, r: Rating, daily: boolean) => void;
    user?: User | null;
    signIn?: () => void;
  } = $props();

  const builds = $derived(project.builds);
  const needed = $derived(required(builds));
  const complete = $derived(needed.filter((b) => done.includes(b.id)).length);
  const sections = $derived(lessonSections(lesson));
  const titles = $derived([
    "Description",
    sections?.outputTitle,
    "Concepts to learn",
    "Scope",
  ]);
  const items = $derived(
    sections?.concepts
      .split("<li>")
      .slice(1)
      .map((x) => x.split("</li>")[0]) ?? [],
  );
  let expanded = $state(false);
  let article: HTMLElement;
  function revealCurrent(explorer: HTMLElement) {
    const step = explorer.querySelector<HTMLElement>('[aria-current="step"]');
    if (!step || !explorer.clientHeight) return;
    const bottom = step.offsetTop + step.offsetHeight;
    const available = Math.min(
      explorer.clientHeight,
      window.innerHeight - explorer.getBoundingClientRect().top,
    );
    if (bottom > available) explorer.scrollTop = bottom - available + 20;
  }
  let selected = $state(0);
  function jumpTo(index: number) {
    const node = article.querySelectorAll<HTMLElement>(".part")[index];
    node?.focus({ preventScroll: true });
    node?.scrollIntoView({ block: "start" });
  }
  function trackSection() {
    if (!article || !sections) return;
    const nodes = Array.from(article.querySelectorAll(".part"));
    const atEnd =
      window.scrollY + window.innerHeight >=
      document.documentElement.scrollHeight - 2;
    selected = atEnd
      ? nodes.length - 1
      : Math.max(
          0,
          nodes.findLastIndex((n) => n.getBoundingClientRect().top < 140),
        );
  }
</script>

<svelte:window onscroll={trackSection} />

{#snippet progress()}
  <div class="build-progress">
    <div><span>Required exercises</span><b>{complete}/{needed.length}</b></div>
    <div class="segments" aria-hidden="true">
      {#each needed as part}
        <i class:filled={done.includes(part.id)}></i>
      {/each}
    </div>
  </div>
{/snippet}

{#snippet overviewButton()}
  <button
    class="overview-toggle"
    aria-expanded={expanded}
    aria-controls="project-info"
    onclick={() => (expanded = !expanded)}
  >
    <FolderOpen size={17} />Project overview<ChevronDown size={16} />
  </button>
{/snippet}
{#snippet projectInfo()}
  <section id="project-info" hidden={!expanded}>
    <div>
      <small>Project {project.code}</small>
      <h2>{project.name}</h2>
      <div class="prose project-notes">{@html overview}</div>
    </div>
  </section>
{/snippet}
{#snippet jump()}
  <select
    class="build-jump"
    aria-label="Jump to an exercise in this project"
    value={build.id}
    onchange={(e) => (location.hash = e.currentTarget.value)}
  >
    {#each builds as item}
      <option value={item.id}>
        {done.includes(item.id) ? "✓ " : ""}{item.code} · {item.title}
      </option>
    {/each}
  </select>
{/snippet}

{#snippet heading(index: number)}
  {@const Icon = [ClipboardList, SquareTerminal, BookOpen, ScanLine][index]}
  <h2>
    <Icon size={18} aria-hidden="true" />
    {titles[index]}
  </h2>
{/snippet}
{#snippet content()}
  {#if error}
    <p role="alert">
      Could not load this exercise. <button onclick={retry}>Retry</button>
    </p>
  {:else if !lesson}
    <p role="status">Loading exercise…</p>
  {:else if sections}
    <div class="parts prose">
      <section class="part description" tabindex="-1">
        {@render heading(0)}
        {@html sections.description}
      </section>
      <section class="part output" tabindex="-1">
        <div class="output-title">
          {@render heading(1)}
          {#if sections.output.includes("<pre>")}
            <button class="copy" onclick={copyCode}>
              <Copy size={14} />{copied ? "Copied" : "Copy example"}
            </button>
          {/if}
        </div>
        {@html sections.output}
      </section>
      <section class="part concepts" tabindex="-1">
        {@render heading(2)}
        {#if checks.length && checks.length === items.length && rate}
          <ol>
            {#each items as item, i}
              <li>
                {@html groupReading(item)}<Quiz
                  check={checks[i]}
                  {history}
                  {rate}
                />
              </li>
            {/each}
          </ol>
        {:else}{@html groupReading(sections.concepts)}{/if}
      </section>
      <section class="part scope" tabindex="-1">
        {@render heading(3)}
        <p>{@html sections.scope}</p>
      </section>
    </div>
  {:else}
    <div class="prose">{@html lesson}</div>
  {/if}
{/snippet}

<div class="study">
  <div class="explorer" {@attach revealCurrent}>
    <a class="back" href="#roadmap"><ArrowLeft size={16} />Roadmap</a>
    <div class="eyebrow"><FolderOpen size={15} /> Project {project.code}</div>
    <h2>{project.name}</h2>
    {@render progress()}
    <BuildList {builds} {done} current={build.id} />
  </div>
  <article class="lesson" tabindex="-1" bind:this={article}>
    <div class="compact-nav">
      <a href="#roadmap" class="back">
        <ArrowLeft size={16} />{project.code} / {project.name}
      </a>
      {@render progress()}
      {@render jump()}
    </div>
    <div class="lesson-tools">
      <div class="eyebrow">
        <b>
          {build.id === builds.at(-1)?.id
            ? "Final project · " + project.code
            : "Mini-project " + build.code}
        </b>
        {#if build.optional}<span>
            Optional
          </span>{:else if done.includes(build.id)}<span>Completed</span>{/if}
      </div>
      {@render tools()}
    </div>
    <h1>{build.title.replace(/ · Optional$/, "")}</h1>
    <div class="lesson-meta">
      <p class="platform"><Monitor size={16} />{build.platform}</p>
      {@render overviewButton()}
    </div>
    {@render prerequisites()}
    {@render projectInfo()}
    {@render content()}
    {#if lesson}
      <div class="lesson-end">{@render finish()}</div>
      {#if signIn}{#key user?.id}<Comments
            id={build.id}
            {user}
            {signIn}
          />{/key}{/if}
    {/if}
  </article>
  {#if lesson}
    <div class="context" role="region" aria-label="Lesson navigation">
      {#if sections}
        <div class="eyebrow">On this page</div>
        {#each titles as title, i}
          <button
            class="section-link"
            aria-current={selected === i ? "location" : undefined}
            onclick={() => jumpTo(i)}
          >
            {title}
          </button>
        {/each}
      {/if}
      <button
        class="comments-link plain"
        onclick={() => article.querySelector(".discussion")?.scrollIntoView()}
      >
        Comments ↓
      </button>
      {@render finish()}
      <button
        class="to-top"
        onclick={() => {
          article.focus({ preventScroll: true });
          window.scrollTo(0, 0);
        }}
      >
        <ArrowUp size={14} />Back to top
      </button>
    </div>
  {/if}
</div>
