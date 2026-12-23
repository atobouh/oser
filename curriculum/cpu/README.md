# A 16-bit CPU simulator

**Path** — Computer Architecture

**Environment** — C17 or C++20 · Workshop or a local compiler\
**Builds on** — [Unix tools](../01-unix-tools/README.md) · [Byte buffers](../02-text/README.md)

How does one word cause a register to change? Build a software model from one-bit addition up to a program that can read, branch and store a result. Save the trace. Later you can [assemble the same program](../linker/README.md) and [overlap its instructions](../pipeline/README.md).

## Machine contract

Use a software model with four writable 16-bit registers `r0` through `r3`, a program counter (PC) starting at zero and 256 data words. All start at zero. Load a separate array of 1 to 256 instruction words. Word addresses start at zero. The PC is a host integer wide enough to hold 256. Fetching outside the loaded program faults.

| Operation | High nibble | Effect |
| --- | --- | --- |
| `NOP` | 0 | Advance only |
| `LDI x n` | 1 | Put unsigned byte n into register x |
| `ADD x y` | 2 | Add register y to x modulo 65536 |
| `LD x n` | 3 | Copy data word n to x |
| `ST x n` | 4 | Copy x to data word n |
| `JZ x n` | 5 | Jump to absolute instruction n if x holds zero |
| `HALT` | F | Stop successfully |

The high nibble is bits 15–12. Put x in 11–10, y in 9–8 and n in 7–0, counting from the low bit. Unused fields must be zero. Reject all other encodings. A successful instruction advances the PC by one unless a taken branch replaces it or HALT leaves it in place. A bad fetch or decode leaves the state unchanged. The next fetch detects an out-of-program branch target.

## Project steps

**Before you start** — Write 0x1407 as four groups of four bits. Decode it with the table and compare with `LDI r1 7`. No hardware or assembly experience is required.

**First pass** — Use small arrays of hexadecimal words directly in a test. Keep the original memory and a single-step function so another simulator can replay the same case.

1. [Build an adder one bit at a time](adder.md)
1. [Commit a register update on a clock edge](registers.md)
1. [Decode and validate an instruction word](decode.md)
1. [Execute one instruction and report its effects](step.md)

**[Final project · Run and trace a complete machine program](run.md)**

**Read and investigate** — Compare the register fields and immediate values in [RV32I · base instruction formats][@rv32i] with this small teaching machine. Our register zero is writable.

<!-- Generated source links · npm run knowledge:sync -->

[@rv32i]: https://docs.riscv.org/reference/isa/v20260120/unpriv/rv32.html
