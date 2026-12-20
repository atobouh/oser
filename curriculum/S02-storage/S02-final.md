# Build a key-value store with journal replay and compaction

**Platform** — Linux · C++20

## Description

Reuse the block or file ownership interface from [the block I/O exercise](../S01-filesystem/S01c.md) or [the binary record library](../08-records/README.md). Build `kv` with `put`, `get`, `delete` and `compact`. Rebuild the in-memory index when starting. Interrupt a write or a compaction in a scratch directory and check which confirmed values survive restart.

Try [the skip list](S02d.md) for the rebuilt index. Use [the Bloom filter](S02e.md) only for an immutable compacted segment and check newer journal records before relying on a negative result.

Keep a saved journal as a compatibility fixture. Make a small change in an unfamiliar part of another implementation or a previous revision of yours. First reproduce a failing read, then add a regression test and prepare a focused patch that still reads existing journals.

## Expected behavior

Run `kv put color red`, then `kv put color blue`. After compaction and restart, `kv get color` prints `blue`.

## Concepts to learn

1. **Journal record framing**

   Stable length and operation fields let replay distinguish an update, a deletion and an incomplete record.\
   **Book** — *DDIA* · Ch. 4 · Formats for Encoding Data · Ch. 3 · Hash Indexes\
   **Also** — [SQLite file format](https://www.sqlite.org/fileformat.html), [write(2)](https://man7.org/linux/man-pages/man2/write.2.html)

2. **Commit policy and durable acknowledgements**

   Define when a command can report success and which already acknowledged changes must survive an interrupted append.\
   **Books** — *The Linux Programming Interface* · §13.3, p. 239 · [*xv6* · §10.5, p. 93](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=93)\
   **Also** — [fsync(2)](https://man7.org/linux/man-pages/man2/fsync.2.html), [OSTEP — Crash consistency](https://pages.cs.wisc.edu/~remzi/OSTEP/file-journaling.pdf)

3. **Atomic snapshot publication**

   A reader reopening the directory must find a complete version. Distinguish publishing a pathname from making the change durable.\
   **Books** — *The Linux Programming Interface* · §18.4, p. 348 · *DDIA* · Ch. 3 · Hash Indexes\
   **Also** — [rename(2)](https://man7.org/linux/man-pages/man2/rename.2.html), [fsync(2)](https://man7.org/linux/man-pages/man2/fsync.2.html)

4. **In-memory index reconstruction**

   Map each live key to its latest valid record location. Rebuild offsets when compaction changes the file.\
   **Books** — *DDIA* · Ch. 3 · Hash Indexes · *C Interfaces and Implementations* · §8.3, p. 125\
   **Also** — [Open Data Structures — Hash tables](https://opendatastructures.org/ods-cpp/5_Hash_Tables.html)

**Scope** — One active process at a time, bounded keys and values. State when the program promises a write will survive a restart.
