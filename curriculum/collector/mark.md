# Trace all objects reachable from the roots

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Provide a test fixture that can connect existing slots into cycles. Mark each referenced occupied slot once and use a worklist to visit its children. Treat repeated roots, self-edges and shared children as ordinary cases. Show the visited set without freeing anything.

## Expected behavior

With `A=(B,C), B=(C,nil), C=(A,4), D=(D,nil)` and roots A and B, visit exactly A, B and C. With no roots visit nothing.

## Concepts to learn

1. **Reachability** <!-- use paths | roots graph -->

   A cycle keeps itself connected. It still needs a path from outside the heap to count as live. Draw the incoming edge that starts each traversal.\
   **Read** — [Cornell · reachable objects and tracing][@cornell-gc]

2. **Discovery before traversal** <!-- use worklist | roots stack bitmap -->

   Mark before adding the object to the worklist. Count successful discoveries. A worklist with one entry per heap slot is then sufficient.\
   **Read** — [Cornell · mark phase][@cornell-gc]

<details><summary>Review questions</summary>
<details><summary>Does D’s self-reference keep D alive?</summary>No. Nothing in the root set reaches D.</details>
<details><summary>Why mark when enqueuing?</summary>A second path can arrive before the first queued entry is processed. Early marking prevents duplicate work.</details>
</details>

**Scope** — Start each independent trace with clear marks. Stop on invalid handles and do not reclaim anything after a failed trace.

## Workshop tests

Use the A through D graph above. Read a string of root labels, with `-` for none. Print the reachable labels once each, alphabetically without spaces, or `-` for none. For these optional checks, read one line from standard input and print only the expected line with a final newline. Exit successfully with no diagnostic output.

| Case | Standard input | Expected output |
| --- | --- | --- |
| No roots | `-` | `-` |
| Self loop | `D` | `D` |
| Cycle | `C` | `ABC` |
| Shared child | `AB` | `ABC` |
| Repeated roots | `BB` | `ABC` |
| Both components | `DA` | `ABCD` |

<!-- Generated source links · npm run knowledge:sync -->

[@cornell-gc]: https://www.cs.cornell.edu/courses/cs4120/2023sp/notes/gc/
