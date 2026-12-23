# Squash the wrong path after a branch

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Implement JZ with the same forwarding and wait rules as any other consumer. Once E resolves a taken jump, discard the simultaneous fetch. Carry an invalid fetch as a potential fault until it is safe to report. A stalled branch cannot redirect yet.

## Expected behavior

`5002 4009 f000` retires only PCs 0 and 2 and takes five cycles. No store appears in the trace. Replacing the skipped word with `ffff` must also halt cleanly.

## Concepts to learn

1. **Valid before visible** <!-- use cancel | squash pipeline -->

   A fetched word can be younger than a redirect. Give invalid words and out-of-bounds fetches a fault marker that can be discarded before retirement.\
   **Read** — [Brown · step 2, control hazards][@brown-pipe]

2. **Branch dependencies** <!-- use order | squash forwarding -->

   Resolve the predicate only after the register value is ready. A zero left over from reset can cause a false jump just after a load.\
   **Read** — [EECS 370 · control hazards][@eecs-pipe]

<details><summary>Review questions</summary>
<details><summary>Why inspect the store trace if memory is still zero?</summary>Writing a zero to a zero word is invisible in the final bytes. The store should never retire.</details>
<details><summary>Should HALT report a fault on the next fetch?</summary>No. Any younger fetch is discarded when HALT reaches execute.</details>
</details>

**Scope** — Always predict fall-through. A taken branch discards F even if the target happens to equal the next PC.

<!-- Generated source links · npm run knowledge:sync -->

[@brown-pipe]: https://cs.brown.edu/courses/csci1952y/2024/notes/pipelined_cpu.html
[@eecs-pipe]: https://eecs370.github.io/project_3_spec/
