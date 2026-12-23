const languages = new Set(["c", "cpp", "zig", "rs"]);
const record = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
function tree(entries: unknown, depth = 0): boolean {
  if (depth > 32 || !Array.isArray(entries)) return false;
  const names = new Set<string>();
  for (const entry of entries) {
    if (!Array.isArray(entry) || entry.length !== 2) return false;
    const [name, value] = entry;
    if (
      typeof name !== "string" ||
      !name ||
      name.length > 255 ||
      name === "." ||
      name === ".." ||
      /[\/\0]/.test(name) ||
      names.has(name)
    )
      return false;
    names.add(name);
    if (typeof value === "string") {
      if (
        value.length % 4 !== 0 ||
        !/^[a-zA-Z0-9+/]*={0,2}$/.test(value) ||
        (value.length && value.length < 4)
      )
        return false;
    } else if (!tree(value, depth + 1)) return false;
  }
  return true;
}
function validStudy(id: string, value: unknown, exercises: Set<string>) {
  if (!record(value) || value.id !== id) return false;
  const timestamp = (n: unknown) =>
    typeof n === "number" && Number.isSafeInteger(n) && n >= 0;
  if (id === "resume")
    return (
      timestamp(value.updated) &&
      typeof value.exercise === "string" &&
      exercises.has(value.exercise)
    );
  if (id === "recent") {
    const list = value.entries;
    return (
      Array.isArray(list) &&
      list.length <= 5 &&
      list.every(
        (entry) =>
          record(entry) &&
          timestamp(entry.updated) &&
          typeof entry.exercise === "string" &&
          exercises.has(entry.exercise),
      ) &&
      new Set(list.map((entry) => entry.exercise)).size === list.length
    );
  }
  if (id === "goal")
    return (
      timestamp(value.updated) &&
      typeof value.goal === "number" &&
      Number.isInteger(value.goal) &&
      value.goal >= 1 &&
      value.goal <= 5
    );
  if (!exercises.has(id) || !record(value.cards)) return false;
  const entries = Object.entries(value.cards);
  return (
    entries.length <= 200 &&
    entries.every(
      ([key, h]) =>
        /^[a-z0-9-]{1,160}:[a-z0-9]+$/.test(key) &&
        record(h) &&
        timestamp(h.updated) &&
        timestamp(h.misses) &&
        (h.saved === undefined || typeof h.saved === "boolean") &&
        (h.daily === undefined || timestamp(h.daily)) &&
        (h.rating === undefined ||
          (typeof h.rating === "string" &&
            ["again", "hard", "good"].includes(h.rating) &&
            timestamp(h.last) &&
            typeof h.interval === "number" &&
            Number.isInteger(h.interval) &&
            h.interval >= 1 &&
            h.interval <= 60)),
    )
  );
}
function valid(kind: string, id: string, value: unknown) {
  // Deletions retain the revision to prevent stale devices reviving old work.
  if (value === null) return true;
  if (kind === "completed") return value === true;
  if (kind === "files") return tree(value);
  if (!record(value)) return false;
  if (kind === "notes")
    return (
      value.id === id &&
      Number.isSafeInteger(value.updated) &&
      typeof value.title === "string" &&
      typeof value.context === "string" &&
      typeof value.text === "string"
    );
  return (
    typeof value.lang === "string" &&
    languages.has(value.lang) &&
    record(value.buffers) &&
    Object.entries(value.buffers).every(
      ([lang, buffer]) =>
        languages.has(lang) &&
        record(buffer) &&
        Object.entries(buffer).every(
          ([key, v]) =>
            ["source", "args", "input", "standard"].includes(key) &&
            typeof v === "string",
        ),
    )
  );
}

export async function workspace(
  db: D1Database,
  uid: string,
  exercises: Set<string>,
  item: string | null,
  change: Record<string, unknown> | null,
  reply: (value: unknown, status?: number) => Response,
) {
  const fail = (error: string, status = 400) => reply({ error }, status);
  if (!change && item === null) {
    const { results } = await db
      .prepare("SELECT item,version FROM ide_workspaces WHERE user_id=?")
      .bind(uid)
      .all();
    return reply({ userId: uid, items: results });
  }
  const match = item?.match(
    /^(notes|programs|files|completed|study):([a-z0-9-]+)$/,
  );
  if (
    !item ||
    !match ||
    !(
      exercises.has(match[2]) ||
      (match[1] === "study" && ["resume", "goal", "recent"].includes(match[2]))
    )
  )
    return fail("Unknown workspace item.");
  if (change) {
    const { version, value } = change;
    if (
      typeof version !== "number" ||
      !Number.isSafeInteger(version) ||
      version < 0 ||
      !(match[1] === "study"
        ? validStudy(match[2], value, exercises)
        : valid(match[1], match[2], value))
    )
      return fail("Invalid workspace data.");
    const data = JSON.stringify(value);
    const bytes = new TextEncoder().encode(data).length;
    if (bytes > 1500000)
      return fail("Item exceeds the 1.5 MB sync limit.", 413);
    // One atomic statement checks both the revision and the account storage budget.
    const result = await db
      .prepare(
        "INSERT INTO ide_workspaces(user_id,item,version,data,bytes) SELECT ?1,?2,?3+1,?4,?5 " +
          "WHERE (?3=0 OR EXISTS(SELECT 1 FROM ide_workspaces WHERE user_id=?1 AND item=?2 AND version=?3)) " +
          "AND (SELECT coalesce(sum(bytes),0) FROM ide_workspaces WHERE user_id=?1 AND item<>?2)+?5<=20000000 " +
          "ON CONFLICT(user_id,item) DO UPDATE SET version=excluded.version, data=excluded.data, bytes=excluded.bytes " +
          "WHERE ide_workspaces.version=?3",
      )
      .bind(uid, item, version, data, bytes)
      .run();
    if (result.meta.changes)
      return reply({ userId: uid, version: version + 1 });
  }
  const row = await db
    .prepare(
      "SELECT version,data FROM ide_workspaces WHERE user_id=? AND item=?",
    )
    .bind(uid, item)
    .first<{ version: number; data: string }>();
  if (change && (row?.version ?? 0) === change.version)
    return fail("Account exceeds the 20 MB sync limit.", 413);
  return reply(
    {
      userId: uid,
      version: row?.version ?? 0,
      value: row ? JSON.parse(row.data) : null,
    },
    change ? 409 : 200,
  );
}
