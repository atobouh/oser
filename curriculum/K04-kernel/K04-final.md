# Add a per-CPU procfs report to Linux and prepare a patch series

**Platform** — ARM64 Linux build machine and disposable QEMU guest · kernel C

## Description

Add an optional `/proc` file showing time since boot and selected counters for each CPU. Build and boot kernels with the option enabled and disabled. Write a program checking the format and short reads. Export one patch for the feature and one for its test.

## Expected behavior

The enabled kernel exposes the report. The disabled one has no new file. Applying both patches to the chosen starting revision reproduces the change.

## Concepts to learn

1. **Kernel configuration and conditional compilation** <!-- use kernel-configuration-and-conditional-compilation | macros module -->

   A configuration option should control compilation and registration of the feature. A disabled build should have no new entry.\
   **Book** — *Linux Kernel Development* · Ch. 17, pp. 338–346\
   **Also** — [Linux — Kconfig language][@docs-kconfig-language], [Kernel build guide][@docs-quickly-build-trimmed-linux]

2. **Concurrent sampling and per-CPU iteration** <!-- use concurrent-sampling-and-per-cpu-iteration | counters race -->

   Choose when each sample becomes stable. A report from several CPUs need not represent a simultaneous global snapshot, so state precisely what it guarantees.\
   **Books** — [*Kernel Module Guide* · §7.4][@sysprog21-lkmpg] · [*Linux Device Drivers* · §8.5][@lwn-ch08]\
   **Also** — [Linux — seq_file interface][@docs-seq-file], [Linux — fs/proc/stat.c][@github-stat-c]

3. **Userspace interface tests and kernel unit tests** <!-- use userspace-interface-tests-and-kernel-unit | testing -->

   Exercise the interface in userspace. If a pure helper transforms counters, put its boundary cases in KUnit rather than booting a full system for each input.\
   **Book background** — [*Site Reliability Engineering* · Ch. 17 · Types of Software Testing][@sre-testing-reliability]\
   **Also** — [Linux · kselftest][@docs-kselftest], [KUnit — Writing tests][@docs-usage], [Linux · choosing a test framework][@docs-testing-overview]

4. **Kernel regression isolation and bisection** <!-- use kernel-regression-isolation-and-bisection | regression -->

   Match failures to the exact booted image. If a change breaks the boot or report, bisect only with a repeatable observation.\
   **Book** — [*Pro Git* · §7.10 · git bisect][@git-scm-git-tools-debugging-with-git]\
   **Also** — [Linux — GDB and kernel symbols][@docs-gdb-kernel-debugging], [git bisect][@git-scm-git-bisect]

5. **Patch series structure and review** <!-- use patch-series-structure-and-review | testing build -->

   Separate the behavior change and the test so the effect is visible when a reviewer replays the series.\
   **Book** — *Linux Kernel Development* · Ch. 20, pp. 404–406\
   **Also** — [Linux patch guide][@docs-submitting-patches], [Git — format-patch][@git-scm-git-format-patch]

6. **Optional · X-macros for repeated definitions** <!-- use x-macros-for-repeated-definitions | macros -->

   When counter names appear in several tables, an X-macro list can describe each field once. Including or expanding the list with different definitions produces, for example, an enum and a matching label table. Compare the `TOK` and `KEYWORD` expansions in Clang’s token definitions. Inspect the preprocessed output of a small userspace example. Keep the test’s expected output independent of the implementation.\
   **Book background** — [*Beej’s Guide to C* · §§19.5.4–19.5.5][@macros#stringification]\
   **Also** — [GCC · macro expansion][@gcc-macros], [Clang · token definitions][@raw-tokenkinds-def]

7. **Optional · kernel build dependency graphs** <!-- use kernel-build-dependency-graphs | order -->

   Use [the build-order exercise](K04e.md) to model the files affected by your change. Compare its predicted order with the prerequisites you observe in a verbose rebuild. Keep the model independent of Kbuild.\
   **Book background** — [*Open Data Structures* · §§12.2–12.3][@graph]\
   **Also** — [Linux · Kconfig][@docs-kconfig-language]

<details><summary>Review questions</summary>
<details><summary>Why test the disabled configuration as well as the enabled one?</summary>Conditional code may still reference absent definitions. Verify the disabled build boots and omits the optional interface.</details>
</details>

**Scope** — Work on a local branch. Separately, reproduce a small issue in an existing subsystem or selftest, write a regression test and prepare a minimal fix against the relevant tree. Use the feature exercise to practice patch structure. Only propose a change upstream when its maintainers have a reason to want it. Reuse existing counters. Leave existing file formats and system calls alone.

**Boundary check** — Boot both configurations. Compare interface presence, output from short versus large reads and counter behavior on an idle CPU. Run the same probe on the restored baseline.

<!-- Generated source links · npm run knowledge:sync -->

[@docs-kconfig-language]: https://docs.kernel.org/kbuild/kconfig-language.html
[@docs-quickly-build-trimmed-linux]: https://docs.kernel.org/admin-guide/quickly-build-trimmed-linux.html
[@sysprog21-lkmpg]: https://sysprog21.github.io/lkmpg/
[@lwn-ch08]: https://lwn.net/images/pdf/LDD3/ch08.pdf
[@docs-seq-file]: https://docs.kernel.org/filesystems/seq_file.html
[@github-stat-c]: https://github.com/torvalds/linux/blob/master/fs/proc/stat.c
[@sre-testing-reliability]: https://sre.google/sre-book/testing-reliability/
[@docs-kselftest]: https://docs.kernel.org/dev-tools/kselftest.html
[@docs-usage]: https://docs.kernel.org/dev-tools/kunit/usage.html
[@docs-testing-overview]: https://docs.kernel.org/dev-tools/testing-overview.html
[@git-scm-git-tools-debugging-with-git]: https://git-scm.com/book/en/v2/Git-Tools-Debugging-with-Git
[@docs-gdb-kernel-debugging]: https://docs.kernel.org/process/debugging/gdb-kernel-debugging.html
[@git-scm-git-bisect]: https://git-scm.com/docs/git-bisect
[@docs-submitting-patches]: https://docs.kernel.org/process/submitting-patches.html
[@git-scm-git-format-patch]: https://git-scm.com/docs/git-format-patch
[@macros#stringification]: https://beej.us/guide/bgc/html/split/the-c-preprocessor.html#stringification
[@gcc-macros]: https://gcc.gnu.org/onlinedocs/cpp/Macros.html
[@raw-tokenkinds-def]: https://raw.githubusercontent.com/llvm/llvm-project/main/clang/include/clang/Basic/TokenKinds.def
[@graph]: https://opendatastructures.org/ods-cpp/12_Graphs.html
