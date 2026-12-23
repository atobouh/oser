# Raft consensus for a replicated key-value store

**Path** — Distributed Systems

**Builds on** — [Replication](../D01-replica/README.md)

Replace the fixed primary from [primary-backup replication](../D01-replica/README.md) with a group that agrees on a log even when leadership changes. Use three local Raft nodes and a transport that can deliver, delay or drop messages on command. Keep the storage operations from [the journaled store](../S02-storage/README.md).

**Before you start** — For three replicas draw two different majorities. Explain which persisted facts the intersecting voter must remember. Start with one outstanding request per client.

**First pass** — Use three nodes. Preserve the transport boundary for later replay.

1. [Simulate Raft leader elections](D02a.md)
1. [Replicate and commit Raft log entries](D02b.md)
1. [Recover Raft state across crashes and leadership changes](D02c.md)

**[Final project · Implement linearizable key-value operations with Raft](D02-final.md)**

**Read and investigate** — Compare the order of persistence, message delivery and application in [etcd · Raft state machine][@github-raft] with one annotated term change in your program. Record the first point at which a client may safely receive success.

<!-- Generated source links · npm run knowledge:sync -->

[@github-raft]: https://github.com/etcd-io/raft
