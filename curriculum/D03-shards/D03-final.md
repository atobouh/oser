# Benchmark a sharded key-value store under skewed workloads

**Platform** — macOS or Linux · C++20 · local simulation

## Description

Build `shardbench`. Run the same request count once with uniform keys and once with most requests aimed at one key. Add a third group, move ranges with [the range migration exercise](D03c.md) and report per-group load, moved keys, errors and latency percentiles.

## Expected behavior

After a move, every acknowledged key still reads back from its new owner. Adding tokens can improve uniform distribution while the single hot key continues to dominate one group.

## Concepts to learn

1. **Key skew and load distribution**

   Count requests as well as stored bytes. A balanced key count can hide a heavily loaded owner. Separate retries and migration pauses from service time when explaining latency.\
   **Book** — *DDIA* · Ch. 6 · Skewed Workloads and Relieving Hot Spots\
   **Also** — [Dynamo · partitioning and replication](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf), [Google SRE · load balancing](https://sre.google/sre-book/load-balancing-datacenter/)

2. **Independent verification of shard placement**

   Replay acknowledged operations in order against an unsharded reference map. Pause writes and enumerate each logical shard once, ignoring replica copies. Verify that every live key appears in exactly one serving shard and that its value matches the map.\
   **Book** — *DDIA* · Ch. 6 · Rebalancing Partitions\
   **Also** — [MIT · distributed systems](https://pdos.csail.mit.edu/6.824/)

**Scope** — Use a fixed seed and compare final values with one reference map. Keep one placement coordinator. No cross-shard transactions.
