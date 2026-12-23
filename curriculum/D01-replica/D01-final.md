# Replicate a key-value service and test ambiguous write outcomes

**Platform** — Linux · C++20 and loopback processes

## Description

Reuse the framing, timeout and reconnect tests from the networking exercises. Run two copies of the key-value store. Let the primary accept updates, give them increasing positions in the journal and send them to the follower. Reconnect after a failure, report how far behind the follower is and serve current reads from the primary.

## Expected behavior

Drop a reply after a stored update. A retry returns the saved answer. Reconnect the follower and verify that both copies eventually contain the same data.

## Concepts to learn

1. **Client identity and retry tracking** <!-- use client-identity-and-retry-tracking | dedup -->

   Persist the effect and cached response together. A retry must survive a primary restart without applying the change twice.\
   **Book** — *DDIA* · Ch. 12 · The End-to-End Argument for Databases · Ch. 7 · The Meaning of ACID\
   **Also** — [Raft paper][@raft], [SQLite atomic commit][@wal]

2. **Received and durable log positions** <!-- use received-and-durable-log-positions | replica durable -->

   Distinguish the highest offset received from the highest offset durably stored. Choose the one that governs acknowledgements.\
   **Book** — *DDIA* · Ch. 5 · Implementation of Replication Logs · Ch. 5 · Synchronous Versus Asynchronous Replication\
   **Also** — [Raft paper][@raft], [fsync(2)][@sync]

3. **Ambiguous completion after timeouts** <!-- use ambiguous-completion-after-timeouts | retry -->

   A timeout can hide a successful operation. Test the recorded history against every permitted outcome for a small workload.\
   **Book** — *DDIA* · Ch. 8 · Timeouts and Unbounded Delays · Ch. 12 · The End-to-End Argument for Databases\
   **Also** — [AWS — Timeouts, retries and jitter][@backoff], [Jepsen — Linearizability][@linear]

4. **Optional · snapshot catch-up after compaction** <!-- use snapshot-catch-up-after-compaction | snapshot replica -->

   A follower may request changes the primary has already removed from its journal. A snapshot supplies the state at a known position. Continue with the later changes from that position.\
   **Book** — *DDIA* · Ch. 5 · Setting Up New Followers · Ch. 3 · Hash Indexes\
   **Also** — [rename(2)][@man7-rename-2], [fsync(2)][@sync], [Raft paper][@raft]

5. **Consistency limits of fixed-primary replication** <!-- use consistency-limits-of-fixed-primary-replication | replica history -->

   Use a short history to reason about stale reads. A fixed primary avoids elections but cannot provide automatic failover merely because another copy exists.\
   **Book** — *DDIA* · Ch. 5 · Problems with Replication Lag · Ch. 9 · Linearizability\
   **Also** — [Jepsen — Linearizability][@linear], [Raft paper][@raft]

<details><summary>Review questions</summary>
<details><summary>What can a client infer from a lost reply after submitting a write?</summary>The outcome is ambiguous. Retry with the same identity and consult the stored result instead of issuing a new command.</details>
</details>

**Scope** — Use put, get and delete, fixed primary and follower roles, and the relay from [the retry exercise](D01c.md). State which copies must save an update before success is reported. Catch-up after compaction is an extension.

**Boundary check** — Withhold the reply after persistence, reconnect the follower and retry using the original request ID. Verify one logical effect and compare received, durable and applied positions.

<!-- Generated source links · npm run knowledge:sync -->

[@raft]: https://raft.github.io/raft.pdf
[@wal]: https://www.sqlite.org/atomiccommit.html
[@sync]: https://man7.org/linux/man-pages/man2/fsync.2.html
[@backoff]: https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/
[@linear]: https://jepsen.io/consistency/models/linearizable
[@man7-rename-2]: https://man7.org/linux/man-pages/man2/rename.2.html
