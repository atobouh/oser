# Move independent instructions through three stages

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Model fetch, execute and retirement for NOP, LDI and HALT. Print the PC in each stage before every edge. Stop fetching younger work when HALT reaches E, let older work finish and count retired instructions.

## Expected behavior

`1003 1404 f000` takes five cycles. Cycle 3 has PC 2 in F, 1 in E and 0 in R. Registers r0 and r1 finish with 3 and 4.

## Concepts to learn

1. **Latch boundaries** <!-- use tick | pipeline clocked -->

   Build next latches only from the current snapshot. A value fetched this cycle cannot also enter retirement this cycle.\
   **Read** — [Brown · step 1, pipeline registers][@brown-pipe]

2. **Empty slots** <!-- use valid | pipeline state -->

   An invalid slot moves no instruction. A real NOP can have zero bits everywhere and must still count when it retires.\
   **Read** — [EECS 370 · simulator loop and halting][@eecs-pipe]

<details><summary>Review questions</summary>
<details><summary>How long does a lone HALT take?</summary>Three cycles. It has to reach retirement.</details>
<details><summary>Can an empty slot be counted as a NOP?</summary>No. A NOP belongs to the program and has its own PC.</details>
</details>

**Scope** — Use independent operations. Keep the sequential implementation unchanged for comparison.

<!-- Generated source links · npm run knowledge:sync -->

[@brown-pipe]: https://cs.brown.edu/courses/csci1952y/2024/notes/pipelined_cpu.html
[@eecs-pipe]: https://eecs370.github.io/project_3_spec/
