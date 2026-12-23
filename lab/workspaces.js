import { accountSync, resultOf } from "./sync.js";
// Each exercise has a stable curriculum ID, even if its title or position changes.
// Save source edits separately from the file tree so typing never copies uploads.
export const starters = {
  rs: "fn main() {\n    \n}\n",
  c: "#include <stdio.h>\n\nint main(void) {\n    \n    return 0;\n}\n",
  cpp: "#include <iostream>\n\nint main() {\n    \n    return 0;\n}\n",
  zig: 'const std = @import("std");\n\npub fn main() void {\n    \n}\n',
};

const stores = ["programs", "files", "completed", "notes", "study"];

// Only fetch the manual on first use. Keep its compressed bytes separately
// from user files so a browser can evict or replace the reference safely.
const manualAsset = "/_astro/oser-man-6-21-r3.js";
let manual;
async function loadManual() {
  const cache = await globalThis.caches?.open("oser-manual").catch(() => null);
  let response = await cache?.match(manualAsset).catch(() => null);
  if (!response) {
    const { default: packed } = await import(/* @vite-ignore */ manualAsset);
    const bytes = Uint8Array.from(atob(packed), (c) => c.charCodeAt(0));
    response = new Response(bytes);
    await cache?.put(manualAsset, response.clone()).catch(() => {});
  }
  const stream = response.body.pipeThrough(new DecompressionStream("gzip"));
  const [index, pages] = await new Response(stream).json();
  // Both :Man and inline links use this index. An exact section takes
  // priority over a subsection such as timespec(3type) for timespec(3).
  const entries = new Map();
  for (const [path, target] of Object.entries(index)) {
    const dot = path.lastIndexOf(".");
    const title = path.slice(0, dot) + "(" + path.slice(dot + 1) + ")";
    const entry = { title, text: pages[target] };
    entries.set(path, entry);
    const section = path.replace(/(\.\d)[a-z]+$/, "$1");
    if (!entries.has(section)) entries.set(section, entry);
  }
  return { entries, credits: pages.credits };
}

// Keep the original spelling in the text, including section suffixes.
// Omit unresolved references and aliases of the page already on screen.
function manualLinks(page, entries) {
  const links = [];
  for (const match of page.text.matchAll(/([\w.+:-]+|\[)\(([1-8][a-z]*)\)/g)) {
    const other = entries.get(match[1] + "." + match[2]);
    if (other && other.text !== page.text)
      links.push({ index: match.index, reference: match[0] });
  }
  return links;
}

function manualIndex() {
  manual ??= loadManual().catch((error) => {
    manual = null;
    throw error;
  });
  return manual;
}

export async function manualTitles() {
  const { entries } = await manualIndex();
  return [...new Set([...entries.values()].map((entry) => entry.title))].sort();
}

export async function manualPage(name, section) {
  const { entries, credits } = await manualIndex();
  if (name === "credits" && !section)
    return { title: "Manual credits", text: credits, links: [] };
  // For C symbols prefer the library API (exit, readdir) over the raw
  // system call, and both over commands such as printf(1).
  for (const part of section
    ? [section]
    : ["3", "2", "1", "7", "5", "4", "8"]) {
    const entry = entries.get(name + "." + part);
    if (entry)
      return {
        title: entry.title,
        text: entry.text,
        links: manualLinks(entry, entries),
      };
  }
}

function openDatabase(userId) {
  const open = indexedDB.open(
    "oser-workspaces" + (userId ? ":" + userId : ""),
    3,
  );
  open.onupgradeneeded = () => {
    for (const name of userId ? [...stores, "revisions"] : stores)
      if (!open.result.objectStoreNames.contains(name))
        open.result.createObjectStore(name);
  };
  return resultOf(open);
}

// Guest data remains separate unless the user explicitly chooses to copy it.
// Use version zero for imports so existing account work triggers a conflict.
async function importGuest(db, sync) {
  const guest = await openDatabase("");
  try {
    for (const name of stores) {
      const src = guest.transaction(name).objectStore(name);
      const [keys, values] = await Promise.all([
        resultOf(src.getAllKeys()),
        resultOf(src.getAll()),
      ]);
      if (!keys.length) continue;
      const tx = db.transaction([name, "revisions"], "readwrite");
      const imported = new Promise((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onabort = () => reject(tx.error);
      });
      for (const [index, id] of keys.entries()) {
        const item = name + ":" + id;
        const req = tx.objectStore("revisions").get(item);
        req.onsuccess = () => {
          if (req.result) return;
          tx.objectStore(name).put(values[index], id);
          sync.write(tx, item);
        };
      }
      await imported;
    }
  } finally {
    guest.close();
  }
}

/** @param {(status:{state:string;message:string;conflict?:string})=>void} onStatus */
export async function openWorkspaces(
  onStatus = () => {},
  userId = "",
  copyGuest = false,
) {
  let sync;
  const memory = new Map();
  let db,
    warning = false,
    pending = 0;
  function update() {
    const state = warning ? "failed" : pending ? "saving" : "ready";
    const message = warning
      ? "Changes in this tab only"
      : pending
        ? "Saving…"
        : "Saved in this browser";
    if (!sync || warning) onStatus({ state, message });
  }
  function failed() {
    warning = true;
    update();
  }
  const study = new Map();
  let onStudy;
  function receiveStudy(record) {
    study.set(record.id, record);
    onStudy?.(record);
  }
  let completed = [],
    notes = [];
  try {
    db = await openDatabase(userId);
    if (userId) {
      sync = accountSync(
        db,
        userId,
        (status) => {
          if (!warning) onStatus(status);
        },
        receiveStudy,
      );
      if (copyGuest) await importGuest(db, sync);
      await sync.start();
    }
    db.onversionchange = () => db.close();
    for (const record of await resultOf(
      db.transaction("study").objectStore("study").getAll(),
    ))
      receiveStudy(record);
    completed = await resultOf(
      db.transaction("completed").objectStore("completed").getAllKeys(),
    );
    notes = await resultOf(
      db.transaction("notes").objectStore("notes").getAll(),
    );
  } catch {
    failed();
  }

  async function read(name, id) {
    const key = name + ":" + id;
    if (memory.has(key)) return memory.get(key).value;
    if (!db) return;
    try {
      return await resultOf(db.transaction(name).objectStore(name).get(id));
    } catch {
      failed();
    }
  }
  function write(name, id, value) {
    const key = name + ":" + id;
    // Enqueue immediately, including on pagehide. Keep a fallback snapshot if
    // browser storage is unavailable or a write exceeds the available quota.
    const entry = { value };
    memory.set(key, entry);
    if (!db) return;
    pending++;
    update();
    function finish(ok) {
      pending--;
      if (ok && memory.get(key) === entry) memory.delete(key);
      if (!ok) failed();
      update();
    }
    try {
      const tx = db.transaction(sync ? [name, "revisions"] : name, "readwrite");
      sync?.write(tx, key);
      const store = tx.objectStore(name);
      if (value === undefined) store.delete(id);
      else store.put(value, id);
      tx.oncomplete = () => {
        finish(true);
        sync?.schedule(key === "study:resume" || key === "study:recent");
      };
      tx.onabort = () => finish(false);
    } catch {
      finish(false);
    }
  }
  update();
  return {
    userId,
    close: () => {
      sync?.close();
      db?.close();
    },
    flush: async () => !warning && (!sync || (await sync.flush())),
    refresh: async () => !warning && (!sync || (await sync.flush(true))),
    study,
    watchStudy(callback) {
      onStudy = callback;
    },
    saveStudy(record) {
      receiveStudy(record);
      write("study", record.id, record);
    },
    resolve: (item, local) => sync?.resolve(item, local),
    completed: new Set(completed),
    notes: new Map(notes.map((note) => [note.id, note])),
    async refreshNotes() {
      if (!db || warning) return;
      try {
        const persisted = await resultOf(
          db.transaction("notes").objectStore("notes").getAll(),
        );
        if (!pending)
          this.notes = new Map(persisted.map((note) => [note.id, note]));
      } catch {
        failed();
      }
    },
    saveNote(id, note) {
      if (note) this.notes.set(id, note);
      else this.notes.delete(id);
      write("notes", id, note);
    },
    async load(id) {
      const [program, files] = await Promise.all([
        read("programs", id),
        read("files", id),
      ]);
      return { program, files: files ?? [] };
    },
    saveProgram: (id, value) => write("programs", id, value),
    saveFiles: (id, tree) => write("files", id, tree.length ? tree : undefined),
    complete: (id, done) => write("completed", id, done || undefined),
  };
}
