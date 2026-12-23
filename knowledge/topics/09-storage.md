# Storage and distributed systems

## Block layout and allocation

**Key** blocks · **Needs** paths, checked

A filesystem translates logical offsets into storage locations and records which blocks have owners. Allocator metadata and file contents must agree after each committed change.

**Try it** — Draw two files and a free bitmap on an eight-block device. Append across a block boundary, then verify every referenced block is allocated exactly once in this model.

**Start with** — [OSTEP · File system implementation][@file]

## Durability and acknowledgement

**Key** durable · **Needs** partial, paths

A completed write can leave data in a volatile cache. Persisting file contents and persisting the directory entry that names the file are separate obligations. State what kind of failure an acknowledgement covers.

**Try it** — Trace a temporary file through write, file sync, rename and directory sync. Mark each point at which an error should prevent a success reply.

**Start with** — [Linux · fsync(2)][@sync]

## Journals and replay

**Key** log · **Needs** partial, framing · **Part of** durable

A log stores changes in a recoverable order. A recovery procedure needs a rule for complete records, partial tails and internal corruption. Retrying recovery must preserve the chosen committed state.

**Try it** — Write two test records. Cut the second at every byte. Verify which prefixes can be replayed, then corrupt an interior record and require an explicit error.

**Start with** — [OSTEP · Journaling][@journal]

## Checkpoints and atomic publication

**Key** snapshot · **Needs** log, durable · **Part of** log

A checkpoint represents state through a known position. Publish it so recovery can find a complete version before discarding earlier log data. Atomic replacement alone cannot promise persistence.

**Try it** — Draw a crash just before and just after publication. For each point choose a checkpoint and log suffix that reconstruct the last acknowledged state.

**Start with** — [SQLite · Atomic commit][@wal] · Compare the commit point and crash recovery assumptions

## Timeouts and retry budgets

**Key** retry · **Needs** timers, fail

A timeout means an answer did not arrive within the budget. The remote operation might still have happened. Bounded retries, backoff and jitter can reduce synchronized demand.

**Try it** — Sketch three callers retrying on a fixed schedule and then with jitter. Count attempts across two nested retry layers and choose a single place to enforce a budget.

**Start with** — [AWS · Timeouts, retries and backoff][@backoff]

## Idempotence and duplicate requests

**Key** dedup · **Needs** retry, identity · **Part of** retry

Repeating an idempotent operation has the same intended effect as applying it once. For other operations a stable request identity and stored outcome can make retries safe within a defined retention window.

**Try it** — Lose the response to an increment. Retry the same ID and verify one effect and a consistent reply. Repeat after restarting the server.

**Start with** — [RFC 9110 · HTTP semantics][@http] · §9.2.2

## Replication and acknowledgement policy

**Key** replica · **Needs** log, durable, retry

Replicas can receive, persist and apply a log entry at different times. A reply policy selects which of those facts are promised to the client.

**Try it** — Take a primary down after a follower receives an entry but before the follower persists it. Predict what can be lost under two acknowledgement policies.

**Start with** — [Ongaro and Ousterhout · Raft][@raft] · §5.3

## Quorums and elections

**Key** quorum · **Needs** replica · **Part of** replica

Two strict majorities of a fixed group intersect. Durable voting rules and suitable log freshness checks give that intersection meaning across leadership changes.

**Try it** — Divide five voters into groups of three and two. List two different winning sets and their shared voter. Explain why durable votes matter across restarts.

**Start with** — [Ongaro and Ousterhout · Raft][@raft] · §§5.2 and 5.4

## Consensus and log safety

**Key** consensus · **Needs** quorum · **Part of** replica

Consensus coordinates agreement despite failures. In Raft a leader advances commit by counting replicas for a current-term entry. Earlier entries become committed through the agreed prefix.

**Try it** — Trace a leader change with an uncommitted suffix. Identify what may be replaced. Compare a majority copy of an older entry with commitment of a current-term successor.

**Start with** — [Ongaro and Ousterhout · Raft][@raft] · §5.4 and Figure 8

## Linearizability and observable histories

**Key** history · **Needs** state

A linearizable history admits a legal sequential explanation respecting operations that finished before others began. Overlapping operations may have more than one possible order.

**Try it** — Finish a write of B before a read begins on a register initially holding A. Rule out A with no other writes. Move the read start earlier and reconsider.

**Start with** — [Jepsen · Linearizability][@linear]

## Logical clocks and causality

**Key** causality · **Needs** state

Local execution and message transfer define a partial order. A logical clock can respect that order. Comparing two scalar timestamps alone cannot establish a causal link.

**Try it** — Give independent events on two nodes timestamps, then add a send and receive. Show which orderings became mandatory and which stayed independent.

**Start with** — [Lamport · Time, clocks and ordering][@lamport]

## Partitioning and placement

**Key** shard · **Needs** hash

Sharding assigns different keys to different owners. Replication stores extra copies. Moving ownership needs a policy for writes during the transfer and for clients with stale assignments.

**Try it** — Place ten keys on a small ring. Add a node and count moves. Send most work to one key and compare the number of keys with actual load.

**Start with** — [DeCandia et al. · Dynamo][@dynamo] · §§4.2–4.3

## Distributed commit

**Key** transaction · **Needs** shard, durable · **Part of** shard

A transaction that updates several owners needs one outcome. In two-phase commit, a participant that voted yes can be left waiting if it loses contact before learning the decision.

**Try it** — Trace two participants through prepare. Stop the coordinator before either learns the outcome. Identify what each knows and which locks may remain held.

**Start with** — [Gray and Lamport · Consensus on transaction commit][@commit] · Two-phase commit

## Deterministic simulation and fault injection

**Key** simulation · **Needs** testing, state

A simulator can control event order, clocks, randomness and failure points. A saved trace makes one failure reproducible. Unexplored schedules and differences from real systems remain.

**Try it** — Give a reply and a timeout the same timestamp. Record a tie-break rule, run both orders and check the final state against an explicit model.

**Start with** — [FoundationDB · Distributed transactional storage][@fdb] · Deterministic simulation and failure testing

<!-- Generated source links · npm run knowledge:sync -->

[@file]: https://pages.cs.wisc.edu/~remzi/OSTEP/file-implementation.pdf
[@sync]: https://man7.org/linux/man-pages/man2/fsync.2.html
[@journal]: https://pages.cs.wisc.edu/~remzi/OSTEP/file-journaling.pdf
[@wal]: https://www.sqlite.org/atomiccommit.html
[@backoff]: https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/
[@http]: https://www.rfc-editor.org/rfc/rfc9110.html
[@raft]: https://raft.github.io/raft.pdf
[@linear]: https://jepsen.io/consistency/models/linearizable
[@lamport]: https://lamport.azurewebsites.net/pubs/time-clocks.pdf
[@dynamo]: https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf
[@commit]: https://arxiv.org/abs/cs/0408036
[@fdb]: https://www.foundationdb.org/files/fdb-paper.pdf
