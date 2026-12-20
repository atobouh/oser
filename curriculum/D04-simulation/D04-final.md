# Replay distributed failures and verify operation histories

**Platform** — macOS or Linux · C++20 · local simulation

## Description

Build `replay` to run a recorded scenario against [Raft](../D02-consensus/README.md), then against one key in [the sharded store](../D03-shards/README.md). Correlate client request IDs, placement versions, terms, applied log indexes and replies. Save a failing seed and remove unrelated events while preserving the same failure. Keep the original trace if removing an event makes the remaining schedule impossible.

## Expected behavior

Use a local test double that returns one stale read. Find and replay the violation, then replace the double with the correct implementation. Report safety during the partition and time to resume service after healing separately.

## Concepts to learn

1. **Reproducible regression traces and recovery time**

   Keep the smallest useful trace with the expected outcome. Measure time to a successful operation after restoring a majority and distinguish an incomplete history from an actual consistency violation.\
   **Book** — [*Site Reliability Engineering* · Ch. 17 · Types of Software Testing](https://sre.google/sre-book/testing-reliability/)\
   **Also** — [FoundationDB · testing](https://apple.github.io/foundationdb/testing.html), [MIT · distributed systems](https://pdos.csail.mit.edu/6.824/)

2. **Limits of execution history analysis**

   A failing history disproves the claimed behavior for that execution. A timeout with a lost reply leaves an unknown outcome. Preserve incomplete calls, cluster events and the checker’s decision separately so you can distinguish a real violation from missing evidence.\
   **Book** — *DDIA* · Ch. 9 · Linearizability\
   **Also** — [Porcupine · executable models](https://github.com/anishathalye/porcupine)

**Scope** — One short history per key. Keep a run manifest with the revision, initial state, seed and choice of fault. Preserve the exact event schedule as well as the seed. A passing sample covers only the executions tested.
