# A pipelined CPU simulator

**Path** — Computer Architecture

**Environment** — C17 or C++20 · Workshop or a local compiler\
**Builds on** — [16-bit CPU](../cpu/README.md)

Overlap instructions without changing the result of a [16-bit program](../cpu/README.md#machine-contract). Compare the sequence of completed instructions with the original one-step machine. Use raw words or load an image from [the linker](../linker/image.md).

## Timing model

Fetch (F) reads one word and predicts the next address in sequence. Execute (E) decodes, reads registers, computes sums and resolves jumps. Retire (R) applies writes, performs data memory accesses and reports completed instructions in order. Instructions take one cycle per stage unless held. Use separate instruction and data memory.

Each cycle begins with old register values. A result computed in E can feed the following E from the R input. A load becomes available only at the end of R. A taken jump cancels F and fetches the target next cycle. HALT and faults cancel younger work and stop only in R. Count the first fetch as cycle one and include the last retirement.

## Project steps

**Before you start** — Draw three columns on paper. Place two NOPs and a HALT one row apart. Identify the cycle that first contains three instructions.

**First pass** — Use two latches, F to E and E to R. Each holds a valid bit, the original PC and enough information to complete that stage. Compute next state separately.

1. [Move independent instructions through three stages](stages.md)
1. [Forward arithmetic results into dependent operations](bypass.md)
1. [Hold a consumer until a load completes](stall.md)
1. [Squash the wrong path after a branch](redirect.md)

**[Final project · Check retirement against a sequential CPU](compare.md)**

**Read and investigate** — Compare this model with [Brown’s five-stage processor][@brown-pipe]. Identify where its memory read completes and where it decides a branch. Recalculate timing before borrowing any hazard rule.

<!-- Generated source links · npm run knowledge:sync -->

[@brown-pipe]: https://cs.brown.edu/courses/csci1952y/2024/notes/pipelined_cpu.html
