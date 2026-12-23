# Build a key-value store with journal replay and compaction

**Platform** — Linux · C++20

## Description

Reuse the block or file ownership interface from [the block I/O exercise](../S01-filesystem/S01c.md) or [the binary record library](../08-records/README.md). Build `kv` with `put`, `get`, `delete` and `compact`. Rebuild the in-memory index when starting. Interrupt a write or a compaction in a scratch directory and check which confirmed values survive restart.

Try [the skip list](S02d.md) for the rebuilt index. Use [the Bloom filter](S02e.md) only for an immutable compacted segment and check newer journal records before relying on a negative result.

Keep a saved journal as a compatibility fixture. Make a small change in an unfamiliar part of another implementation or a previous revision of yours. First reproduce a failing read, then add a regression test and prepare a focused patch that still reads existing journals.

## Expected behavior

Run `kv put color red`, then `kv put color blue`. After compaction and restart, `kv get color` prints `blue`.

## Concepts to learn

1. **Journal record framing** <!-- use journal-record-framing | log framing -->

   Stable length and operation fields let replay distinguish an update, a deletion and an incomplete record.\
   **Book** — *DDIA* · Ch. 4 · Formats for Encoding Data · Ch. 3 · Hash Indexes\
   **Also** — [SQLite file format][@sqlite-fileformat], [write(2)][@write]

2. **Commit policy and durable acknowledgements** <!-- use commit-policy-and-durable-acknowledgements | durable log -->

   Define when a command can report success and which already acknowledged changes must survive an interrupted append.\
   **Books** — *The Linux Programming Interface* · §13.3, p. 239 · [*xv6* · §10.5, p. 93][@pdos-book-riscv-rev5#page=93]\
   **Also** — [fsync(2)][@sync], [OSTEP — Crash consistency][@journal]

3. **Atomic snapshot publication** <!-- use atomic-snapshot-publication | snapshot -->

   A reader reopening the directory must find a complete version. Distinguish publishing a pathname from making the change durable.\
   **Books** — *The Linux Programming Interface* · §18.4, p. 348 · *DDIA* · Ch. 3 · Hash Indexes\
   **Also** — [rename(2)][@man7-rename-2], [fsync(2)][@sync]

4. **In-memory index reconstruction** <!-- use in-memory-index-reconstruction | index bloom log -->

   Map each live key to its latest valid record location. Rebuild offsets when compaction changes the file.\
   **Books** — *DDIA* · Ch. 3 · Hash Indexes · *C Interfaces and Implementations* · §8.3, p. 125\
   **Also** — [Open Data Structures — Hash tables][@hash]

<details><summary>Review questions</summary>
<details><summary>A snapshot filter says absent but a later journal entry writes the key. Which wins?</summary>The later valid write. The filter describes only the immutable data it was built from.</details>
</details>

**Scope** — One active process at a time, bounded keys and values. State when the program promises a write will survive a restart.

**Boundary check** — Truncate a copy of the last record at several offsets, restart twice and compare the recovered keys. A corrupt interior record must be distinguished from an expected torn tail. State which failures the test does not model.

<!-- Generated source links · npm run knowledge:sync -->

[@sqlite-fileformat]: https://www.sqlite.org/fileformat.html
[@write]: https://man7.org/linux/man-pages/man2/write.2.html
[@pdos-book-riscv-rev5#page=93]: https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=93
[@sync]: https://man7.org/linux/man-pages/man2/fsync.2.html
[@journal]: https://pages.cs.wisc.edu/~remzi/OSTEP/file-journaling.pdf
[@man7-rename-2]: https://man7.org/linux/man-pages/man2/rename.2.html
[@hash]: https://opendatastructures.org/ods-cpp/5_Hash_Tables.html
