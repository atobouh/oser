# C++ resource management and binary record library

**Path** — Foundation
**Environment** — First C++20 project\
**Builds on** — [Unix tools](../01-unix-tools/README.md) · [Byte buffers](../02-text/README.md) · [Allocators](../05-allocators/README.md)

Build a small library for inspecting binary records from files and memory. First wrap an operating system resource in an object. Then let the object manage cleanup so the parser can focus on data. Use a C++20 compiler and the standard library. This is the first C++ project. Start with the C resource contract you already know. Read about classes and destructors before writing the first owner. References, moves, views and templates follow in separate exercises.

**Before you start** — Before managing an OS handle, compile a small C++ function accepting a string by value, then by reference. Predict the effect of appending in each version. The optional [C++ practice set](../cpp-practice/README.md) lets you try this without file I/O.

**First pass** — Keep the library small enough to reuse in the search engine. Allocation tuning is optional.

1. [Manage a file descriptor with a C++ RAII wrapper](08a.md)
1. [Transfer byte buffer ownership with C++ move semantics](08b.md)
1. [Read a memory-mapped file through a bounded view](08c.md)
1. [Parse length-prefixed binary records with C++ templates](08d.md)
1. [Switch between file and memory sources with virtual dispatch](08e.md)
1. [Replace a record source with strong exception safety](08f.md)
1. [Compare C++ templates and `std::function` for record visitors · Optional](08g.md)

**[Final project · Package `librecords` and call C code from C++](08-final.md)**

**Read and investigate** — Compare who owns backing bytes in [LLVM · MemoryBuffer][@github-memorybuffer-h] and your mapping class. Run the malformed input through both of your clients. Trace the destructor sequence for the error path.

<!-- Generated source links · npm run knowledge:sync -->

[@github-memorybuffer-h]: https://github.com/llvm/llvm-project/blob/main/llvm/include/llvm/Support/MemoryBuffer.h
