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

1. **SIMD whitespace classification and word boundaries** <!-- use simd-whitespace-classification-and-word-boundaries | simd state -->

   Combine comparisons for several whitespace characters into a lane mask. A word begins where a nonspace follows whitespace.\
   **Book** — *64-Bit ARM Assembly* · Ch. 13 · Neon\
   **Also** — [Arm Neon][@arm-software-advsimd]

2. **Word counts across vector and buffer boundaries** <!-- use word-counts-across-vector-and-buffer | state scan -->

   Carry the preceding classification across vectors and reads. Widen counts before narrow lanes wrap.\
   **Book background** — *64-Bit ARM Assembly* · Ch. 13 · Neon · *CS:APP* · §9.11.5, p. 872\
   **Also** — [Arm Neon][@arm-software-advsimd], [LLVM — AddressSanitizer][@asanc], [Arm · handling leftover elements][@developer-coding-for-neon-part-2-dealing-with-le]

3. **Generated assembly and automatic vectorization** <!-- use generated-assembly-and-automatic-vectorization | simd instructions -->

   Inspect both engines to identify work the compiler already vectorized and overhead introduced at call boundaries.\
   **Books** — *64-Bit ARM Assembly* · Ch. 14 · optimizing code · *CS:APP* · §5.9, p. 536\
   **Also** — [AAPCS64][@github-aapcs64-rst], [LLVM vectorizers][@vec]

4. **Inner-loop and end-to-end performance measurements** <!-- use inner-loop-and-end-to-end | measure -->

   File I/O can dominate a command even when its inner loop gets faster. Report the two timings independently.\
   **Book** — *Systems Performance* · §12.3.5, p. 662 · §12.3.9, p. 665\
   **Also** — [Benchmark guide][@perf], [C++ steady_clock][@en-steady-clock]

5. **Target ABI, instruction sets and compiler flags** <!-- use target-abi-instruction-sets-and-compiler | abi build -->

   Record the ABI, enabled instructions, compiler flags and scalar fallback. Compare equal input lengths for the scalar and native modes. Distinguish instruction throughput from a limit imposed by memory bandwidth.\
   **Book background** — *CS:APP* · §§5.7–5.9, 5.12\
   **Also** — [Intel intrinsics guide][@intel-index] · [System V AMD64 ABI][@gitlab-x86-64-abi]

<details><summary>Review questions</summary>
<details><summary>A word spans two vector groups. Which piece of state prevents double counting?</summary>Carry whether the preceding byte was inside a word so the next group counts only genuine word starts.</details>
</details>

**Scope** — Use ASCII whitespace. Count the scanning loop separately from total time reading and processing a file.

**Boundary check** — Use inputs one byte below, at and above vector width with a word straddling the boundary. Compare every count against the scalar result. Time the scan separately from input and report variation.

<!-- Generated source links · npm run knowledge:sync -->

[@arm-software-advsimd]: https://arm-software.github.io/acle/neon_intrinsics/advsimd.html
[@asanc]: https://clang.llvm.org/docs/AddressSanitizer.html
[@developer-coding-for-neon-part-2-dealing-with-le]: https://developer.arm.com/community/arm-community-blogs/b/architectures-and-processors-blog/posts/coding-for-neon---part-2-dealing-with-leftovers
[@github-aapcs64-rst]: https://github.com/ARM-software/abi-aa/blob/main/aapcs64/aapcs64.rst
[@vec]: https://llvm.org/docs/Vectorizers.html
[@perf]: https://github.com/google/benchmark/blob/main/docs/user_guide.md
[@en-steady-clock]: https://en.cppreference.com/w/cpp/chrono/steady_clock.html
[@intel-index]: https://www.intel.com/content/www/us/en/docs/intrinsics-guide/index.html
[@gitlab-x86-64-abi]: https://gitlab.com/x86-psABIs/x86-64-ABI
