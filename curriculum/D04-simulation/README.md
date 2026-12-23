# Deterministic distributed systems test harness

**Path** — Distributed Systems

**Builds on** — [Raft](../D02-consensus/README.md) · [Sharding](../D03-shards/README.md)

Turn the relay from [the retry exercise](../D01-replica/D01c.md) and the state machines from [Raft](../D02-consensus/README.md) into a controlled experiment. Preserve a short input that reproduces a failure even when running the experiment on another day.

**Before you start** — Write a sequential specification for one key. Record invocation and response events separately. Give the simulator a deterministic rule for simultaneous events.

**First pass** — Use small reproducible histories and document the limits of the checker.

1. [Replay distributed events with a virtual clock](D04a.md)
1. [Inject network and node failures and compare clocks](D04b.md)
1. [Check single-key histories for linearizability](D04c.md)

**[Final project · Replay distributed failures and verify operation histories](D04-final.md)**

**Read and investigate** — Read how [FoundationDB uses simulation][@apple-testing]. Give someone the seed and trace for a stale read. Verify it can be reproduced from a clean checkout without relying on your local database.

<!-- Generated source links · npm run knowledge:sync -->

[@apple-testing]: https://apple.github.io/foundationdb/testing.html
