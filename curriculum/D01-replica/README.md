# D01 · Primary-backup key-value replication

**Path** — Distributed Systems

**Builds on** — [S02](../S02-storage/README.md)

Keep two copies of a service’s data. Give the copies an order for applying updates, recover after a disconnection and avoid applying a client’s retry twice.

**First pass** — Use fixed roles first. Keep failover for D02.

- [D01a · Deduplicate retried counter updates with request IDs](D01a.md)
- [D01b · Replicate a journal from a primary to a follower](D01b.md)
- [D01c · Test client retries with delayed and lost replies](D01c.md)
- **[D01 final · Replicate a key-value service and test ambiguous write outcomes](D01-final.md)**

**Read and investigate** — Lose the reply after a follower confirms a write. Compare the two journals and show which durable record keeps a retry from applying twice.
