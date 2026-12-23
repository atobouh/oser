# A tracing garbage collector

**Path** — Languages and Runtimes

**Environment** — C17 or C++20 · Workshop or a local compiler\
**Builds on** — [Memory allocators](../05-allocators/README.md) · [Bytecode machine](../bytecode/README.md)

Write a runtime that can reclaim a cycle without losing a live value. Build a small heap of pairs, then collect while a stack machine constructs a nested pair. Keep the heap independent of the language parser.

A value is a tagged integer, nil or a reference. A reference names a slot and its generation. Each occupied slot holds two values and a mark bit. A root is a currently usable value in an active stack or an explicitly protected temporary. Follow only references. Pause execution for the entire collection.

**Before you start** — Draw three slots. Make two refer to one another and keep a stack reference only to the third. Circle what the program can still reach.

**First pass** — Pass a short array of roots directly. Use a fixed array of heap slots and scan for the lowest available slot. Add automatic collection after manual tests pass.

1. [Allocate tagged pairs in a fixed heap](handles.md)
1. [Trace all objects reachable from the roots](mark.md)
1. [Sweep unmarked slots and reset survivors](reclaim.md)
1. [Keep temporary values alive across allocation](protect.md)

**[Final project · Collect garbage while a stack machine constructs values](runtime.md)**

**Read and investigate** — Study [Cornell’s mark-and-sweep diagrams][@cornell-gc]. Then look at [LLVM’s description of stack roots][@llvm-gc] and list the places your own runtime must report.

<!-- Generated source links · npm run knowledge:sync -->

[@cornell-gc]: https://www.cs.cornell.edu/courses/cs4120/2023sp/notes/gc/
[@llvm-gc]: https://llvm.org/docs/GarbageCollection.html
