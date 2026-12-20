# S02 · Journaled key-value store with crash recovery

**Path** — Distributed Systems

**Builds on** — [08](../08-records/README.md) · [12](../12-tcp/README.md)

Save values under names, rebuild the lookup table after a restart and shrink the data file without losing the newest values.

**First pass** — Keep the file format, durability policy and restart tests for the replicated service.

- [S02a · Encode and append binary journal records](S02a.md)
- [S02b · Recover a journal after an interrupted write](S02b.md)
- [S02c · Compact a journal into an atomic snapshot](S02c.md)
- [S02d · Index journal offsets with a skip list](S02d.md)
- [S02e · Filter key lookups with a Bloom filter](S02e.md)
- **[S02 final · Build a key-value store with journal replay and compaction](S02-final.md)**

**Read and investigate** — Trace the final sync in your journal. Test the last acknowledged value after a truncated copy. Compare the recovery assumptions with [SQLite · atomic commit](https://www.sqlite.org/atomiccommit.html).
