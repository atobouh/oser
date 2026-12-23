// Private local records, scoped like exercise drafts. Keep them out of
// the synced schema while the workshop is experimental.
let database;
function open() {
  return (database ??= new Promise((resolve, reject) => {
    const req = indexedDB.open("oser-workshop", 1);
    req.onupgradeneeded = () => {
      const store = req.result.createObjectStore("records", { keyPath: "id" });
      store.createIndex("scope", "scope");
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }).catch((error) => {
    database = null;
    throw error;
  }));
}
export function records(studio, kind) {
  const scope = [
    studio.storage.userId || "guest",
    studio.page.thread,
    studio.editor.lang,
    kind,
  ];
  async function request(mode, fn) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("records", mode);
      const req = fn(tx.objectStore("records"));
      tx.oncomplete = () => resolve(req.result);
      tx.onabort = () => reject(tx.error || Error("Storage unavailable"));
    });
  }
  return {
    list: async () =>
      (await request("readonly", (s) => s.index("scope").getAll(scope))).sort(
        (a, b) => b.created - a.created,
      ),
    add: async (data) => {
      const record = {
        ...data,
        id: crypto.randomUUID(),
        scope,
        created: Date.now(),
      };
      await request("readwrite", (s) => s.add(record));
      return record;
    },
    remove: (id) => request("readwrite", (s) => s.delete(id)),
  };
}
