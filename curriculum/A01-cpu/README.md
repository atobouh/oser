# A01 · CPU and SIMD optimization of a word counter

**Path** — Systems Performance

**Environment** — Apple silicon or x86-64 Linux\
**Builds on** — [01](../01-unix-tools/README.md) · [05](../05-allocators/README.md)

Rebuild `wc` using one native route, AArch64 on Apple silicon or x86-64 on System V Linux. Compare processing one byte at a time with single instruction, multiple data (SIMD), which lets one instruction work on several bytes at once.

**First pass** — Choose the ABI and vector instructions for your target. The locality experiment and cache simulator run on any CPU. On other targets, compare the scalar loop with compiler vectorization and inspect the generated code.

- [A01a · Call an ARM64 or x86-64 assembly routine from C](A01a.md)
- [A01b · Benchmark array access patterns and compiler optimizations](A01b.md)
- [A01c · Count matching bytes with Neon or SSE2 intrinsics](A01c.md)
- [A01d · Simulate cache hits, misses and LRU eviction](A01d.md)
- **[A01 final · Implement and benchmark scalar and SIMD word counting](A01-final.md)**

**Read and investigate** — Inspect the tail handling in [musl · strlen](https://git.musl-libc.org/cgit/musl/tree/src/string/strlen.c). Identify assumptions the library can make that your length-bounded input cannot. Compare a scalar and a vectorized run on the same short input.
