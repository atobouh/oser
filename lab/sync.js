// Each browser keeps its own durable outbox. Revisions belong to a single
// exercise and store, so editing a note never replaces a project directory.
export function encodeFiles(entries) {
  return entries.map(([name, value]) => {
    if (Array.isArray(value)) return [name, encodeFiles(value)];
    let text = "";
    for (let i = 0; i < value.length; i += 8192)
      text += String.fromCharCode(...value.subarray(i, i + 8192));
    return [name, btoa(text)];
  });
}
export function decodeFiles(entries) {
  return entries.map(([name, value]) => [
    name,
    Array.isArray(value)
      ? decodeFiles(value)
      : Uint8Array.from(atob(value), (c) => c.charCodeAt(0)),
  ]);
}

export function resultOf(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
function finished(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
  });
}
const message = (state, message, conflict = "") => ({
  state,
  message,
  conflict,
});
// A device can work offline on a different question in the same exercise.
// Keep independent ratings, and never let an older queued visit win on reconnect.
// One entry per exercise, even when two devices browse offline.
export function recentExercises(entries) {
  const newest = new Map();
  for (const item of entries) {
    const old = newest.get(item.exercise);
    if (!old || old.updated < item.updated) newest.set(item.exercise, item);
  }
  return [...newest.values()]
    .sort(
      (a, b) => b.updated - a.updated || a.exercise.localeCompare(b.exercise),
    )
    .slice(0, 5);
}

export function mergeStudy(local, remote) {
  if (local.id === "recent")
    return {
      id: "recent",
      cards: {},
      entries: recentExercises([...local.entries, ...remote.entries]),
    };
  if (!local.cards) return local.updated >= remote.updated ? local : remote;
  const cards = { ...remote.cards };
  for (const [id, card] of Object.entries(local.cards)) {
    if (!cards[id] || card.updated >= cards[id].updated) cards[id] = card;
  }
  return { id: local.id, cards };
}

export function accountSync(db, userId, onStatus, receiveStudy) {
  const versions = new Map();
  const conflicts = new Map();
  let timer,
    retryAt = 0,
    running,
    followUp = false,
    closed = false,
    stale = false,
    needsPull = true;
  const metadata = () =>
    resultOf(db.transaction("revisions").objectStore("revisions").getAll());
  const throttled = () => Error("Sync paused. Retrying shortly.");
  async function request(item = "", body) {
    if (Date.now() < retryAt) throw throttled();
    const json = body ? JSON.stringify({ userId, ...body }) : undefined;
    const response = await fetch(
      "/api/workspace" + (item ? "?item=" + encodeURIComponent(item) : ""),
      {
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
        ...(body
          ? {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: json,
              keepalive:
                document.hidden &&
                new TextEncoder().encode(json).length < 60000,
            }
          : {}),
      },
    );
    if (response.status === 401) throw Error("Sign in again to sync.");
    if (response.status === 413)
      throw Error(
        "Size limit reached for " +
          item.replace(":", " · ") +
          ". Saved locally.",
      );
    if (response.status === 429) {
      const seconds = Number(response.headers.get("Retry-After"));
      const delay = seconds > 0 && seconds <= 300 ? seconds : 60;
      // Keep edits in IndexedDB and spread retries out across active clients.
      retryAt = Math.max(
        retryAt,
        Date.now() + delay * 1000 + Math.random() * 2000,
      );
      throw throttled();
    }
    if (response.status === 400)
      throw Error(
        "Could not sync " + item.replace(":", " · ") + ". Saved locally.",
      );
    if (!response.ok && response.status !== 409)
      throw Error("Sync unavailable. Saved locally.");
    const data = await response.json();
    if (data.userId !== userId) throw Error("Account changed. Reload to sync.");
    return { ...data, conflict: response.status === 409 };
  }
  function write(tx, item) {
    const store = tx.objectStore("revisions");
    store.put(
      { item, version: versions.get(item) ?? 0, dirty: crypto.randomUUID() },
      item,
    );
  }
  async function install(item, { version, value }, discard = false) {
    const [kind, id] = item.split(":");
    const tx = db.transaction([kind, "revisions"], "readwrite");
    const revisions = tx.objectStore("revisions");
    const existing = await resultOf(revisions.get(item));
    const data = tx.objectStore(kind);
    if (!discard && (existing?.dirty || existing?.version >= version)) {
      // Another tab may already have installed the latest visit or rating.
      if (kind === "study" && !existing.dirty) {
        versions.set(item, existing.version);
        receiveStudy(await resultOf(data.get(id)));
      }
      return;
    }
    if (value === null) data.delete(id);
    else data.put(kind === "files" ? decodeFiles(value) : value, id);
    revisions.put({ item, version }, item);
    await finished(tx);
    versions.set(item, version);
    if (kind === "study") receiveStudy(value);
  }
  async function pull(startup) {
    const { items } = await request();
    const changes = items.filter(
      ({ item, version }) => version > (versions.get(item) ?? 0),
    );
    if (!startup) {
      stale = changes.some(
        ({ item }) => !item.startsWith("study:") && !conflicts.has(item),
      );
    }
    // Visits and quiz ratings update live. Files and notes can have active
    // editors, so only install those on startup and offer a reload otherwise.
    const dirty = new Set(
      (await metadata()).filter((r) => r.dirty).map((r) => r.item),
    );
    const queue = changes.filter(
      ({ item }) => !dirty.has(item) && (startup || item.startsWith("study:")),
    );
    async function download() {
      while (queue.length) {
        const { item } = queue.shift();
        await install(item, await request(item));
      }
    }
    const results = await Promise.allSettled(
      Array.from({ length: Math.min(4, queue.length) }, download),
    );
    for (const r of results) if (r.status === "rejected") throw r.reason;
  }
  async function push({ item, version, dirty }) {
    const [kind, id] = item.split(":");
    const value = await resultOf(
      db.transaction(kind).objectStore(kind).get(id),
    );
    const payload =
      value === undefined
        ? null
        : kind === "files"
          ? encodeFiles(value)
          : value;
    const server = await request(item, { version, value: payload });
    if (
      server.conflict &&
      JSON.stringify(server.value) !== JSON.stringify(payload)
    ) {
      if (kind === "study") {
        const tx = db.transaction(["study", "revisions"], "readwrite");
        const store = tx.objectStore("revisions");
        const current = await resultOf(store.get(item));
        if (current?.version !== version) return;
        const data = tx.objectStore("study");
        const merged = mergeStudy(await resultOf(data.get(id)), server.value);
        data.put(merged, id);
        versions.set(item, server.version);
        if (JSON.stringify(merged) === JSON.stringify(server.value))
          store.put({ item, version: server.version }, item);
        else {
          write(tx, item);
          followUp = true;
        }
        await finished(tx);
        receiveStudy(merged);
        return;
      }
      conflicts.set(item, server);
      return;
    }
    // An edit may arrive during the network request. Advance its base version
    // but leave it queued, even if the previous request succeeded.
    const tx = db.transaction("revisions", "readwrite");
    const store = tx.objectStore("revisions");
    const current = await resultOf(store.get(item));
    if (current?.version === version) {
      current.version = server.version;
      if (current.dirty === dirty) delete current.dirty;
      else followUp = true;
      store.put(current, item);
      versions.set(item, server.version);
    }
    await finished(tx);
  }
  async function run(check) {
    let problem;
    do {
      followUp = false;
      for (const record of await metadata()) {
        if (!record.dirty || conflicts.has(record.item)) continue;
        try {
          await push(record);
        } catch (e) {
          if (Date.now() < retryAt) throw e;
          problem = e.message;
        }
      }
    } while (followUp && !problem);
    if (problem) throw Error(problem);
    if (check || needsPull) {
      await pull(false);
      needsPull = false;
    }
    if (conflicts.size) {
      const item = conflicts.keys().next().value;
      onStatus(
        message(
          "conflict",
          "Two versions of " + item.replace(":", " · "),
          item,
        ),
      );
    } else if (stale)
      onStatus(message("stale", "New changes on another device."));
    else onStatus(message("ready", "Synced"));
    return !conflicts.size;
  }
  function retry(error) {
    if (closed) return false;
    onStatus(
      message("offline", error.message || "Sync unavailable. Saved locally."),
    );
    clearTimeout(timer);
    const remaining = retryAt - Date.now();
    timer = setTimeout(
      () => flush(true),
      remaining > 0 ? Math.ceil(remaining) : 60000,
    );
    return false;
  }
  function flush(check = false) {
    if (closed) return Promise.resolve(false);
    if (Date.now() < retryAt) return Promise.resolve(retry(throttled()));
    clearTimeout(timer);
    if (running) {
      followUp = true;
      return running.then(() => flush(check));
    }
    running = run(check)
      .catch(retry)
      .finally(() => {
        running = null;
      });
    return running;
  }
  const refresh = () => flush(true);
  return {
    write,
    flush,
    close() {
      closed = true;
      clearTimeout(timer);
      window.removeEventListener("online", refresh);
      window.removeEventListener("focus", refresh);
    },
    async start() {
      for (const { item, version } of await metadata())
        versions.set(item, version);
      try {
        await pull(true);
        needsPull = false;
        await flush();
      } catch (e) {
        retry(e);
      }
      window.addEventListener("online", refresh);
      window.addEventListener("focus", refresh);
    },
    schedule(immediate = false) {
      if (closed || Date.now() < retryAt) return;
      onStatus(message("saving", "Syncing…"));
      clearTimeout(timer);
      if (immediate) void flush();
      else timer = setTimeout(() => flush(), 800);
    },
    async resolve(item, local) {
      const server = conflicts.get(item);
      if (!server) return;
      if (local) {
        versions.set(item, server.version);
        const tx = db.transaction("revisions", "readwrite");
        write(tx, item);
        await finished(tx);
      } else {
        await install(item, server, true);
      }
      conflicts.delete(item);
      await flush(true);
      if (!local) location.reload();
    },
  };
}
