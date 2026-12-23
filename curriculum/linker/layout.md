# Place modules and apply fixups

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Concatenate modules in input order. Assign each a base from the lengths before it. Collect absolute definitions, validate the image and patch each symbolic jump. Reject duplicate definitions, unresolved references, offsets outside their module and two patches on one site.

## Expected behavior

Place two words before a module with `here:`, `JZ r1 here`. Its base and here are both 2. The third word becomes `5402`. An image of 257 words must fail before publication.

## Concepts to learn

1. **Placement** <!-- use bases | relocations checked -->

   Use wide host counters for total length and local offsets. A 256-word image fits even though 256 itself is an invalid address.\
   **Read** — [EECS 370 · linker layout][@eecs-link]

2. **Field integrity** <!-- use preserve | relocations bits validation -->

   Only accept a patch on a legal JZ with a blank low byte. Replace that field and verify that decoding still selects the same register.\
   **Read** — [ELF · relocation types and application][@elf-reloc]

<details><summary>Review questions</summary>
<details><summary>Can a definition equal the module length?</summary>No. It would point outside this module, possibly at the following module.</details>
<details><summary>When should a second global definition fail?</summary>During symbol collection, even if no instruction refers to the name.</details>
</details>

**Scope** — Produce a fresh image or an error. Leave the caller’s modules unchanged.

<!-- Generated source links · npm run knowledge:sync -->

[@eecs-link]: https://eecs370.github.io/project_2_spec/
[@elf-reloc]: https://gabi.xinuos.com/elf/06-reloc.html
