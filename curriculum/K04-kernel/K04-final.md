# Add a per-CPU procfs report to Linux and prepare a patch series

**Platform** — ARM64 Linux build machine and disposable QEMU guest · kernel C

## Description

Add an optional `/proc` file showing time since boot and selected counters for each CPU. Build and boot kernels with the option enabled and disabled. Write a program checking the format and short reads. Export one patch for the feature and one for its test.

## Expected behavior

The enabled kernel exposes the report. The disabled one has no new file. Applying both patches to the chosen starting revision reproduces the change.

## Concepts to learn

1. **Kernel configuration and conditional compilation**

   A configuration option should control compilation and registration of the feature. A disabled build should have no new entry.\
   **Book** — *Linux Kernel Development* · Ch. 17, pp. 338–346\
   **Also** — [Linux — Kconfig language](https://docs.kernel.org/kbuild/kconfig-language.html), [Kernel build guide](https://docs.kernel.org/admin-guide/quickly-build-trimmed-linux.html)

2. **Concurrent sampling and per-CPU iteration**

   Choose when each sample becomes stable. A report from several CPUs need not represent a simultaneous global snapshot, so state precisely what it guarantees.\
   **Books** — [*Kernel Module Guide* · §7.4](https://sysprog21.github.io/lkmpg/) · [*Linux Device Drivers* · §8.5](https://lwn.net/images/pdf/LDD3/ch08.pdf)\
   **Also** — [Linux — seq_file interface](https://docs.kernel.org/filesystems/seq_file.html), [Linux — fs/proc/stat.c](https://github.com/torvalds/linux/blob/master/fs/proc/stat.c)

3. **Userspace interface tests and kernel unit tests**

   Exercise the interface in userspace. If a pure helper transforms counters, put its boundary cases in KUnit rather than booting a full system for each input.\
   **Book background** — [*Site Reliability Engineering* · Ch. 17 · Types of Software Testing](https://sre.google/sre-book/testing-reliability/)\
   **Also** — [Linux · kselftest](https://docs.kernel.org/dev-tools/kselftest.html), [KUnit — Writing tests](https://docs.kernel.org/dev-tools/kunit/usage.html), [Linux · choosing a test framework](https://docs.kernel.org/dev-tools/testing-overview.html)

4. **Kernel regression isolation and bisection**

   Match failures to the exact booted image. If a change breaks the boot or report, bisect only with a repeatable observation.\
   **Book** — [*Pro Git* · §7.10 · git bisect](https://git-scm.com/book/en/v2/Git-Tools-Debugging-with-Git)\
   **Also** — [Linux — GDB and kernel symbols](https://docs.kernel.org/process/debugging/gdb-kernel-debugging.html), [git bisect](https://git-scm.com/docs/git-bisect)

5. **Patch series structure and review**

   Separate the behavior change and the test so the effect is visible when a reviewer replays the series.\
   **Book** — *Linux Kernel Development* · Ch. 20, pp. 404–406\
   **Also** — [Linux patch guide](https://docs.kernel.org/process/submitting-patches.html), [Git — format-patch](https://git-scm.com/docs/git-format-patch)

6. **Optional · X-macros for repeated definitions**

   When counter names appear in several tables, an X-macro list can describe each field once. Including or expanding the list with different definitions produces, for example, an enum and a matching label table. Compare the `TOK` and `KEYWORD` expansions in Clang’s token definitions. Inspect the preprocessed output of a small userspace example. Keep the test’s expected output independent of the implementation.\
   **Book background** — [*Beej’s Guide to C* · §§19.5.4–19.5.5](https://beej.us/guide/bgc/html/split/the-c-preprocessor.html#stringification)\
   **Also** — [GCC · macro expansion](https://gcc.gnu.org/onlinedocs/cpp/Macros.html), [Clang · token definitions](https://raw.githubusercontent.com/llvm/llvm-project/main/clang/include/clang/Basic/TokenKinds.def)

7. **Optional · kernel build dependency graphs**

   Use [the build-order exercise](K04e.md) to model the files affected by your change. Compare its predicted order with the prerequisites you observe in a verbose rebuild. Keep the model independent of Kbuild.\
   **Book background** — [*Open Data Structures* · §§12.2–12.3](https://opendatastructures.org/ods-cpp/12_Graphs.html)\
   **Also** — [Linux · Kconfig](https://docs.kernel.org/kbuild/kconfig-language.html)

**Scope** — Work on a local branch. Separately, reproduce a small issue in an existing subsystem or selftest, write a regression test and prepare a minimal fix against the relevant tree. Use the feature exercise to practice patch structure. Only propose a change upstream when its maintainers have a reason to want it. Reuse existing counters. Leave existing file formats and system calls alone.
