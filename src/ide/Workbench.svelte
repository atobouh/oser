<script lang="ts">
  import Books from "./Books.svelte";
  import Recents from "./Recents.svelte";
  import { flushSync, onMount } from "svelte";
  import { api, type User } from "../lib/api";
  import Account from "../components/Account.svelte";
  import Icon from "./Icon.svelte";
  import Editor from "./editor/Editor.svelte";
  import Icons from "./editor/Icons.svelte";
  import Reader from "./Reader.svelte";
  import Workshop from "./workshop/Workshop.svelte";
  import SidePane from "./workshop/SidePane.svelte";
  import Guided from "./Guided.svelte";
  import Projects from "./Projects.svelte";
  import ReadingDialogs from "./ReadingDialogs.svelte";
  import { preferences } from "./editor/preferences.js";
  import { openWorkspaces } from "../../lab/workspaces.js";
  import { Studio } from "./studio.svelte";
  import { loadCatalog, github, label } from "./catalog";

  const prefs = preferences();
  let light = $state(prefs.theme === "light");
  let themeTitle = $derived(light ? "Switch to dark theme" : "Switch to light theme");
  let s = $state<Studio>();
  let error = $state("");
  let user = $state.raw<User | null>();
  let unavailable = $state(false);
  let account = $state<ReturnType<typeof Account>>();
  let channel: BroadcastChannel | undefined;
  const status = $state({ state: "ready", message: "", conflict: "" });
  const ui = $state({
    language: { lang: "c", label: "C", select: () => {} },
  });
  let toggleTitle = $derived(s?.collapsed ? "Expand roadmap" : "Collapse roadmap");
  function theme() {
    prefs.theme = light ? "light" : "dark";
    document.documentElement.dataset.theme = prefs.theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", light ? "#f4f6f9" : "#17191e");
  }
  async function beforeLogout() {
    s?.flush();
    if (!s || (await s.storage.flush())) return true;
    return confirm("There are unsynced changes on this device. Sign out anyway?");
  }
  function changed(viewer: User | null, copyGuest = false) {
    s?.flush();
    if (viewer && copyGuest) sessionStorage.setItem("oser:copyGuest", viewer.id);
    channel?.postMessage("changed");
    switchAccount();
  }
  function switchAccount() {
    // Reopening a guest exercise on login would replace the account's last visit.
    if (s?.layout === "split" && (s.view === "lesson" || s.view === "quiz"))
      location.replace("/");
    else location.reload();
  }
  async function workspace() {
    try {
      user = (await api<{ user: User | null }>("me")).user;
    } catch {
      unavailable = true;
    }
    const copyGuest = !!user && sessionStorage.getItem("oser:copyGuest") === user.id;
    const storage = await openWorkspaces(
      (update) => Object.assign(status, update),
      user?.id,
      copyGuest,
    );
    if (copyGuest) sessionStorage.removeItem("oser:copyGuest");
    return storage;
  }
  async function resolve(local: boolean) {
    s?.flush();
    await s?.storage.resolve(status.conflict, local);
  }
  async function start() {
    const [catalog, storage, { startEditor }] = await Promise.all([
      loadCatalog(),
      workspace(),
      import("./editor/editor.js"),
    ]);
    const studio = new Studio(catalog, storage, status);
    const editor = await startEditor({
      editorPrefs: prefs,
      workspaces: storage,
      lessonApp: studio,
      render: (changes: Partial<typeof ui>) => flushSync(() => Object.assign(ui, changes)),
    });
    s = studio;
    await studio.start(editor);
  }

  onMount(() => {
    theme();
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel("ser:account");
      channel.onmessage = () => {
        s?.flush();
        switchAccount();
      };
    }
    void start().catch((reason) => {
      console.error(reason);
      error = "The IDE could not start. " + reason.message;
    });
    return () => {
      channel?.close();
      s?.storage.close();
    };
  });
</script>

<svelte:window
  onpopstate={(e) => s?.fromAddress(e)}
  onpagehide={() => {
    s?.flush();
    void s?.storage.flush();
  }}
  onpageshow={(e) => {
    if (e.persisted) location.reload();
  }}
/>
<svelte:document
  onclick={(e) => s?.click(e)}
  onvisibilitychange={() => {
    if (document.hidden) {
      s?.flush();
      void s?.storage.flush();
    }
  }}
/>
<Icons />
{#if s?.route}<Books studio={s} />{/if}
<div
  id="lab"
  class:roadmap-collapsed={s?.collapsed}
  data-mode={s?.layout || location.pathname.split("/")[1] || "split"}
  data-pane={s?.pane || "read"}
>
  <header class="labbar">
    <nav id="siteHead" aria-label="Site">
      <button id="brand" title="Open roadmap" aria-label="OSER roadmap" onclick={() => s?.map()}>
        ~oser/
      </button>
      <div id="siteSections">
        <button
          id="browse"
          aria-label="Browse roadmap"
          aria-expanded={s?.view === "projects" && !s?.collapsed}
          aria-controls={s?.layout === "split" ? "splitList" : "libraryDialog"}
          onclick={() => s?.layout === "split" ? s.toggle("projects") : s?.map()}
        >
          <Icon name="map" /><span>Browse roadmap</span><Icon name="down" />
        </button>
        {#if s?.route}
          <Recents studio={s} />
          <a id="openDocs" data-reader href={s.docsHref} title="Read this page without the editor">
            <Icon name="book" /> Docs
          </a>
        {/if}
      </div>
    </nav>
    <button
      id="roadmapToggle"
      aria-controls="reader"
      title={toggleTitle}
      aria-label={toggleTitle}
      aria-expanded={!s?.collapsed}
      onclick={() => s?.collapse(!s.collapsed)}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <use href="#i-panel" /><path d="m17 9-3 3 3 3" />
      </svg>
    </button>
    <div id="crumb">
      {#if s?.route}
        <button id="projectTitle" title="Project overview" onclick={() => s?.read(s.page.project)}>
          {s.project.label}
        </button>
        <Icon name="right" />
        <button
          id="lessonNo"
          title={s.layout === "split" ? "Current exercise" : "Choose an exercise"}
          onclick={() => (s?.layout === "split" ? s.open("lesson") : s?.map())}
        >
          {label(s.page)}
        </button>
      {/if}
    </div>
    <div id="topTools">
      <button
        id="paletteButton"
        title="Command palette (⌘ K / Ctrl+K · Space Space)"
        aria-label="Command palette"
        onclick={() => s?.openTool("palette")}
      >
        <Icon name="search" /><span>Search</span><kbd>⌘ K</kbd>
      </button>
      <a
        id="githubLink"
        aria-label="GitHub"
        title="GitHub"
        href={github}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Icon name="github" />
      </a>
      <div id="editorOptions">
        <button
          id="theme"
          title={themeTitle}
          aria-label={themeTitle}
          onclick={() => {
            light = !light;
            theme();
            prefs.save();
          }}
        >
          <Icon name={light ? "moon" : "sun"} />
        </button>
        <button
          id="openSettings"
          title="Editor settings"
          aria-label="Editor settings"
          aria-haspopup="dialog"
        >
          <Icon name="settings" />
        </button>
      </div>
      {#if user && s}
        <span class="syncLabel" role="status" title={status.message}>
          {status.state === "ready"
            ? "Synced"
            : status.state === "saving"
              ? "Syncing…"
              : "Sync paused"}
        </span>
      {/if}
      <div
        id="account"
        data-environment={location.hostname === "oser.cc"
          ? undefined
          : ["localhost", "127.0.0.1"].includes(location.hostname)
            ? "Local"
            : "Staging"}
      >
        {#if user !== undefined}<Account
            bind:this={account}
            {user}
            {changed}
            {beforeLogout}
            quickLogout
          />{/if}
      </div>
    </div>
  </header>
  <div id="studio">
    <aside id="outline" aria-label="Curriculum">
      {#if s?.route && s.layout === "tabs"}<Projects studio={s} />{/if}
    </aside>
    <div id="stage">
      <div id="panelTabs">
        <button
          data-pane="read"
          aria-pressed={s?.pane === "read"}
          onclick={() => s?.showPanel("read")}
        >
          <Icon name="lesson" />Lesson
        </button>
        <button
          data-pane="code"
          aria-pressed={s?.pane === "code"}
          onclick={() => s?.showPanel("code")}
        >
          <Icon name="terminal" />Editor
        </button>
        <button data-overview onclick={() => s?.read(s.page.project)}>
          <Icon name="book" /><span>Project overview</span>
        </button>
      </div>
      <div id="dock">
        {#if s?.route}<Reader studio={s} {user} {unavailable} signIn={() => account?.open()} />{/if}
        <!-- svelte-ignore a11y_no_noninteractive_tabindex (Resize using arrow keys.) -->
        <div
          id="lessonSplit"
          class="split vertical"
          role="separator"
          aria-label="Resize roadmap pane"
          aria-controls="reader"
          title="Drag to resize · Double-click to reset"
          aria-orientation="vertical"
          tabindex="0"
        ></div>
        {#if s?.route && s.layout === "guided"}<Guided studio={s} />{/if}
        <div id="bench">
          <div id="saveWarning" role="alert" hidden={!error && status.state !== "failed"}>
            {error || "Browser storage unavailable. Download your files before closing this tab."}
          </div>
          {#if user && ["conflict", "stale", "offline"].includes(status.state)}
            <div class="syncNotice" role="status">
              <span>{status.message}</span>
              {#if status.state === "conflict"}
                <button onclick={() => resolve(true)}>Keep this device</button>
                <button onclick={() => resolve(false)}>Use account version</button>
              {:else if status.state === "stale"}
                <button onclick={() => location.reload()}>Reload</button>
              {:else}
                <button onclick={() => s?.storage.flush()}>Retry</button>
              {/if}
            </div>
          {/if}
          <div id="backBuffer" hidden={!s?.example}>
            <span>Example · {s?.example}</span><button
              id="toExercise"
              onclick={() => {
                if (s && !s.editor.busy) s.editor.returnToExercise();
              }}
            >
              Return to exercise <Icon name="arrow" />
            </button>
          </div>
          <div id="editorDesk">
            <Editor studio={s} {ui} />
            <!-- svelte-ignore a11y_no_noninteractive_tabindex (Resize using arrow keys.) -->
            <div
              id="sideSplit"
              class="split vertical"
              role="separator"
              aria-label={"Resize " + (s?.side || "side") + " pane"}
              aria-controls="sidePane"
              title="Drag to resize · Double-click to reset"
              aria-orientation="vertical"
              tabindex="0"
              hidden={!s?.side}
            ></div>
            <aside id="sidePane" aria-label={s?.sideLabel} hidden={!s?.side}>
              {#if s?.route && s.side}<SidePane studio={s} />{/if}
            </aside>
          </div>
        </div>
      </div>
    </div>
  </div>
  {#if s?.route && s.paletteOpen}<Workshop studio={s} />{/if}
  {#if s?.route && s.layout !== "split"}<ReadingDialogs studio={s} />{/if}
</div>
