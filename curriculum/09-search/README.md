# Parallel file search engine in C++

**Path** — Foundation\
**Builds on** — [Binary records](../08-records/README.md)

Start with a C++ program that searches one file. Then divide files among threads, independent paths of execution in the same process, and collect the results without losing matches.

**Before you start** — Start with a single-thread search result you can trust. Check ownership by closing the input before reporting a copied match. Add a one-slot queue and a shutdown rule before trying more threads.

**First pass** — Use [line reversal](09a.md) and [file search](09b.md) as short integration exercises. Complete the search with [the mutex-protected work queue](09e.md). For the optional [multi-producer queue comparison](09i.md), try [the atomic ring buffer](09g.md) first.

1. [Reverse input lines with `std::string` and `std::vector`](09a.md)
1. [Search a text file with C++ streams and predicates](09b.md)
1. [Implement a fixed-capacity circular queue with C++ templates](09c.md)
1. [Compare mutexes and atomic counters across threads](09d.md)
1. [Synchronize a bounded work queue with condition variables](09e.md)
1. [Compare mutexes and reader-writer locks on a shared index · Optional](09f.md)
1. [Implement a single-producer, single-consumer ring with atomics · Optional](09g.md)
1. [Find approximate word matches with edit distance · Optional](09h.md)
1. [Compare mutex and lock-free multi-producer queues · Optional](09i.md)

**[Final project · Search files in parallel with a worker pool and bounded queues](09-final.md)**

**Read and investigate** — Pause a shutdown with a producer blocked on a full queue. Capture all thread stacks with GDB or LLDB and name the event each thread needs. Compare the wakeup logic with [LLVM · ThreadPool][@github-threadpool-cpp]. Preserve a one-slot shutdown test.

<!-- Generated source links · npm run knowledge:sync -->

[@github-threadpool-cpp]: https://github.com/llvm/llvm-project/blob/main/llvm/lib/Support/ThreadPool.cpp
