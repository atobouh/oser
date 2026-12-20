# D03 · Sharded key-value store with range migration

**Path** — Distributed Systems

**Builds on** — [D02](../D02-consensus/README.md)

A shard holds part of a dataset. A replica holds another copy of that part. Route keys across several independently replicated groups and observe how changing placement affects traffic.

**First pass** — Use a paused range transfer. Leave live migration and changing group membership for later.

- [D03a · Assign keys to shards with consistent hashing](D03a.md)
- [D03b · Route key operations to replicated shard groups](D03b.md)
- [D03c · Migrate a key range between shards](D03c.md)
- **[D03 final · Benchmark a sharded key-value store under skewed workloads](D03-final.md)**

**Read and investigate** — Compare the range movement with [Dynamo · partitioning and replication](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf). Confirm whether the busiest shard has the most keys or the most requests.
