# 09 · Parallel file search engine in C++

**Path** — Foundation\
**Builds on** — [08](../08-records/README.md)

Start with a C++ program that searches one file. Then divide files among threads, independent paths of execution in the same process, and collect the results without losing matches.

**First pass** — Use 09a and 09b as short integration exercises. Complete the search with the locked queue from 09e. For the optional queue comparison in 09i, try 09g first.

- [09a · Reverse input lines with `std::string` and `std::vector`](09a.md)
- [09b · Search a text file with C++ streams and predicates](09b.md)
- [09c · Implement a fixed-capacity circular queue with C++ templates](09c.md)
- [09d · Compare mutexes and atomic counters across threads](09d.md)
- [09e · Synchronize a bounded work queue with condition variables](09e.md)
- [09f · Compare mutexes and reader-writer locks on a shared index · Optional](09f.md)
- [09g · Implement a single-producer, single-consumer ring with atomics · Optional](09g.md)
- [09h · Find approximate word matches with edit distance · Optional](09h.md)
- [09i · Compare mutex and lock-free multi-producer queues · Optional](09i.md)
- **[09 final · Search files in parallel with a worker pool and bounded queues](09-final.md)**

**Read and investigate** — Pause a shutdown with a producer blocked on a full queue. Capture all thread stacks with GDB or LLDB and name the event each thread needs. Compare the wakeup logic with [LLVM · ThreadPool](https://github.com/llvm/llvm-project/blob/main/llvm/lib/Support/ThreadPool.cpp). Preserve a one-slot shutdown test.
