# CPU and SIMD optimization of a word counter

**Path** — Systems Performance

**Environment** — Apple silicon or x86-64 Linux\
**Builds on** — [Unix tools](../01-unix-tools/README.md) · [Allocators](../05-allocators/README.md)

Rebuild `wc` using one native route, AArch64 on Apple silicon or x86-64 on System V Linux. Compare processing one byte at a time with single instruction, multiple data (SIMD), which lets one instruction work on several bytes at once.

**Before you start** — Recover the [scalar word counter](../01-unix-tools/01d.md) or write a short reference scan with the same ASCII whitespace rules. Confirm boundary behavior before inspecting assembly.

**First pass** — Choose the ABI and vector instructions for your target. The locality experiment and cache simulator run on any CPU. On other targets, compare the scalar loop with compiler vectorization and inspect the generated code.

1. [Call an ARM64 or x86-64 assembly routine from C](A01a.md)
1. [Benchmark array access patterns and compiler optimizations](A01b.md)
1. [Count matching bytes with Neon or SSE2 intrinsics](A01c.md)
1. [Simulate cache hits, misses and LRU eviction](A01d.md)

**[Final project · Implement and benchmark scalar and SIMD word counting](A01-final.md)**

**Read and investigate** — Inspect the tail handling in [musl · strlen][@git-strlen-c]. Identify assumptions the library can make that your length-bounded input cannot. Compare a scalar and a vectorized run on the same short input.

<!-- Generated source links · npm run knowledge:sync -->

[@git-strlen-c]: https://git.musl-libc.org/cgit/musl/tree/src/string/strlen.c
