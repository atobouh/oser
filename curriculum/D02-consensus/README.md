# D02 · Raft consensus for a replicated key-value store

**Path** — Distributed Systems

**Builds on** — [D01](../D01-replica/README.md)

Replace the fixed primary from Project D01 with a group that agrees on a log even when leadership changes. Use three local Raft nodes and a transport that can deliver, delay or drop messages on command. Keep the storage operations from S02.

**First pass** — Use three nodes. Preserve the transport boundary for later replay.

- [D02a · Simulate Raft leader elections](D02a.md)
- [D02b · Replicate and commit Raft log entries](D02b.md)
- [D02c · Recover Raft state across crashes and leadership changes](D02c.md)
- **[D02 final · Implement linearizable key-value operations with Raft](D02-final.md)**

**Read and investigate** — Compare the order of persistence, message delivery and application in [etcd · Raft state machine](https://github.com/etcd-io/raft) with one annotated term change in your program. Record the first point at which a client may safely receive success.
