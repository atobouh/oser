# Resolve forward and backward labels

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Make a first pass to assign zero-based instruction offsets to labels. Make a second pass to substitute offsets in jumps within this single module. Reject repeated labels, undefined names and trailing labels with no instruction.

## Expected behavior

The lines `JZ r0 done`, `again:`, `JZ r1 again`, `done:`, `HALT` produce `5002 5401 f000`. Adding a blank line before done has no effect.

## Concepts to learn

1. **Name to offset** <!-- use definition | symbols hash -->

   Map a label to the number of emitted words so far. Store the defining line too. A duplicate error can show both locations.\
   **Read** — [ELF · symbol names and values][@elf-symbols]

2. **Forward reference** <!-- use passes | symbols linkage -->

   Discover definitions before deciding that a name is missing. Compare the work of a second scan with keeping a list of unresolved uses.\
   **Read** — [EECS 370 · symbolic addresses and labels][@eecs-machine]

<details><summary>Review questions</summary>
<details><summary>Can two different labels name one instruction?</summary>Yes. Consecutive labels do not advance the offset.</details>
<details><summary>What value does a backward jump encode?</summary>The absolute word address of its target. This instruction set has no signed branch displacement.</details>
</details>

**Scope** — Treat the first word as address zero. Limit a module to 256 words.

<!-- Generated source links · npm run knowledge:sync -->

[@elf-symbols]: https://gabi.xinuos.com/elf/05-symtab.html
[@eecs-machine]: https://eecs370.github.io/project_1_spec/
