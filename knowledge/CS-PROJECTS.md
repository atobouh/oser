# Nine new systems projects

[Browse the three branches](http://127.0.0.1:4342/#computer-architecture) · [Try the query goal](http://127.0.0.1:4342/goals/query-cost/) · [Inspect coverage](COVERAGE.md)

**Where I would start the review** — Take [one-bit addition](http://127.0.0.1:4342/cpu/adder/) into Workshop and open Tests. Then try to predict [which instruction survives a jump](http://127.0.0.1:4342/pipeline/redirect/), [whether the unused arm fails](http://127.0.0.1:4342/interpreter/resolve/) and [which transfer must roll back](http://127.0.0.1:4342/transactions/transfer/). These are three different ways to ask what a machine actually does with a program.

## Why these subjects

I looked for a mechanism a learner already encounters in OSER but cannot yet build, a small artifact that exposes that mechanism and a way to check an answer without trusting a solution. The [CS2023 curriculum report](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm) provided an independent scope check, especially its architecture and organization, foundations of programming languages and data management sections. The order, mini-projects, teaching formats and test inputs below are editorial choices for OSER.

| The learner already has | The missing question | A place to enter |
| --- | --- | --- |
| [Bytes](../curriculum/01-unix-tools/01e.md), [loads](../curriculum/06-memory/06a.md) and [cache traces](../curriculum/A01-cpu/A01d.md) | What happens between an instruction word and a completed change to memory? | Start the [CPU](../curriculum/cpu/README.md) once bit operations and arrays are familiar |
| [Shell trees](../curriculum/04-shell/04i.md) and an [object pool](../curriculum/05-allocators/05c.md) | How can two ways of running an expression agree? When is a value safe to reclaim? | Start the [interpreter](../curriculum/interpreter/README.md) after byte buffers. Bring in the pool for the [collector](../curriculum/collector/README.md) |
| [Binary records](../curriculum/08-records/08d.md), a [directory index](../curriculum/S01-filesystem/S01d.md) and [journal recovery](../curriculum/S02-storage/S02b.md) | How are records found, combined and updated when several people want them? | Start a [page index](../curriculum/bplus/README.md) after record parsing, or start a [query](../curriculum/query/scan.md) with two arrays |

The ten Foundation projects stay in place. No student has to finish all of Foundation or follow the branches in a prescribed order. Each branch has four mini-projects and one final per project. A reader can bring forward code or use the fixture in a brief. The small contracts are shared at the project level so a later assignment can link to the exact specification.

## Computer Architecture

[Nand2Tetris](https://www.nand2tetris.org/course) connects logic, storage, a computer and an assembler. Michigan’s [assembler and linker project](https://eecs370.github.io/project_2_spec/) separates addressing inside a file from placement across files. [Brown’s pipeline notes](https://cs.brown.edu/courses/csci1952y/2024/notes/pipelined_cpu.html) work through bypass and stall decisions. I reduced the machine to seven operations so the same small test programs can move through three implementations.

| Build | What is new | Evidence worth keeping |
| --- | --- | --- |
| [16-bit CPU](../curriculum/cpu/README.md) | Truth tables, carries, clock edges and legal encodings | Check every possible word, then [trace](../curriculum/cpu/run.md) the PC and the effect of each completed instruction |
| [Assembler and linker](../curriculum/linker/README.md) | Two passes, symbols, module placement and relocations | [Move a module](../curriculum/linker/image.md). The target changes and the store still reaches the same data word |
| [Pipeline](../curriculum/pipeline/README.md) | Forwarding, a load stall, invalidating younger work and retirement | [Compare](../curriculum/pipeline/compare.md) every visible event with the first machine, including a skipped invalid word |

The teaching CPU has writable register zero, word addresses and three pipeline stages. A learner reading [RV32I](https://docs.riscv.org/reference/isa/v20260120/unpriv/rv32.html) should specifically compare its zero register and instruction encoding. The new machine supports neither RISC-V binaries nor ELF. [ELF relocations](https://gabi.xinuos.com/elf/06-reloc.html) provide the more general case after a single absolute patch is clear.

## Languages and Runtimes

The [LLVM tutorial](https://llvm.org/docs/tutorial/MyFirstLanguageFrontend/LangImpl02.html) uses expression parsing to teach program structure. [Cornell’s environment model](https://cs3110.github.io/textbook/chapters/interp/environment.html) describes lexical binding. The [JVM specification](https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html) supplies a deeper example of bytecode verification, and [Cornell’s collection notes](https://www.cs.cornell.edu/courses/cs4120/2023sp/notes/gc/) explain the gap between reachability and future use.

| Build | What is new | Evidence worth keeping |
| --- | --- | --- |
| [Interpreter](../curriculum/interpreter/README.md) | Token spans, recursive descent, shadowing and evaluation order | [Change one conditional](../curriculum/interpreter/run.md). A missing name is a static error even when arithmetic in the same arm would be skipped |
| [Compiler and VM](../curriculum/bytecode/README.md) | Postorder emission, forward patches and stack states at control-flow joins | [Compare two evaluators](../curriculum/bytecode/compare.md), including error locations. Keep hand-computed results to catch shared parser mistakes |
| [Tracing garbage collector](../curriculum/collector/README.md) | Tagged references, roots, cycles, temporary protection and collection costs | [Force collection](../curriculum/collector/runtime.md) at every allocation. A live pair must survive and an unreachable cycle must disappear |

A forward-only bytecode language lets learners reason about join states in one pass. Loops, functions and escaping closures deserve further design before they enter that contract. The collector uses a separate tiny instruction driver so extending the arithmetic language is optional. Read [LLVM on reporting roots](https://llvm.org/docs/GarbageCollection.html) after seeing a temporary child disappear.

## Database Systems

Berkeley’s notes on [B+ trees](https://cs186berkeley.net/notes/note4/), [joins](https://cs186berkeley.net/notes/note9/), [conflicts](https://cs186berkeley.net/notes/note11/) and [locks](https://cs186berkeley.net/notes/note12/) supply the main sequence. [SQLite’s query planner](https://www.sqlite.org/queryplanner.html) and [PostgreSQL EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html) offer production examples. The central distinction is between finding a record, computing an answer and preserving the meaning of an update.

| Build | What is new | Evidence worth keeping |
| --- | --- | --- |
| [B+ tree](../curriculum/bplus/README.md) | Fixed page budget, separator equality, balanced bulk loading and linked scans | [Reopen only the bytes](../curriculum/bplus/check.md). Break a sibling link while leaving point lookups intact |
| [Query engine](../curriculum/query/README.md) | Pull iterators, join multiplicity, grouping and plan costs | [Run the same query three ways](../curriculum/query/compare.md). Compare pairs and groups before comparing work |
| [Transaction scheduler](../curriculum/transactions/README.md) | Conflict order, shared and exclusive ownership, undo and wait cycles | [Replay competing transfers](../curriculum/transactions/transfer.md). Abort a deadlock victim and compare the surviving writes with a serial execution |

An immutable index keeps page layout independent of concurrent splits. The isolated transfer simulation holds all locks to the end, a [rigorous two-phase locking rule](https://web.cs.ucla.edu/classes/fall09/cs143/notes/2pl-handout.pdf#page=4). A fixed key set excludes phantom rows. Crash safety remains with the existing recovery work. The [query cost goal](goals/query-cost.md) links the earlier hash table and binary reader to twelve assignments in all.

## What I would test with a learner

- Can they start the adder after byte buffers, and explain an unused field by the decoder?
- Can they distinguish the time when a name is checked from the time an expression runs?
- Can they explain how an ordered leaf chain can fail even while every point lookup works?
- Can they explain why a wait cycle and a conflict cycle answer different questions?

The next case for expanding these branches would be a real failure the current models cannot express. Examples include a branch predictor that makes different mistakes on two workloads, a closure that outlives its caller, and a range query that misses a concurrent insertion. Embedded devices, compression and other CS areas remain open to future projects. The current selection keeps all nine artifacts usable with small local inputs and no extra hardware.

## Verification and limits

The baseline for this addition is local commit `f6a89a3`. The 185 earlier exercise files in the ZIP match byte for byte. The 45 new tasks have 90 explained review questions, 90 exercise-specific concept sections and 33 new shared definitions. There are 42 additional source addresses. The existing five paths and three goals retain their steps. The [coverage table](COVERAGE.md) shows the new paths and their assumptions.

One assignment per new project has a [portable test table](AUTHORING.md#optional-workshop-tests). I checked the 58 expected results with small local calculations, traces and SQLite queries. I also checked all 65,536 instruction encodings, pipeline cycle counts, B+ tree group sizes for 0 through 1,000 records, and all 45 new local reader, search, editor and discussion destinations. The adder’s six cases ran in the actual browser compiler with a separate reference program. These checks do not amount to completing all nine projects, running every solution in the browser or observing a learner. The exercises deliberately leave implementation choices open.
