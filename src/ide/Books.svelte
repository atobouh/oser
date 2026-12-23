<script>
  import { onMount, untrack, tick } from "svelte";
  import { SvelteMap } from "svelte/reactivity";
  import BookReader from "./BookReader.svelte";
  let { studio } = $props();
  const shelf = untrack(() => studio.shelf);
  const sessions = new SvelteMap();
  let dialog, picker, reader;
  let selected = $state.raw();
  let saving = $state(false);
  let remove = $state(false);
  let error = $state("");
  let existing = $state("");
  let active = $derived(sessions.get(studio.bookTab));
  let request = $state.raw();
  let sequence = 0;
  const load = () => import("./pdf.js");

  onMount(() => {
    document.getElementById("editor").append(reader);
    return () => {
      sequence++;
      reader.remove();
    };
  });

  $effect(() => {
    const intent = studio.bookRequest;
    if (intent)
      untrack(() => {
        studio.bookRequest = undefined;
        void handle(intent);
      });
  });

  async function handle(intent) {
    const book = studio.books.get(intent.name);
    const current = { ...book, locator: intent.locator };
    const ticket = ++sequence;
    let file;
    error = "";
    try {
      file = await shelf.file(book.key);
    } catch {
      error = "Allow site storage to attach a PDF on this device.";
    }
    if (ticket !== sequence) return;
    if (!file || intent.manage) {
      selected = current;
      existing = file ? file.name || current.key + ".pdf" : "";
      remove = false;
      picker.value = "";
      dialog.showModal();
      return;
    }
    open(current);
  }

  function open(book, prepared) {
    studio.closeDialogs();
    if (studio.layout === "tabs") studio.showPanel("code");
    const session = sessions.get(book.key) || { ...book, prepared, zoom: "page-width" };
    sessions.set(book.key, session);
    request = book.locator ? { key: book.key, locator: book.locator } : undefined;
    studio.editor.openBook(book.key);
    void tick().then(() => reader.focus({ preventScroll: true }));
  }

  async function replace(file) {
    const previous = sessions.get(selected.key);
    if (previous) previous.discard = true;
    try {
      await shelf.replace(selected.key, file);
      sessions.delete(selected.key);
    } catch (error) {
      if (previous) previous.discard = false;
      throw error;
    }
  }

  async function attach(file) {
    if (!file || saving) return;
    saving = true;
    error = "";
    let document;
    try {
      const library = await load();
      document = await library.openDocument(file);
      await document.getPage(1);
      await replace(file);
      await studio.refreshBooks();
      dialog.close();
      open(selected, document);
      document = null;
    } catch (e) {
      error =
        e.name === "PasswordException"
          ? "Choose an unlocked copy of the PDF."
          : e.name === "QuotaExceededError"
            ? "Not enough browser storage. Free up space and try again."
            : "Couldn't open or store that PDF. Check the file and browser storage.";
    } finally {
      if (document) await document.loadingTask.destroy();
      saving = false;
      picker.value = "";
    }
  }

  async function detach() {
    saving = true;
    try {
      await replace(null);
      studio.editor.closeBook(selected.key);
      await studio.refreshBooks();
      dialog.close();
    } catch {
      error = "Couldn't remove this copy. Try again.";
    } finally {
      saving = false;
    }
  }
</script>

<dialog
  class="bookDialog"
  bind:this={dialog}
  aria-labelledby="bookName"
  oncancel={(e) => {
    if (saving) e.preventDefault();
  }}
>
  <h2 id="bookName">{selected?.name}</h2>
  <p>{selected?.edition}</p>
  {#if selected?.locator}<p>Reading · {selected.locator}</p>{/if}
  <p>
    Attach your own PDF. It stays in this browser on this device. Clearing site data removes the
    copy.
  </p>
  {#if existing}<p class="file">{existing}</p>{/if}
  <input
    hidden
    type="file"
    accept="application/pdf,.pdf"
    aria-label="Choose a PDF"
    bind:this={picker}
    onchange={() => attach(picker.files[0])}
  />
  {#if error}<p role="alert">{error}</p>{/if}
  <div class="actions">
    {#if remove}
      <button disabled={saving} onclick={() => (remove = false)}>Cancel</button>
      <button disabled={saving} onclick={detach}>Remove local copy</button>
    {:else}
      <button disabled={saving} onclick={() => dialog.close()}>Cancel</button>
      {#if existing}<button disabled={saving} onclick={() => (remove = true)}>Remove</button>{/if}
      <button class="primary" disabled={saving} onclick={() => picker.click()}>
        {saving ? "Opening…" : existing ? "Replace PDF" : "Choose PDF"}
      </button>
    {/if}
  </div>
</dialog>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<section
  id="bookView"
  aria-label="PDF reader"
  tabindex="0"
  bind:this={reader}
  hidden={!studio.bookTab}
>
  {#if active}
    {#key active}
      <BookReader session={active} {shelf} {request} consumed={() => (request = undefined)} />
    {/key}
  {/if}
</section>

<style>
  .bookDialog {
    width: min(420px, 92vw);
    margin: auto;
    background: var(--bar);
    color: var(--text);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 22px;
    box-shadow: 0 16px 64px #0005;
    font: 14px/1.5 system-ui;
  }
  .bookDialog::backdrop {
    background: #0008;
  }
  .bookDialog h2 {
    font-size: 17px;
    margin: 0;
  }
  .bookDialog p {
    color: var(--soft);
    margin: 8px 0 15px;
  }
  .file {
    overflow-wrap: anywhere;
  }
  .bookDialog .actions {
    display: flex;
    align-items: center;
    gap: 4px;
    flex-wrap: wrap;
  }
  .bookDialog .actions {
    justify-content: flex-end;
    margin-top: 15px;
  }
  .bookDialog button {
    padding: 6px 10px;
    border: 1px solid var(--border);
  }
  .bookDialog .primary {
    background: var(--accent-text);
    color: var(--base);
  }
  #bookView:not([hidden]) {
    display: flex;
  }
  #bookView {
    position: absolute;
    inset: 0;
    z-index: 4;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
    background: var(--base);
    outline: none;
  }
  #bookView {
    container: book / inline-size;
  }
</style>
