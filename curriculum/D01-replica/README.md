# Primary-backup key-value replication

**Path** — Distributed Systems

**Builds on** — [Journaled storage](../S02-storage/README.md)

Keep two copies of a service’s data. Give the copies an order for applying updates, recover after a disconnection and avoid applying a client’s retry twice.

**Before you start** — Take one [journaled update](../S02-storage/S02-final.md) through receipt, persistence, application and reply. Label what the client can know at each timeout.

**First pass** — Use fixed roles first. Keep failover for [Raft](../D02-consensus/README.md).

1. [Deduplicate retried counter updates with request IDs](D01a.md)
1. [Replicate a journal from a primary to a follower](D01b.md)
1. [Test client retries with delayed and lost replies](D01c.md)

**[Final project · Replicate a key-value service and test ambiguous write outcomes](D01-final.md)**

**Read and investigate** — Lose the reply after a follower confirms a write. Compare the two journals and show which durable record keeps a retry from applying twice.
