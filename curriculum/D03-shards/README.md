# Sharded key-value store with range migration

**Path** — Distributed Systems

**Builds on** — [Raft](../D02-consensus/README.md)

A shard holds part of a dataset. A replica holds another copy of that part. Route keys across several independently replicated groups and observe how changing placement affects traffic.

**Before you start** — Use a small reference map and a deterministic placement rule. Keep replica identity, shard ownership and client routing versions in separate columns.

**First pass** — Use a paused range transfer. Leave live migration and changing group membership for later.

1. [Assign keys to shards with consistent hashing](D03a.md)
1. [Route key operations to replicated shard groups](D03b.md)
1. [Migrate a key range between shards](D03c.md)

**[Final project · Benchmark a sharded key-value store under skewed workloads](D03-final.md)**

**Read and investigate** — Compare the range movement with [Dynamo · partitioning and replication][@dynamo]. Confirm whether the busiest shard has the most keys or the most requests.

<!-- Generated source links · npm run knowledge:sync -->

[@dynamo]: https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf
