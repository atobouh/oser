# Distributed systems engineer

Build stateful services that keep working across machine failures. Take a key-value store from one process to replicated shards, then check whether its answers remain consistent during failures and recovery.

**Starting point** — You can work with binary records, C++ ownership and local processes. Use a Linux or macOS development environment and a Linux guest where indicated.

1. [Connect a TCP client and server over loopback](../../curriculum/12-tcp/12a.md) — Connect two local processes and manage their lifetimes.
1. [Implement a single-client TCP echo server](../../curriculum/12-tcp/12b.md) — Keep request data intact across short writes.
1. [Encode length-prefixed messages in network byte order](../../curriculum/12-tcp/12c.md) — Define a boundary for each RPC.
1. [Decode partial and consecutive length-prefixed frames](../../curriculum/12-tcp/12d.md) — Reject partial and oversized requests before dispatch.
1. [Implement a nonblocking TCP relay with poll and backpressure](../../curriculum/12-tcp/12f.md) — Limit the work queued behind a slow peer.
1. [Multiplex framed TCP echo clients with poll](../../curriculum/12-tcp/12-final.md) — Keep unrelated connections moving when one peer stalls.
1. [Journal](../../curriculum/S02-storage/S02a.md) — Locate the last complete record.
1. [Recovery](../../curriculum/S02-storage/S02b.md) — Trace the difference between a successful write and durable data.
1. [Compaction](../../curriculum/S02-storage/S02c.md) — Check that recovery can choose a valid snapshot and log suffix.
1. [Store](../../curriculum/S02-storage/S02-final.md) — Keep a simple in-memory index and document the promise of a successful response.
1. [Duplicate requests](../../curriculum/D01-replica/D01a.md) — Lose a reply and replay one client identity.
1. [Replication](../../curriculum/D01-replica/D01b.md) — Track received and durable positions separately.
1. [Retries](../../curriculum/D01-replica/D01c.md) — Simulate delay and bound repeat attempts.
1. [Primary and backup](../../curriculum/D01-replica/D01-final.md) — Explain the remaining limitation of fixed roles before changing leadership.
1. [Elections](../../curriculum/D02-consensus/D02a.md) — Identify what must be remembered after voting.
1. [Log replication](../../curriculum/D02-consensus/D02b.md) — Work through a conflicting suffix and the current-term rule.
1. [Restart](../../curriculum/D02-consensus/D02c.md) — Check that persisted terms, votes and log entries survive a restart.
1. [Replicated store](../../curriculum/D02-consensus/D02-final.md) — Confirm that the original command takes effect once across a leader change and retry.
1. [Assign keys to shards with consistent hashing](../../curriculum/D03-shards/D03a.md) — Choose where a new key belongs when membership changes.
1. [Route key operations to replicated shard groups](../../curriculum/D03-shards/D03b.md) — Route a client operation to the correct replica group.
1. [Migrate a key range between shards](../../curriculum/D03-shards/D03c.md) — Keep an operation from being applied by two owners during a move.
1. [Benchmark a sharded key-value store under skewed workloads](../../curriculum/D03-shards/D03-final.md) — Measure the effects of skew instead of assuming balanced access.
1. [Replay distributed events with a virtual clock](../../curriculum/D04-simulation/D04a.md) — Make an intermittent failure repeatable.
1. [Inject network and node failures and compare clocks](../../curriculum/D04-simulation/D04b.md) — Change one failure at a time and record the message order.
1. [Check single-key histories for linearizability](../../curriculum/D04-simulation/D04c.md) — Check whether a completed history admits a legal ordering.
1. [Replay distributed failures and verify operation histories](../../curriculum/D04-simulation/D04-final.md) — Produce a reproducible failing trace and confirm the fix.
