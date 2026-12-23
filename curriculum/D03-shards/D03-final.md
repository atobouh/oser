# Benchmark a sharded key-value store under skewed workloads

**Platform** — macOS or Linux · C++20 · local simulation

## Description

Build `shardbench`. Run the same request count once with uniform keys and once with most requests aimed at one key. Add a third group, move ranges with [the range migration exercise](D03c.md) and report per-group load, moved keys, errors and latency percentiles.

## Expected behavior

After a move, every acknowledged key still reads back from its new owner. Adding tokens can improve uniform distribution while the single hot key continues to dominate one group.

## Concepts to learn

1. **Key skew and load distribution** <!-- use key-skew-and-load-distribution | shard saturation -->

   Count requests as well as stored bytes. A balanced key count can hide a heavily loaded owner. Separate retries and migration pauses from service time when explaining latency.\
   **Book** — *DDIA* · Ch. 6 · Skewed Workloads and Relieving Hot Spots\
   **Also** — [Dynamo · partitioning and replication][@dynamo], [Google SRE · load balancing][@sre-load-balancing-datacenter]

2. **Independent verification of shard placement** <!-- use independent-verification-of-shard-placement | shard testing -->

   Replay acknowledged operations in order against an unsharded reference map. Pause writes and enumerate each logical shard once, ignoring replica copies. Verify that every live key appears in exactly one serving shard and that its value matches the map.\
   **Book** — *DDIA* · Ch. 6 · Rebalancing Partitions\
   **Also** — [MIT · distributed systems][@pdos-6-824]

<details><summary>Review questions</summary>
<details><summary>What should stay fixed when comparing uniform and skewed workloads?</summary>Hold the operation count, data model, placement rules and environment fixed. Record the seed and change the key distribution deliberately.</details>
</details>

**Scope** — Use a fixed seed and compare final values with one reference map. Keep one placement coordinator. No cross-shard transactions.

**Boundary check** — Move a range during an update and deliver another request with the previous placement version. Check against the reference map, then compare per-group traffic for uniform and skewed keys.

<!-- Generated source links · npm run knowledge:sync -->

[@dynamo]: https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf
[@sre-load-balancing-datacenter]: https://sre.google/sre-book/load-balancing-datacenter/
[@pdos-6-824]: https://pdos.csail.mit.edu/6.824/
