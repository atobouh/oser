# Build a conflict graph from a history

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Take a completed schedule of primitive reads and writes. For each earlier and later operation from different transactions on the same key, add an edge from earlier to later if either writes. Include transactions with no edges. Return a topological order or a concrete cycle with the keys that caused it.

## Expected behavior

`R1(x) W2(x) R2(y) W1(y)` creates 1 to 2 on x and 2 to 1 on y. In `R1(x) R2(x) W2(x)` the only edge is 1 to 2.

## Concepts to learn

1. **Conflicting operations** <!-- use conflict | serial graph -->

   Two reads can trade places without changing a value. Moving a write past another operation on the same item can change a read or the final state.\
   **Read** — [Berkeley CS 186 · conflict serializability][@db-conflicts]

2. **Explain a cycle** <!-- use sort | order serial -->

   A topological sort supplies one legal serial order when possible. A cycle rules out conflict equivalence to a serial order. More general notions of equivalence can give a different answer.\
   **Read** — [Berkeley CS 186 · conflict dependency graph][@db-conflicts]

<details><summary>Review questions</summary>
<details><summary>Do operations on different keys conflict in this model?</summary>No. Keys are independent data items and there are no range predicates.</details>
<details><summary>Can a schedule have several equivalent serial orders?</summary>Yes. Independent transactions can often be placed in either order.</details>
</details>

**Scope** — Assume all input transactions committed. Compare all pairs directly before trying a faster algorithm.

## Workshop tests

Read space-separated operations such as `R1(x)`, using one-digit transaction IDs and a single lowercase key letter. Print `acyclic` or `cycle` for the conflict graph. For these optional checks, read one line from standard input and print only the expected line with a final newline. Exit successfully with no diagnostic output.

| Case | Standard input | Expected output |
| --- | --- | --- |
| Two readers | `R1(x) R2(x)` | `acyclic` |
| Own updates | `W1(x) R1(x) W1(x)` | `acyclic` |
| One direction | `R1(x) R2(x) W2(x)` | `acyclic` |
| Read then write | `R1(x) W2(x) R2(y) W1(y)` | `cycle` |
| Repeated key | `W1(x) W2(x) W1(x)` | `cycle` |
| Three parties | `W1(x) R2(x) W2(y) R3(y) W3(z) R1(z)` | `cycle` |

<!-- Generated source links · npm run knowledge:sync -->

[@db-conflicts]: https://cs186berkeley.net/notes/note11/
