# Processor design and translation

## Boolean logic and selection

**Key** logic · **Needs** bits

A combinational circuit computes a result from its current inputs. A multiplexer uses a control bit to choose one of two signals. A truth table makes every choice explicit.

**Try it** — List all eight combinations of two data bits and a selector. Check which output rows change if you exchange the data inputs.

**Start with** — [Nand2Tetris · logic gates and multiplexers][@nand-logic]

## Adders and fixed-width arithmetic

**Key** alu · **Needs** logic, integers · **Part of** logic

A full adder consumes two bits and a carry. Its low bit goes into the answer and its carry feeds the next column. Dropping the last carry leaves the sum modulo the word size.

**Try it** — Add 1111 and 0001 in four columns. Compare the carry out with the one from 0111 plus 0001. Which sum overflows a signed four-bit number?

**Start with** — [Nand2Tetris · half adder through ALU][@nand-alu]

## Registers and next-state logic

**Key** clocked · **Needs** state, logic · **Part of** instructions

A clocked register captures an input at an edge and retains it until the next update. In a simulator, each component computes its next value from one snapshot of the old state.

**Try it** — Swap two registers in a single tick. Compare the result with two assignments that read the changing register array.

**Start with** — [Nand2Tetris · registers and memory][@nand-memory]

## Instruction sets and decoding

**Key** isa · **Needs** instructions, bits · **Part of** instructions

An instruction set defines what each legal word does to registers, memory and control flow. A decoder turns bits into an operation and its operands. The same visible effects can take different numbers of cycles.

**Try it** — Draw two layouts with the same high four opcode bits. Use the lower field as a register number in one and a constant in the other. Which bits are reserved?

**Start with** — [EECS 370 · instruction formats and simulator][@eecs-machine]

## Symbols and binding

**Key** symbols · **Needs** linkage · **Part of** linkage

A symbol associates a name with a definition or records an unresolved reference. Local scope allows different files to reuse a name. A linker needs rules for choosing among visible definitions.

**Try it** — Make two files with a private label called loop. Rename both labels to one exported name and predict which references become ambiguous.

**Start with** — [ELF · symbol table entries and binding][@elf-symbols]

## Relocation records

**Key** relocations · **Needs** symbols, isa · **Part of** linkage

A relocation identifies a field to fix after placement, the symbol it names and the calculation for its value. An absolute address changes when its target moves. A relative displacement can stay fixed when both ends move together.

**Try it** — Move a reference and its target forward by four words. Recalculate the target address and its distance from the next instruction.

**Start with** — [ELF · relocation entries][@elf-reloc]

## Pipelining and retirement

**Key** pipeline · **Needs** isa, clocked · **Part of** instructions

Pipelining overlaps different stages of successive instructions. Retirement records an instruction’s architectural effect in program order on a simple in-order core. Filling and draining the stages still take cycles.

**Try it** — Draw three columns for fetch, execute and retirement. Count the cycles for one instruction and for four independent instructions.

**Start with** — [Brown · step 1, pipeline registers][@brown-pipe]

## Data hazards and forwarding

**Key** forwarding · **Needs** pipeline · **Part of** pipeline

A consumer may need a register before a preceding instruction writes it. A bypass can forward an available result. When the value is still being computed, the consumer has to wait.

**Try it** — Draw the production and consumption cycles for an addition followed by a use. Move production one cycle later and mark the first cycle the use can proceed.

**Start with** — [Brown · forwarding and load stalls][@brown-pipe]

## Control hazards and squashing

**Key** squash · **Needs** pipeline · **Part of** pipeline

When a branch redirects execution, younger instructions fetched along the wrong path must lose permission to change visible state. A valid bit lets a stage carry an empty slot.

**Try it** — Put a store just after a taken jump. Mark the point at which its validity must be cleared to keep memory unchanged.

**Start with** — [EECS 370 · control hazards and halting][@eecs-pipe]

<!-- Generated source links · npm run knowledge:sync -->

[@nand-logic]: https://www.nand2tetris.org/project01
[@nand-alu]: https://www.nand2tetris.org/project02
[@nand-memory]: https://www.nand2tetris.org/project03
[@eecs-machine]: https://eecs370.github.io/project_1_spec/
[@elf-symbols]: https://gabi.xinuos.com/elf/05-symtab.html
[@elf-reloc]: https://gabi.xinuos.com/elf/06-reloc.html
[@brown-pipe]: https://cs.brown.edu/courses/csci1952y/2024/notes/pipelined_cpu.html
[@eecs-pipe]: https://eecs370.github.io/project_3_spec/
