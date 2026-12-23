# Journaled key-value store with crash recovery

**Path** — Distributed Systems

**Builds on** — [Binary records](../08-records/README.md) · [TCP server](../12-tcp/README.md)

Save values under names, rebuild the lookup table after a restart and shrink the data file without losing the newest values.

**Before you start** — Describe when a write earns a success response and what failure it is meant to survive. Use a scratch journal. Distinguish process exit from loss of volatile storage caches.

**First pass** — Keep the file format, durability policy and restart tests for the replicated service.

1. [Encode and append binary journal records](S02a.md)
1. [Recover a journal after an interrupted write](S02b.md)
1. [Compact a journal into an atomic snapshot](S02c.md)
1. [Index journal offsets with a skip list](S02d.md)
1. [Filter key lookups with a Bloom filter](S02e.md)

**[Final project · Build a key-value store with journal replay and compaction](S02-final.md)**

**Read and investigate** — Trace the final sync in your journal. Test the last acknowledged value after a truncated copy. Compare the recovery assumptions with [SQLite · atomic commit][@wal].

<!-- Generated source links · npm run knowledge:sync -->

[@wal]: https://www.sqlite.org/atomiccommit.html
