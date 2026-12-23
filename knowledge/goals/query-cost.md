# Database engineer

Work on a database engine from disk records through query execution and transactions. Build a persistent index, compare join plans, then test what happens when concurrent updates conflict.

**Starting point** — You can use arrays, binary search and file I/O in C or C++. Start with a local compiler. The exercises use their own files and fixtures.

1. [Hash table](../../curriculum/03-cache/03b.md) — Keep different keys separate even when they land in the same bucket.
1. [Record parser](../../curriculum/08-records/08d.md) — Turn untrusted byte lengths into bounded fields. Use the same checks on an index page.
1. [Encode and append binary journal records](../../curriculum/S02-storage/S02a.md) — Define a record that can be replayed after restart.
1. [Recover a journal after an interrupted write](../../curriculum/S02-storage/S02b.md) — Recover without applying part of a write.
1. [Compact a journal into an atomic snapshot](../../curriculum/S02-storage/S02c.md) — Replace a log while keeping a valid recovery point.
1. [Index journal offsets with a skip list](../../curriculum/S02-storage/S02d.md) — Find records without scanning the entire journal.
1. [Filter key lookups with a Bloom filter](../../curriculum/S02-storage/S02e.md) — Measure which lookups a filter can avoid.
1. [Build a key-value store with journal replay and compaction](../../curriculum/S02-storage/S02-final.md) — Verify stored data after restarting the process.
1. [Leaf page](../../curriculum/bplus/page.md) — Count how many records fit after reserving the header.
1. [Point lookup](../../curriculum/bplus/seek.md) — Follow one separator and count the pages needed for an exact answer.
1. [Bulk loading](../../curriculum/bplus/build.md) — Build a larger index and find the first input that adds another level.
1. [Range scan](../../curriculum/bplus/range.md) — Compare a single descent and linked leaves with repeated lookups.
1. [Reopen an index](../../curriculum/bplus/check.md) — Check that the search works when only the encoded data survives.
1. [Scan](../../curriculum/query/scan.md) — Vary the fraction of rows selected by the same filter.
1. [Nested loops](../../curriculum/query/nested.md) — Produce a slow reference result. Count every comparison.
1. [Hash join](../../curriculum/query/hash.md) — Separate work spent building the lookup table from probes.
1. [Grouping](../../curriculum/query/group.md) — Compare group counts and verify that duplicate orders still count.
1. [Compare plans](../../curriculum/query/compare.md) — Explain a crossover or why the expected one did not occur. Separate construction costs from reuse.
1. [Build a conflict graph from a history](../../curriculum/transactions/conflicts.md) — Identify update orders that cannot be serialized.
1. [Grant shared and exclusive locks](../../curriculum/transactions/locks.md) — Coordinate readers and writers on the same row.
1. [Undo a failed transfer before releasing locks](../../curriculum/transactions/rollback.md) — Keep aborted changes out of committed data.
1. [Find a cycle among waiting transactions](../../curriculum/transactions/deadlock.md) — Detect circular waits and choose a victim.
1. [Replay concurrent transfers and verify committed history](../../curriculum/transactions/transfer.md) — Verify committed transfers across conflicting schedules.
