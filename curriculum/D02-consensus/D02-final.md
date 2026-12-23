# Implement linearizable key-value operations with Raft

**Platform** — macOS or Linux · C++20 · three local nodes

## Description

Build `raftkv`. Route commands to the elected leader and run the same put, get and retry workload from [primary-backup replication](../D01-replica/README.md). Record client IDs, request numbers and results in the replicated state. Send reads through the log too. Report an outcome only after that operation commits and is applied.

Read through a delayed follower and compare with a read coordinated through the group. Classify stale observations. A leader’s local state alone cannot prove that it is still entitled to serve a linearizable read.

## Expected behavior

Drop a successful reply, change leaders and repeat the request. The client gets its original result. A minority cannot confirm a new write or a fresh read. After healing, all nodes agree on the committed prefix and state.

## Concepts to learn

1. **Linearizability of client operations** <!-- use linearizability-of-client-operations | history -->

   Linearizability means completed operations can be arranged in one legal order respecting real-time precedence. An old leader isolated from the majority may still believe it leads. Require fresh confirmation through the log before answering a read.\
   **Book** — *DDIA* · Ch. 9 · Linearizability\
   **Also** — [Raft paper · §8][@raft]

2. **Consensus safety and progress under partitions** <!-- use consensus-safety-and-progress-under-partitions | consensus quorum -->

   Check safety during partitions by comparing applied entries at each index. Check progress separately once a majority can communicate again. Retain the term, commit position and client history for each run.\
   **Book** — *DDIA* · Ch. 9 · Fault-Tolerant Consensus\
   **Also** — [Raft paper · Figure 3][@raft], [MIT · distributed systems][@pdos-6-824]

3. **Lost replies and replicated deduplication** <!-- use lost-replies-and-replicated-deduplication | dedup replica -->

   A server can apply a write and crash before replying. Save the last request number and result for each client with the application update. Replaying a duplicate should return that result, even after a change of leader. Use the same recovery test with the reply lost before and after commitment.\
   **Book** — *DDIA* · Ch. 12 · The End-to-End Argument for Databases\
   **Also** — [Raft paper · §8][@raft]

<details><summary>Review questions</summary>
<details><summary>Is a server’s local belief that it is leader sufficient for a fresh read?</summary>No. A newer leader may have been elected elsewhere. This project orders the read through the replicated log.</details>
</details>

**Scope** — One outstanding command per client. Log reads for simplicity. After recovery replay into empty application state or persist the applied position with the data and deduplication records. Assume fixed membership, crash recovery and eventually stable communication with a majority after healing. Keep the simulator transport available for [distributed testing](../D04-simulation/README.md).

**Boundary check** — Partition the leader from both peers. Elect a new leader on the majority side, commit one update, reconnect and restart the old leader. Check committed prefixes agree before comparing client-visible replies.

<!-- Generated source links · npm run knowledge:sync -->

[@raft]: https://raft.github.io/raft.pdf
[@pdos-6-824]: https://pdos.csail.mit.edu/6.824/
