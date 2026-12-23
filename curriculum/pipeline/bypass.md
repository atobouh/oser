# Forward arithmetic results into dependent operations

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Add ADD and ST. If R is about to write an LDI or ADD result and E reads that register, select the pending value for each matching source. Carry store data through the latch and publish it in R.

## Expected behavior

`1003 2000 2000 4009 f000` stores 12 at word 9 in seven cycles. Both inputs to each doubling need the latest result.

## Concepts to learn

1. **Real source operands** <!-- use match | forwarding isa -->

   Decode the read set for each operation. Immediate bits can look like a register index even when the operation reads no register.\
   **Read** — [Brown · Ex/Ex hazards][@brown-pipe]

2. **Last writer** <!-- use value | forwarding clocked -->

   Compare the register snapshot with the pending result. Carry the chosen value with the instruction so an intervening register change cannot alter a store.\
   **Read** — [EECS 370 · data hazards and forwarding][@eecs-pipe]

<details><summary>Review questions</summary>
<details><summary>Why is r0 included in comparisons?</summary>Every register in this machine is writable, including r0.</details>
<details><summary>Which value should the second ADD read twice?</summary>Six, the pending result of the first doubling.</details>
</details>

**Scope** — Only arithmetic and immediate results can bypass here. Use no implicit write-first register file.

<!-- Generated source links · npm run knowledge:sync -->

[@brown-pipe]: https://cs.brown.edu/courses/csci1952y/2024/notes/pipelined_cpu.html
[@eecs-pipe]: https://eecs370.github.io/project_3_spec/
