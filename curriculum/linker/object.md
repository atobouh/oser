# Emit symbols and relocation records

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Change the assembler to emit a relocatable module. Export each definition with its local offset. For each symbolic jump, record the local word offset and name and leave the low byte zero. Keep numeric targets literal. Allow unresolved references until linking.

## Expected behavior

`start:`, `JZ r1 start`, `JZ r2 next`, `JZ r3 4` emit `5400 5800 5c04`, definition `start=0` and patches `(0,start)` and `(1,next)`.

## Concepts to learn

1. **Relative definitions** <!-- use local | symbols linkage -->

   The same-module definition is known but its final base is still missing. Preserve a patch even when the target happens to have offset zero.\
   **Read** — [EECS 370 · object file and relocation table][@eecs-link]

2. **Patch sites** <!-- use patch | relocations isa -->

   An entry names the word to change and the definition to find. Keep those two offsets separate and retain the original register bits.\
   **Read** — [ELF · relocation offset and symbol index][@elf-reloc]

<details><summary>Review questions</summary>
<details><summary>Why leave the numeric 4 alone?</summary>A literal requests address 4 in the final image regardless of module placement.</details>
<details><summary>Can the linker discover patches by searching for zero bytes?</summary>No. Zero is also a legal literal and a legitimate resolved address.</details>
</details>

**Scope** — Use one code section and one absolute-byte relocation type. Pass the module to the next exercise in memory.

<!-- Generated source links · npm run knowledge:sync -->

[@eecs-link]: https://eecs370.github.io/project_2_spec/
[@elf-reloc]: https://gabi.xinuos.com/elf/06-reloc.html
