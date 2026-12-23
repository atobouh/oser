<script>
  import { onMount, untrack, tick } from "svelte";
  import Icon from "./Icon.svelte";
  import { locatePage, citationPage } from "./books.js";
  import {
    contents,
    destinationPage,
    printedLabel,
    resolveCitation,
    scanFrontMatter,
    sectionNumber,
  } from "./bookNavigation.js";

  let { session, shelf, request, consumed } = $props();
  const key = untrack(() => session.key);
  const lifecycle = new AbortController();
  const { signal } = lifecycle;
  let container, pages, pageInput, root;
  let findInput = $state();
  let documentPDF,
    saveTimer,
    navigation = 0;
  let viewer = $state.raw();
  let page = $state(1),
    total = $state(0),
    scale = $state(1);
  let labels = $state.raw(null),
    outline = $state.raw([]);
  let first = $state(null),
    detected = $state(null);
  let printed = $derived(printedLabel(page, labels, first ?? detected));
  let dark = $state(false),
    expanded = $state(false);
  let indexed = $state(false);
  let panel = $state(""),
    toc = $state(false),
    filter = $state("");
  let term = $state(""),
    matches = $state("");
  let known = $state(),
    jump = $state();
  let notice = $state(""),
    error = $state(""),
    current = $state("");
  let history = $state([]);

  function changed(number) {
    page = session.page = number;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 350);
  }
  function save() {
    if (!session.discard && session.page) void shelf.remember(key, session.page).catch(() => {});
  }
  onMount(() => {
    root = container.closest("#bookView");
    dark = document.documentElement.dataset.theme !== "light";
    try {
      const saved = localStorage.getItem("oser:book-theme");
      if (saved) dark = saved === "dark";
    } catch {}
    void start();
    return () => {
      navigation++;
      clearTimeout(saveTimer);
      if (root.hasAttribute("popover")) {
        root.hidePopover();
        root.removeAttribute("popover");
      }
      if (viewer) save();
      lifecycle.abort();
      void documentPDF?.loadingTask.destroy();
    };
  });

  async function start() {
    let doc = session.prepared;
    session.prepared = undefined;
    try {
      const library = await import("./pdf.js");
      if (!doc) doc = await library.openDocument(await shelf.file(key));
      if (signal.aborted) return void doc.loadingTask.destroy();
      documentPDF = doc;
      total = doc.numPages;
      const restore = session.page ?? (await shelf.position(key));
      const [numbers, nodes, setting] = await Promise.all([
        doc.getPageLabels().catch(() => null),
        doc.getOutline().catch(() => null),
        shelf.first(key),
      ]);
      if (signal.aborted) return;
      first = setting ?? null;
      labels = numbers;
      outline = contents(nodes);
      const view = await library.mountViewer(doc, container, pages, signal, {
        page: changed,
        scale: (value) => (scale = value),
        matches: ({ current, total }, pending) => {
          matches = pending ? "Finding…" : total ? current + " / " + total : "No matches";
        },
        error: () => (notice = "Couldn’t draw this page. Try the next page."),
      });
      if (signal.aborted) return;
      view.scale(session.zoom);
      const startPage = Math.min(total, restore || 1);
      view.go(startPage);
      changed(startPage);
      viewer = view;
      // Only inspect front matter when a publisher has omitted navigation.
      const numbered = labels?.some((label, i) => label !== String(i + 1));
      if (!outline.length || !numbered) {
        session.scan ??= await scanFrontMatter(doc, signal).catch(() => null);
        if (signal.aborted || !session.scan) return;
        detected = numbered ? null : session.scan.first;
        if (!outline.length) outline = session.scan.rows;
      }
    } catch {
      if (!signal.aborted) error = "Couldn’t open this PDF. Try replacing it in Books.";
    } finally {
      if (!signal.aborted) indexed = true;
    }
  }
  $effect(() => {
    const intent = request;
    if (intent?.key !== key || !viewer) return;
    // Don't make a known bookmark wait for the front matter scan.
    if (!indexed && first == null) {
      const section = sectionNumber(intent.locator);
      const bookmark =
        section && outline.some((row) => row.dest && sectionNumber(row.title) === section);
      if (!bookmark && !labels?.some((label, i) => label !== String(i + 1))) return;
    }
    untrack(() => {
      consumed();
      void follow(intent.locator);
    });
  });

  function remember() {
    if (page !== history.at(-1)) history = [...history.slice(-29), page];
  }
  function go(value, push = false) {
    navigation++;
    if (!viewer) return;
    const target = Number(value);
    if (Number.isInteger(target) && target >= 1 && target <= total) {
      if (push && target !== page) remember();
      viewer.go(target);
      notice = "";
    }
    if (pageInput) pageInput.value = String(page);
  }
  async function follow(locator) {
    const id = ++navigation;
    const target = await resolveCitation(documentPDF, locator, {
      outline,
      labels,
      first,
      detected,
    });
    if (signal.aborted || id !== navigation) return;
    current = locator;
    panel = "";
    notice = "";
    if (!target) {
      notice = locator + " · No matching page found. Try Contents or Find.";
      toc = !!outline.length;
      return;
    }
    if (target.page !== page) remember();
    if (target.dest) await viewer.destination(target.dest);
    else go(target.page);
    if (target.method === "estimate")
      notice =
        locator + " · This PDF has no verified page numbers. Use Pages to match the printed copy.";
  }
  async function choose(row) {
    const id = ++navigation;
    const target = row.dest
      ? await destinationPage(documentPDF, row.dest)
      : locatePage(row.printed, labels, first ?? detected, total);
    if (signal.aborted || id !== navigation) return;
    if (!target) {
      notice = "That entry has no page destination.";
      return;
    }
    if (target !== page) remember();
    if (root.clientWidth < 660) toc = false;
    await tick();
    notice = "";
    if (row.dest) await viewer.destination(row.dest);
    else go(target);
    container.focus({ preventScroll: true });
  }
  function zoom(value) {
    session.zoom = value;
    viewer.scale(value);
  }
  async function fullScreen() {
    if (document.fullscreenElement === root) return document.exitFullscreen();
    if (!expanded && document.fullscreenEnabled) {
      try {
        await root.requestFullscreen();
        return;
      } catch {}
    }
    // iOS browsers without the Fullscreen API can still use the top layer.
    if (expanded) {
      root.hidePopover();
      root.removeAttribute("popover");
    } else {
      root.setAttribute("popover", "manual");
      root.showPopover();
    }
    expanded = !expanded;
    container.focus();
  }
  function theme() {
    dark = !dark;
    try {
      localStorage.setItem("oser:book-theme", dark ? "dark" : "light");
    } catch {}
  }
  function find(again = false, previous = false) {
    matches = "";
    viewer.find(term.trim(), again, previous);
  }
  function tools(name) {
    if (panel === "find") viewer.find("");
    panel = panel === name ? "" : name;
    if (panel === "find") {
      void tick().then(() => {
        findInput?.focus();
        findInput?.select();
      });
      if (term) find();
    } else if (panel === "pages") {
      known = Number(printed) || undefined;
      jump = citationPage(current) ?? undefined;
    }
  }
  async function calibrate(reset = false) {
    const offset = reset ? null : page - known + 1;
    try {
      await shelf.calibrate(key, offset);
      if (signal.aborted) return;
      first = offset;
      panel = "";
      if (current && citationPage(current)) await follow(current);
      else
        notice = reset
          ? "Automatic page numbering restored."
          : "Saved the printed numbering for this copy.";
    } catch {
      notice = "Couldn’t save page numbering.";
    }
  }
  function jumpPrinted() {
    const target = locatePage(jump, labels, first ?? detected, total);
    if (!target) {
      notice = "Printed page outside this copy.";
      return;
    }
    go(target, true);
    panel = "";
  }
  function keys(e) {
    if (!viewer || !root?.contains(e.target)) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") {
      e.preventDefault();
      if (panel === "find") {
        findInput?.focus();
        findInput?.select();
      } else tools("find");
    } else if (e.key === "Escape" && (panel || toc)) {
      if (panel) tools("");
      else toc = false;
      container.focus();
    } else if (e.key === "Escape" && root.hasAttribute("popover")) {
      void fullScreen();
    } else if (
      !e.target.closest("button, input, a, select") &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey
    ) {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        go(page + (e.key === "ArrowLeft" ? -1 : 1));
      }
    }
  }
</script>

<svelte:window onpagehide={save} onkeydown={keys} />
<svelte:document onfullscreenchange={() => (expanded = document.fullscreenElement === root)} />
<div class="bookBar">
  <button
    class="contentsToggle"
    title="Table of contents"
    aria-label="Table of contents"
    aria-expanded={toc}
    disabled={!viewer}
    onclick={() => (toc = !toc)}
  >
    <Icon name="directory" /><span>Contents</span>
  </button>
  <button
    title="Find in book (Ctrl/⌘ F)"
    aria-label="Find in book"
    aria-pressed={panel === "find"}
    disabled={!viewer}
    onclick={() => tools("find")}
  >
    <Icon name="search" />
  </button>
  <div class="paging">
    <button
      title="Previous page"
      aria-label="Previous PDF page"
      disabled={!viewer || page <= 1}
      onclick={() => go(page - 1)}
    >
      <Icon name="left" />
    </button>
    <form
      onsubmit={(e) => {
        e.preventDefault();
        go(pageInput.value, true);
        pageInput.blur();
      }}
    >
      <input
        aria-label="PDF page"
        title="PDF page"
        inputmode="numeric"
        bind:this={pageInput}
        value={page}
        disabled={!viewer}
        onfocus={(e) => e.currentTarget.select()}
        onchange={() => go(pageInput.value, true)}
      />
      <span>/ {total || "…"}</span>
    </form>
    <button
      title="Next page"
      aria-label="Next PDF page"
      disabled={!viewer || page >= total}
      onclick={() => go(page + 1)}
    >
      <Icon name="right" />
    </button>
  </div>
  <button
    aria-label="Page numbering"
    title="Jump to a printed page or adjust numbering"
    aria-pressed={panel === "pages"}
    class="mapping"
    disabled={!viewer}
    onclick={() => tools("pages")}
  >
    {printed ? "Printed " + printed : "Pages"}
  </button>
  <div class="zoom">
    <button
      title="Zoom out"
      aria-label="Zoom out"
      disabled={!viewer || scale <= 0.25}
      onclick={() => zoom(Math.max(0.25, scale / 1.2))}
    >
      −
    </button>
    <button
      title="Fit width"
      aria-label="Fit width"
      disabled={!viewer}
      onclick={() => zoom("page-width")}
    >
      {Math.round(scale * 100)}%
    </button>
    <button
      title="Zoom in"
      aria-label="Zoom in"
      disabled={!viewer || scale >= 5}
      onclick={() => zoom(Math.min(5, scale * 1.2))}
    >
      +
    </button>
  </div>
  <button
    title={dark ? "Light pages" : "Dark pages"}
    aria-label="Dark pages"
    aria-pressed={dark}
    onclick={theme}
  >
    <Icon name={dark ? "sun" : "moon"} />
  </button>
  <button
    title={expanded ? "Exit full screen" : "Full screen"}
    aria-label="Full screen"
    aria-pressed={expanded}
    onclick={fullScreen}
  >
    <Icon name="expand" />
  </button>
</div>
{#if panel === "find"}
  <form
    class="tool find"
    onsubmit={(e) => {
      e.preventDefault();
      find(true);
    }}
  >
    <input
      type="search"
      aria-label="Find text in PDF"
      bind:this={findInput}
      placeholder="Find in book…"
      bind:value={term}
      oninput={(e) => {
        term = e.currentTarget.value;
        find();
      }}
      onkeydown={(e) => {
        if (e.key === "Enter" && e.shiftKey) {
          e.preventDefault();
          find(true, true);
        }
      }}
    />
    <span role="status">{(term && matches) || ""}</span>
    <button type="button" aria-label="Previous match" onclick={() => find(true, true)}>
      <Icon name="left" />
    </button>
    <button aria-label="Next match"><Icon name="right" /></button>
    <button type="button" aria-label="Close search" onclick={() => tools("")}>
      <Icon name="close" />
    </button>
  </form>
{:else if panel === "pages"}
  <div class="tool numbering">
    <form
      onsubmit={(e) => {
        e.preventDefault();
        jumpPrinted();
      }}
    >
      <label>Go to printed page <input type="number" min="1" required bind:value={jump} /></label>
      <button>Go</button>
    </form>
    <form
      onsubmit={(e) => {
        e.preventDefault();
        void calibrate();
      }}
    >
      <label>
        PDF page {page} is printed page <input type="number" min="1" required bind:value={known} />
      </label>
      <button>Set</button>
      {#if first != null}<button type="button" onclick={() => calibrate(true)}>Reset</button>{/if}
    </form>
    <button aria-label="Close page settings" onclick={() => tools("")}>
      <Icon name="close" />
    </button>
  </div>
{/if}
{#if notice}
  <div class="tool">
    <span role="status">{notice}</span><button aria-label="Dismiss" onclick={() => (notice = "")}>
      <Icon name="close" />
    </button>
  </div>
{/if}
<div class="body" class:dark>
  {#if toc}
    <aside aria-label="Book contents">
      <div class="heading">
        <strong>Contents</strong>
        <button aria-label="Close contents" onclick={() => (toc = false)}>
          <Icon name="close" />
        </button>
      </div>
      {#if outline.length}
        <input
          type="search"
          placeholder="Filter sections…"
          aria-label="Filter sections"
          bind:value={filter}
        />
        <div class="entries">
          {#each outline.filter((row) => row.title
              .toLowerCase()
              .includes(filter.toLowerCase().trim())) as row}
            <button
              style:padding-left={10 + Math.min(5, row.depth) * 12 + "px"}
              disabled={!row.dest && !row.printed}
              class:chapter={!row.depth}
              onclick={() => choose(row)}
            >
              {row.title}
              {#if row.printed}<span>{row.printed}</span>{/if}
            </button>
          {:else}<p>No matching sections.</p>{/each}
        </div>
      {:else if indexed}
        <p>No contents were found in this copy.</p>
        <button
          onclick={() => {
            toc = false;
            tools("find");
          }}
        >
          Search the book
        </button>
      {:else}<p>Looking for contents…</p>{/if}
    </aside>
  {/if}
  <div class="sheet">
    {#if error}<p role="alert">{error}</p>{:else if !viewer}<p role="status">
        Opening local PDF…
      </p>{/if}
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div class="pdfScroll" bind:this={container} tabindex="0" aria-label={session.name}>
      <div class="pdfViewer" bind:this={pages}></div>
    </div>
  </div>
</div>
{#if current || history.length}
  <div class="location">
    {#if history.length}
      <button onclick={() => go(history.pop())}>
        <Icon name="left" />Back to PDF {history.at(-1)}
      </button>
    {/if}
    {#if current}<button class="cite" title="Return to citation" onclick={() => follow(current)}>
        {key} · {current}
      </button>{/if}
  </div>
{/if}

<style>
  :global(#bookView[popover]) {
    width: 100%;
    height: 100%;
    max-width: none;
    max-height: none;
    margin: 0;
    padding: 0;
    border: 0;
    color: var(--text);
  }
  .bookBar,
  .tool,
  .location,
  .heading,
  .paging,
  .zoom,
  form,
  label {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .bookBar,
  .tool,
  .location {
    flex: none;
    gap: 3px;
    padding: 4px 7px;
    border-bottom: 1px solid var(--line);
    color: var(--soft);
    font:
      12px/1.4 system-ui,
      sans-serif;
    background: var(--bar);
  }
  .bookBar,
  .tool {
    flex-wrap: wrap;
  }
  button {
    font: inherit;
    height: 28px;
    min-width: 26px;
    padding: 0 6px;
    gap: 5px;
  }
  button[aria-expanded="true"],
  .bookBar button[aria-pressed="true"]:not([aria-label="Dark pages"]) {
    background: var(--warm);
    color: var(--accent-text);
  }
  button :global(svg) {
    width: 16px;
    height: 16px;
    flex: none;
  }
  .zoom,
  .paging {
    gap: 1px;
  }
  .zoom {
    margin-left: auto;
  }
  .paging {
    margin-left: auto;
    font-variant-numeric: tabular-nums;
  }
  .zoom button:first-child,
  .zoom button:last-child {
    font-size: 17px;
  }
  .mapping {
    color: var(--link);
  }
  input {
    font: 13px var(--mono);
    width: 50px;
    text-align: center;
    height: 26px;
    border: 1px solid var(--border);
    border-radius: 4px;
    color: var(--text);
    background: var(--base);
    padding: 2px;
    min-width: 0;
  }
  input[type="search"] {
    text-align: left;
    padding: 3px 7px;
    font:
      13px system-ui,
      sans-serif;
  }
  input[type="number"] {
    width: 60px;
  }
  .tool {
    gap: 6px;
  }
  .tool > span {
    flex: 1;
    min-width: 0;
  }
  .tool button {
    color: var(--link);
  }
  .numbering {
    justify-content: space-between;
    padding: 6px 10px;
  }
  .numbering form {
    flex-wrap: wrap;
  }
  .numbering label {
    flex-wrap: wrap;
  }
  .tool > button:last-child {
    color: var(--soft);
  }
  .find input {
    flex: 1;
    min-width: 65px;
  }
  .find span {
    flex: none;
    font-size: 11px;
  }
  .body {
    display: flex;
    position: relative;
    min-height: 0;
    flex: 1;
    background: var(--panel);
    font:
      13px/1.4 system-ui,
      sans-serif;
  }
  .sheet {
    min-width: 0;
    position: relative;
    flex: 1;
  }
  .pdfScroll {
    position: absolute;
    inset: 0;
    overflow: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    outline: none;
  }
  .pdfViewer {
    isolation: isolate;
  }
  .pdfViewer :global(.page) {
    box-sizing: content-box;
    background-color: white;
  }
  .pdfViewer :global(.canvasWrapper) {
    background: white;
    box-shadow: 0 1px 8px #0002;
  }
  .dark .pdfViewer :global(.canvasWrapper) {
    filter: invert(92%) hue-rotate(180deg);
  }
  .dark .pdfViewer :global(.page) {
    background-color: var(--base);
  }
  .body p {
    margin: 12px;
    color: var(--soft);
  }
  aside {
    display: flex;
    flex-direction: column;
    flex: none;
    width: clamp(195px, 31%, 310px);
    background: var(--bar);
    border-right: 1px solid var(--line);
    overflow: auto;
  }
  .heading {
    justify-content: space-between;
    margin: 4px 7px 4px 13px;
  }
  aside input {
    width: calc(100% - 20px);
    margin: 0 10px 8px;
    flex: none;
  }
  .entries {
    overflow: auto;
    flex: 1;
    padding: 4px 6px 14px;
    scrollbar-width: thin;
    border-top: 1px solid var(--line);
  }
  .entries button {
    width: 100%;
    height: auto;
    text-align: left;
    white-space: normal;
    overflow-wrap: anywhere;
    padding: 6px 8px;
    justify-content: space-between;
  }
  .entries button.chapter {
    color: var(--text);
    font-weight: 600;
    margin-top: 4px;
  }
  .entries button span {
    font: 11px var(--mono);
    color: var(--muted);
  }
  .location {
    border-top: 1px solid var(--line);
    border-bottom: 0;
    padding: 2px 8px;
    font-size: 11.5px;
  }
  .location button {
    height: 24px;
  }
  .location .cite {
    margin-left: auto;
    color: var(--accent-text);
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  @container book (width < 660px) {
    aside {
      position: absolute;
      inset: 0 auto 0 0;
      width: min(300px, 90%);
      z-index: 2;
      box-shadow: 5px 0 18px #0003;
    }
    .contentsToggle span {
      display: none;
    }
    .bookBar {
      gap: 1px;
      padding: 3px 4px;
    }
    .bookBar button {
      padding: 0 4px;
    }
    .paging input {
      width: 40px;
    }
  }
  @container book (width < 440px) {
    .bookBar {
      justify-content: space-between;
    }
    .bookBar button {
      padding: 0 2px;
      min-width: 23px;
    }
    .bookBar,
    .bookBar input {
      font-size: 11px;
    }
    .paging input {
      width: 33px;
    }
    .paging,
    .zoom {
      margin: 0;
    }
    .tool {
      gap: 3px;
    }
  }
</style>
