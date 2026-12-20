# Implement and benchmark scalar and SIMD word counting

**Platform** — Apple silicon macOS or x86-64 Linux · C17 or C++20

## Description

If you built [the cache simulator](A01d.md), use the model to predict which cache lines a contiguous scan touches. Build `vwc` with a simple scanning mode and a vector mode for your target. Report newline, word and byte counts for files or standard input. Preserve whether the previous chunk ended inside a word. Compare both modes for correctness and speed. Select the scalar or vector function once per run through a common signature. Keep the cross-chunk word state in a caller-owned struct. Compare results on the same text split at different positions.

## Example

```console
$ printf 'one two\n' | ./vwc
1 2 8
```

## Concepts to learn

1. **SIMD whitespace classification and word boundaries**

   Combine comparisons for several whitespace characters into a lane mask. A word begins where a nonspace follows whitespace.\
   **Book** — *64-Bit ARM Assembly* · Ch. 13 · Neon\
   **Also** — [Arm Neon](https://arm-software.github.io/acle/neon_intrinsics/advsimd.html)

2. **Word counts across vector and buffer boundaries**

   Carry the preceding classification across vectors and reads. Widen counts before narrow lanes wrap.\
   **Book background** — *64-Bit ARM Assembly* · Ch. 13 · Neon · *CS:APP* · §9.11.5, p. 872\
   **Also** — [Arm Neon](https://arm-software.github.io/acle/neon_intrinsics/advsimd.html), [LLVM — AddressSanitizer](https://clang.llvm.org/docs/AddressSanitizer.html), [Arm · handling leftover elements](https://developer.arm.com/community/arm-community-blogs/b/architectures-and-processors-blog/posts/coding-for-neon---part-2-dealing-with-leftovers)

3. **Generated assembly and automatic vectorization**

   Inspect both engines to identify work the compiler already vectorized and overhead introduced at call boundaries.\
   **Books** — *64-Bit ARM Assembly* · Ch. 14 · optimizing code · *CS:APP* · §5.9, p. 536\
   **Also** — [AAPCS64](https://github.com/ARM-software/abi-aa/blob/main/aapcs64/aapcs64.rst), [LLVM vectorizers](https://llvm.org/docs/Vectorizers.html)

4. **Inner-loop and end-to-end performance measurements**

   File I/O can dominate a command even when its inner loop gets faster. Report the two timings independently.\
   **Book** — *Systems Performance* · §12.3.5, p. 662 · §12.3.9, p. 665\
   **Also** — [Benchmark guide](https://github.com/google/benchmark/blob/main/docs/user_guide.md), [C++ steady_clock](https://en.cppreference.com/w/cpp/chrono/steady_clock.html)

5. **Target ABI, instruction sets and compiler flags**

   Record the ABI, enabled instructions, compiler flags and scalar fallback. Compare equal input lengths for the scalar and native modes. Distinguish instruction throughput from a limit imposed by memory bandwidth.\
   **Book background** — *CS:APP* · §§5.7–5.9, 5.12\
   **Also** — [Intel intrinsics guide](https://www.intel.com/content/www/us/en/docs/intrinsics-guide/index.html) · [System V AMD64 ABI](https://gitlab.com/x86-psABIs/x86-64-ABI)

**Scope** — Use ASCII whitespace. Count the scanning loop separately from total time reading and processing a file.
