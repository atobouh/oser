# D04 · Deterministic distributed systems test harness

**Path** — Distributed Systems

**Builds on** — [D02](../D02-consensus/README.md) · [D03](../D03-shards/README.md)

Turn the relay from D01c and the state machines from D02 into a controlled experiment. Preserve a short input that reproduces a failure even when running the experiment on another day.

**First pass** — Use small reproducible histories and document the limits of the checker.

- [D04a · Replay distributed events with a virtual clock](D04a.md)
- [D04b · Inject network and node failures and compare clocks](D04b.md)
- [D04c · Check single-key histories for linearizability](D04c.md)
- **[D04 final · Replay distributed failures and verify operation histories](D04-final.md)**

**Read and investigate** — Read how [FoundationDB uses simulation](https://apple.github.io/foundationdb/testing.html). Give someone the seed and trace for a stale read. Verify it can be reproduced from a clean checkout without relying on your local database.
