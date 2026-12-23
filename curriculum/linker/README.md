# An assembler and static linker

**Path** — Computer Architecture

**Environment** — C17 or C++20 · Workshop or a local compiler\
**Builds on** — [16-bit CPU](../cpu/README.md) · [LRU cache](../03-cache/README.md)

Turn two assembly files into one program for the [16-bit machine](../cpu/README.md#machine-contract). Moving a file changes its instruction addresses. Find out which words must change with them.

Use one instruction or one label per line. Labels are case-sensitive ASCII letters followed by letters or digits, then a colon. Ignore blank lines. Use uppercase mnemonics, registers `r0` through `r3` and unsigned decimal bytes. Allow a label instead of a number only for the target of `JZ`. Every label is global. Each label must eventually name an instruction in its own module. Each module contributes at least one word.

**Before you start** — Hand-encode `JZ r1 7` as `5407`. Underline the low field. Build the earlier encoder or copy the machine table into a test.

**First pass** — Start with a list of strings and produce an array of words. Model the object file as a struct with words, definitions and places to patch. Keep line numbers.

1. [Translate assembly with numeric operands](encode.md)
1. [Resolve forward and backward labels](labels.md)
1. [Emit symbols and relocation records](object.md)
1. [Place modules and apply fixups](layout.md)

**[Final project · Link two modules and run the resulting image](image.md)**

**Read and investigate** — Compare a real [ELF relocation][@elf-reloc] with the record you need for one byte. Identify what an object format would also need to handle multiple sections.

<!-- Generated source links · npm run knowledge:sync -->

[@elf-reloc]: https://gabi.xinuos.com/elf/06-reloc.html
