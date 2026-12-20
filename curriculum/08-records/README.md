# 08 · C++ resource management and binary record library

**Path** — Foundation
**Environment** — First C++20 project\
**Builds on** — [01](../01-unix-tools/README.md) · [02](../02-text/README.md) · [05](../05-allocators/README.md)

Build a small library for inspecting binary records from files and memory. First wrap an operating system resource in an object. Then let the object manage cleanup so the parser can focus on data. Use a C++20 compiler and the standard library. This is the first C++ project. Start with the C resource contract you already know. Read about classes and destructors before writing the first owner. References, moves, views and templates follow in separate mini-projects.

**First pass** — Keep the library small enough to reuse in the search engine. Allocation tuning is optional.

- [08a · Manage a file descriptor with a C++ RAII wrapper](08a.md)
- [08b · Transfer byte buffer ownership with C++ move semantics](08b.md)
- [08c · Read a memory-mapped file through a bounded view](08c.md)
- [08d · Parse length-prefixed binary records with C++ templates](08d.md)
- [08e · Switch between file and memory sources with virtual dispatch](08e.md)
- [08f · Replace a record source with strong exception safety](08f.md)
- [08g · Compare C++ templates and `std::function` for record visitors · Optional](08g.md)
- **[08 final · Package `librecords` and call C code from C++](08-final.md)**

**Read and investigate** — Compare who owns backing bytes in [LLVM · MemoryBuffer](https://github.com/llvm/llvm-project/blob/main/llvm/include/llvm/Support/MemoryBuffer.h) and your mapping class. Run the malformed input through both of your clients. Trace the destructor sequence for the error path.
