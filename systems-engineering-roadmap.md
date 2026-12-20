# Open Systems Engineering Roadmap (OSER)

[Start with 01a](#01a%20%C2%B7%20Implement%20echo%20using%20argc%20and%20argv%20in%20C) · [Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions) · [Techniques](#Technique%20and%20source%20index) · [DSA index](#Data%20structures%20and%20algorithms%20index)

[Open Systems Engineering Roadmap](https://oser.cc/) · © 2026 Gabriel Sampson and OSER contributors · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Linked third-party material retains its own terms.

## Getting started

Build small programs that produce something you can inspect, then combine them into a working system. Start with the first Unix command if you know basic programming in any language. You can use the roadmap without buying a book. Use the public documentation and examples under **Also** for the concrete task. The C++ section teaches the C++ it uses.

### Prerequisites and a first session

Before starting, try a tiny problem in a language you already know. Given an array of words, write a function that counts nonempty strings. A list containing an empty string, cat and dog gives two. An empty list gives zero. Try a simple record holding a name and a count. If that feels new, pause for [Beej’s C introduction](https://beej.us/guide/bgc/html/split/hello-world.html) and read about variables, control flow, functions, arrays and structs in the [free book](https://beej.us/guide/bgc/html/split/). Pointers and manual memory management come later.

Open a terminal. Use `pwd` to find your location, `mkdir oser-lab` to create a working folder and `cd oser-lab` to enter it. Save a plain text file in that folder and use `ls` to confirm its name. Keep experiments and tests here. Start [01a](#01a%20%C2%B7%20Implement%20echo%20using%20argc%20and%20argv%20in%20C) with a file named `say.c`. A successful first session ends with a program that prints its arguments. In [01b](#01b%20%C2%B7%20Write%20regression%20tests%20and%20debug%20the%20say%20command) you will catch a bug and save a tested version.

### Environment setup

| Environment | Start here | Later work |
| --- | --- | --- |
| Linux | Install GCC or Clang, the C development headers, Make, Git and GDB through your distribution. On Ubuntu the packages include `build-essential`, `git` and `gdb`. | Add a C++20 compiler, QEMU and the toolchain for your target when the project calls for them. |
| macOS | Install the [Command Line Tools](https://developer.apple.com/documentation/xcode/installing-the-command-line-tools) with `xcode-select --install`. Use Clang, Make, Git and LLDB. | Have a Linux VM ready for the shell in 04, the memory experiment in 06d, the broker in 07 and the TCP server in 12. Only the optional macOS monitor requires a Mac. The XPC service uses Xcode. |
| Windows | Set up [WSL 2](https://learn.microsoft.com/en-us/windows/wsl/install) with a Linux distribution. Work in the Linux home directory and follow the Linux instructions. | Use a disposable Linux VM for booting a kernel, loading modules and experiments that depend on guest configuration. |

Check `cc --version`, `make --version` and `git --version` in the same terminal you will use to build. If a command is missing, check installation and the shell search path. If a header is missing, check the platform and development packages. If a link fails, first check that every required object file is included. Keep warnings enabled and start with the first diagnostic.

C17 and C++20 are language editions. POSIX specifies common Unix interfaces such as file descriptors. Use local manual pages for platform differences. The xv6 project uses a RISC-V guest in QEMU. Kernel changes belong in a disposable guest with a recoverable image. The Linux patch and release exercises use ARM64 guests. Native CPU optimization offers Apple silicon and x86-64 Linux routes. The cache simulator runs on any CPU.

### How to work through a project

Each project starts with an overview of the prerequisites, the first useful result and a real implementation to investigate. Work through the **mini-projects** in order, then combine the pieces in the **final project**. Each exercise gives you a goal, an example, focused reading and a scope limit. Try the example, change one input, save a failure and revise the program.

In examples, `$` marks a command, `./say` runs a local program, `|` sends output to another command and `>` redirects output to a file. Lines without a prompt show output. In a format string, `\n` produces a newline. In `read(2)`, 2 names a manual section. On Linux use `man 2 read`. A citation such as §9.6.2 identifies chapter, section and subsection. **Book background** explains the idea. **Also** points to an implementation, manual or specification. The Library lists editions. Use **Free to read** to restrict the list to freely readable texts. A plain book title is a citation. Linked books provide free text.

## Study paths

**Foundation** teaches how programs use operating system resources, share data and handle failures. Start with small C programs, then follow data across process boundaries, threads and network connections. The three stages build on one another. Project numbers are shortcuts. Follow the arrows for study order. After 09, go to 12. Projects 10 and 11 explore scheduling and kernel internals in the specializations.

| Foundation stage | Order | Evidence to keep |
| --- | --- | --- |
| C and data structures | [01](#01%20%C2%B7%20Unix%20command-line%20utilities%20in%20C) → [02](#02%20%C2%B7%20C%20library%20for%20byte%20buffers%20and%20text%20parsing) → [03](#03%20%C2%B7%20Least%20recently%20used%20%28LRU%29%20cache%20in%20C) | A tested Unix command suite, a reusable byte buffer and a cache that evicts the right entry |
| Processes, memory and IPC | [04](#04%20%C2%B7%20Unix%20shell%20with%20pipelines%20and%20job%20control) → [05](#05%20%C2%B7%20Memory%20allocator%20library%20in%20C) → [06](#06%20%C2%B7%20Virtual%20memory%20and%20page%20replacement%20simulator) → [07](#07%20%C2%B7%20Local%20publish-subscribe%20message%20broker) | A working shell pipeline, a word index using three allocators, a page fault trace and a broker that handles slow subscribers |
| C++, concurrency and TCP | [08](#08%20%C2%B7%20C%2B%2B%20resource%20management%20and%20binary%20record%20library) → [09](#09%20%C2%B7%20Parallel%20file%20search%20engine%20in%20C%2B%2B) → [12](#12%20%C2%B7%20Multi-client%20TCP%20echo%20server%20with%20message%20framing) | A binary reader that releases resources on failure, a timed parallel search and a TCP server that keeps serving fast clients while a slow client stalls |

In the second stage, use pipes, shared memory and local sockets for interprocess communication (IPC). Finish the shell with foreground pipelines. Save terminal job control, directory lookup tracing and syntax trees for a later visit.

Start the third stage by learning how C++ objects manage resources in 08. For parallel search, use the mutex-protected queue from [09e](#09e%20%C2%B7%20Synchronize%20a%20bounded%20work%20queue%20with%20condition%20variables). Compare one worker with several on the same files. Finish Foundation by applying the queue limits from the broker to a TCP server. A slow reader should have a predictable effect on memory use.

### Choose a specialization

Choose the system you want to build next. You can start early if you already know a project’s prerequisites. Shared work counts in both specializations. For example, if you finish the scheduler simulator in [10](#10%20%C2%B7%20CPU%20scheduling%20policy%20simulator) under OS and Kernels, Systems Performance takes you straight to [A01](#A01%20%C2%B7%20CPU%20and%20SIMD%20optimization%20of%20a%20word%20counter). Networking and Systems Performance share the Linux monitor in [13](#13%20%C2%B7%20Linux%20process%2C%20TCP%20and%20scheduler%20monitor).

| Specialization | Work to practice | Projects | Portfolio example |
| --- | --- | --- | --- |
| OS and Kernels | Implement scheduling policies, trace xv6 system calls and build Linux device drivers. | [10](#10%20%C2%B7%20CPU%20scheduling%20policy%20simulator) → [11](#11%20%C2%B7%20Process%20monitoring%20and%20scheduling%20in%20xv6) → [K01](#K01%20%C2%B7%20Buddy%20and%20slab%20allocator%20simulator) → [S01](#S01%20%C2%B7%20Block-based%20filesystem%20in%20a%20disk%20image) → [K02](#K02%20%C2%B7%20Linux%20character%20device%20for%20system%20status%20snapshots) → [K03](#K03%20%C2%B7%20Linux%20character%20driver%20with%20a%20shared%20byte%20queue) → [K04](#K04%20%C2%B7%20Linux%20kernel%20patch%20for%20per-CPU%20statistics) | Demonstrate safe driver removal with work pending and submit a kernel patch for local review. |
| Networking | Build network protocols and diagnose why traffic stalls. | [N01](#N01%20%C2%B7%20Reliable%20file%20transfer%20over%20UDP) → [N02](#N02%20%C2%B7%20Offline%20packet%20capture%20and%20flow%20analyzer) → [N03](#N03%20%C2%B7%20Event-driven%20HTTP%2F1.1%20file%20server) → [13](#13%20%C2%B7%20Linux%20process%2C%20TCP%20and%20scheduler%20monitor) | Use a packet trace and queue measurements to explain how your HTTP server handles a slow client. |
| Distributed Systems | Replicate and partition data while preserving consistency across failures. | [S02](#S02%20%C2%B7%20Journaled%20key-value%20store%20with%20crash%20recovery) → [D01](#D01%20%C2%B7%20Primary-backup%20key-value%20replication) → [D02](#D02%20%C2%B7%20Raft%20consensus%20for%20a%20replicated%20key-value%20store) → [D03](#D03%20%C2%B7%20Sharded%20key-value%20store%20with%20range%20migration) → [D04](#D04%20%C2%B7%20Deterministic%20distributed%20systems%20test%20harness) | Replay a leader failure and check whether the observed reads and writes form a legal history. |
| Systems Performance | Measure how memory access, instruction choice and CPU scheduling affect a workload. | [10](#10%20%C2%B7%20CPU%20scheduling%20policy%20simulator) → [A01](#A01%20%C2%B7%20CPU%20and%20SIMD%20optimization%20of%20a%20word%20counter) → [13](#13%20%C2%B7%20Linux%20process%2C%20TCP%20and%20scheduler%20monitor) | Compare scalar and SIMD code, then use a trace to distinguish CPU delay from a blocked server. |

### Optional projects by specialization

- **macOS systems work** — In OS and Kernels, follow [11](#11%20%C2%B7%20Process%20monitoring%20and%20scheduling%20in%20xv6) with [M01](#M01%20%C2%B7%20macOS%20virtual%20memory%20monitor) on a Mac. Build a memory monitor using Mach, Dispatch and XPC. Trace a file read through XNU.
- **Kernel validation** — After [K04](#K04%20%C2%B7%20Linux%20kernel%20patch%20for%20per-CPU%20statistics), reuse the Foundation TCP service from [12](#12%20%C2%B7%20Multi-client%20TCP%20echo%20server%20with%20message%20framing). In [Q01](#Q01%20%C2%B7%20Linux%20kernel%20regression%20and%20rollback%20testing), compare two kernels under the same workload and demonstrate rollback. The ARM64 exception trace [K04b](#K04b%20%C2%B7%20Trace%20ARM64%20exceptions%20and%20interrupts%20in%20QEMU%20%C2%B7%20Optional) follows the kernel compilation and boot exercise in [K04a](#K04a%20%C2%B7%20Build%20and%20boot%20an%20ARM64%20Linux%20kernel%20in%20QEMU).
- **Storage systems** — The OS track uses [S01](#S01%20%C2%B7%20Block-based%20filesystem%20in%20a%20disk%20image) to study inodes and blocks. Distributed systems learners can add it before [S02](#S02%20%C2%B7%20Journaled%20key-value%20store%20with%20crash%20recovery) for filesystem practice, or start the journal with the file owner from [08](#08%20%C2%B7%20C%2B%2B%20resource%20management%20and%20binary%20record%20library). For a storage-focused portfolio, show which writes survive a crash.

### Progress and shortcuts

On the site, choose Foundation or a specialization. **Continue** resumes the first unfinished required exercise. In a guided path, **Next** skips completed work and optional exercises. **Browse** lets you open any project directly. Use `open 05e` for the allocator interface, `/` to search and `help` for commands. Optional projects and exercises stay accessible and do not count toward the required sequence. For familiar work, demonstrate the expected behavior with your own code and mark it complete, or jump ahead and leave it unfinished. The latter stays visible as unfinished work. Use **Copy link** to share an exercise without sharing progress. Guest progress and bookmarks stay in this browser. Sign in to sync them across devices or to leave a public comment on an exercise. You can copy guest progress into your account.

### Knowledge checks and daily review

On the website, open **Knowledge check** under a Foundation concept. Answer before revealing the expected result. Read the explanation, compare it with the common misconception and revisit the linked reading if necessary. Choose **Missed it**, **Unsure** or **Got it** to tell the site how soon to ask again. These questions are optional.

Select **Review** for one to five questions each day. Missed questions return after one day and uncertain ones after two. Successful recall increases the interval. Use **Needs practice** to revisit a difficult topic sooner. Your ratings guide review. Written answers stay on the page.

### Pacing a study session

Pick one visible result, such as reading a split header without losing bytes. For a two-hour session, spend ten minutes reproducing the starting state, eighty building, twenty testing one failure and ten recording the result. Split a longer exercise across sessions. Save the exercise code, date, commit, observed behavior and next failing case. For example, “12d reads a split header. Two frames in one read lose the second payload. Resume with that fixture.”

### Portfolio and interview readiness

After the buffer library, explain an ownership contract and diagnose a failed allocation. After the parallel search engine, demonstrate a shutdown bug with a one-slot queue and explain why the fix works. Start applying when you can build, debug and explain a substantial project relevant to the role. Keep learning while you apply.

Choose two projects to polish. Keep a clean build command, a design sketch, a regression test and one short write-up with measurements or an annotated trace. For networking, show a slow-reader investigation. For kernel work, bring an xv6 change and a tested Linux patch. Explain the evidence behind the fix and what it cannot guarantee.

### Practicing with existing code

For **Read and investigate**, pin a source revision. Follow one path and record its entry point, the object it changes, who owns it and one observation supporting your explanation. Read the contribution guide before changing an unfamiliar repository. Reproduce a bug or performance regression on a small fixture, compare a known good revision, make a focused change and re-run the same test. Keep the patch local unless you choose to submit it.

Use a debugger to inspect frames, a sanitizer to diagnose memory errors or races, system call tracing to check descriptor lifetime and profiling to find where time goes. On Linux compare perf with a scheduler trace. On macOS compare Instruments with sample and vmmap. Pick one tool for the question at hand.

Practice a small problem away from your project periodically. Start with array bounds and collisions, then tree traversal, heaps, graphs and sorting. State time and extra space costs and test boundary inputs. Use the DSA index to return to a project that uses the technique.

[All projects](#Projects) · [Technique and source index](#Technique%20and%20source%20index) · [DSA index](#Data%20structures%20and%20algorithms%20index)

<a id="projects"></a>

## Projects

### Foundation · C and data structures

- [01 · Unix command-line utilities in C](#01%20%C2%B7%20Unix%20command-line%20utilities%20in%20C)
- [02 · C byte buffers and text parsing](#02%20%C2%B7%20C%20library%20for%20byte%20buffers%20and%20text%20parsing)
- [03 · Least recently used (LRU) cache](#03%20%C2%B7%20Least%20recently%20used%20%28LRU%29%20cache%20in%20C)

### Foundation · Processes, memory and IPC

- [04 · Unix shell and pipelines](#04%20%C2%B7%20Unix%20shell%20with%20pipelines%20and%20job%20control)
- [05 · Memory allocators in C](#05%20%C2%B7%20Memory%20allocator%20library%20in%20C)
- [06 · Virtual memory simulator](#06%20%C2%B7%20Virtual%20memory%20and%20page%20replacement%20simulator)
- [07 · Publish-subscribe message broker](#07%20%C2%B7%20Local%20publish-subscribe%20message%20broker)

### Foundation · C++, concurrency and TCP

- [08 · C++ binary record library](#08%20%C2%B7%20C%2B%2B%20resource%20management%20and%20binary%20record%20library)
- [09 · Parallel file search in C++](#09%20%C2%B7%20Parallel%20file%20search%20engine%20in%20C%2B%2B)
- [12 · Multi-client TCP echo server](#12%20%C2%B7%20Multi-client%20TCP%20echo%20server%20with%20message%20framing)

### Specialization · OS and Kernels

- [10 · CPU scheduling simulator](#10%20%C2%B7%20CPU%20scheduling%20policy%20simulator)
- [11 · xv6 process monitor](#11%20%C2%B7%20Process%20monitoring%20and%20scheduling%20in%20xv6)
- [K01 · Buddy and slab allocator simulator](#K01%20%C2%B7%20Buddy%20and%20slab%20allocator%20simulator)
- [S01 · Disk image filesystem](#S01%20%C2%B7%20Block-based%20filesystem%20in%20a%20disk%20image)
- [K02 · Linux status character device](#K02%20%C2%B7%20Linux%20character%20device%20for%20system%20status%20snapshots)
- [K03 · Linux byte queue driver](#K03%20%C2%B7%20Linux%20character%20driver%20with%20a%20shared%20byte%20queue)
- [K04 · Linux per-CPU statistics patch](#K04%20%C2%B7%20Linux%20kernel%20patch%20for%20per-CPU%20statistics)
- [M01 · macOS virtual memory monitor](#M01%20%C2%B7%20macOS%20virtual%20memory%20monitor) · Optional
- [Q01 · Linux kernel regression testing](#Q01%20%C2%B7%20Linux%20kernel%20regression%20and%20rollback%20testing) · Optional

### Specialization · Networking

- [N01 · Reliable UDP file transfer](#N01%20%C2%B7%20Reliable%20file%20transfer%20over%20UDP)
- [N02 · Offline packet and flow analyzer](#N02%20%C2%B7%20Offline%20packet%20capture%20and%20flow%20analyzer)
- [N03 · Event-driven HTTP server](#N03%20%C2%B7%20Event-driven%20HTTP%2F1.1%20file%20server)
- [13 · Linux performance monitor](#13%20%C2%B7%20Linux%20process%2C%20TCP%20and%20scheduler%20monitor)

### Specialization · Distributed Systems

- [S02 · Journaled key-value store](#S02%20%C2%B7%20Journaled%20key-value%20store%20with%20crash%20recovery)
- [D01 · Primary-backup replication](#D01%20%C2%B7%20Primary-backup%20key-value%20replication)
- [D02 · Raft key-value store](#D02%20%C2%B7%20Raft%20consensus%20for%20a%20replicated%20key-value%20store)
- [D03 · Sharding and range migration](#D03%20%C2%B7%20Sharded%20key-value%20store%20with%20range%20migration)
- [D04 · Distributed fault simulation](#D04%20%C2%B7%20Deterministic%20distributed%20systems%20test%20harness)
- [S01 · Disk image filesystem](#S01%20%C2%B7%20Block-based%20filesystem%20in%20a%20disk%20image) · Optional

### Specialization · Systems Performance

- [10 · CPU scheduling simulator](#10%20%C2%B7%20CPU%20scheduling%20policy%20simulator)
- [A01 · SIMD word counter optimization](#A01%20%C2%B7%20CPU%20and%20SIMD%20optimization%20of%20a%20word%20counter)
- [13 · Linux performance monitor](#13%20%C2%B7%20Linux%20process%2C%20TCP%20and%20scheduler%20monitor)

---

<a id="project-unix-tools" data-legacy="0"></a>

## 01 · Unix command-line utilities in C

**Path** — Foundation  
**Builds on** — Basic functions, loops, arrays and structs

Build seven small commands that work on their own. Add a repeatable test for the first one before writing the second. Combine them into one program called `utils` that chooses a command from its first argument.

**First pass** — Run each command on small inputs. Stop at the shared command table and a working build.

- [01a · Implement `echo` using `argc` and `argv` in C](#01a%20%C2%B7%20Implement%20echo%20using%20argc%20and%20argv%20in%20C)
- [01b · Write regression tests and debug the `say` command](#01b%20%C2%B7%20Write%20regression%20tests%20and%20debug%20the%20say%20command)
- [01c · Implement `cat` with standard input and output](#01c%20%C2%B7%20Implement%20cat%20with%20standard%20input%20and%20output)
- [01d · Implement `wc` with a word-counting state machine](#01d%20%C2%B7%20Implement%20wc%20with%20a%20word-counting%20state%20machine)
- [01e · Implement `hexdump` with hexadecimal byte formatting](#01e%20%C2%B7%20Implement%20hexdump%20with%20hexadecimal%20byte%20formatting)
- [01f · Implement `head` with buffered file input](#01f%20%C2%B7%20Implement%20head%20with%20buffered%20file%20input)
- [01g · Implement `cp` with POSIX file descriptors](#01g%20%C2%B7%20Implement%20cp%20with%20POSIX%20file%20descriptors)
- [01h · Implement literal substring matching for `grep`](#01h%20%C2%B7%20Implement%20literal%20substring%20matching%20for%20grep)
- **[01 final · Combine seven Unix commands with a function pointer table](#01%20final%20%C2%B7%20Combine%20seven%20Unix%20commands%20with%20a%20function%20pointer%20table)**

**Read and investigate** — Find a command in [BusyBox’s applet list](https://github.com/mirror/busybox/blob/master/include/applets.src.h) or its generated entries. Follow the name to its handler. Explain which part of your dispatch table would change to add an eighth command.

[Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions)

---

<a id="build-unix-tools-print-command-line-arguments-with-echo" data-legacy="0a"></a>

### 01a · Implement `echo` using `argc` and `argv` in C

**Platform** — macOS or Linux · C17 and POSIX

#### Description

Write `say`, a simple version of the Unix command `echo`. The words after the program name are its command-line arguments. Print them in order with one space between words and a newline at the end. With no arguments, print only the newline.

#### Example

```console
$ cc say.c -o say
$ ./say hello world
hello world
```

#### Concepts to learn

1. **C compilation and linking with `cc`**

   A compiler translates your source into instructions. A linker combines those instructions with the library functions you use. A command such as `cc say.c -o say` can do both.  
   **Books** — [*Beej’s Guide to C* · §§2.3–2.5](https://beej.us/guide/bgc/html/split/hello-world.html) · *CS:APP* · §1.2, p. 4  
   **Also** — [Clang’s build stages](https://clang.llvm.org/docs/CommandGuide/clang.html)

2. **Command-line arguments to `main` (`argc` and `argv`)**

   The shell is the program that reads a command line and starts the requested program. It supplies an argument count, `argc`, and an array of strings, `argv`. The program name usually occupies position zero.  
   **Books** — [*Beej’s Guide to C* · §18.1](https://beej.us/guide/bgc/html/split/the-outside-environment.html) · *The Linux Programming Interface* · §6.6, p. 122  
   **Also** — [C program startup](https://en.cppreference.com/w/c/language/main_function.html)

3. **Null-terminated C strings**

   A C string is a sequence of characters followed by a byte with value zero. That final byte marks the end in memory and does not appear in the printed word.  
   **Book** — [*Beej’s Guide to C* · §§7.3–7.6](https://beej.us/guide/bgc/html/split/strings.html)  
   **Also** — [strlen(3)](https://man7.org/linux/man-pages/man3/strlen.3.html)

4. **Standard output and process exit status**

   Printing a result writes text. Returning a status tells the shell whether the command succeeded. By convention zero means success.  
   **Books** — [*Beej’s Guide to C* · §18.2](https://beej.us/guide/bgc/html/split/the-outside-environment.html) · *The Linux Programming Interface* · §25.1, p. 531  
   **Also** — [printf(3)](https://man7.org/linux/man-pages/man3/printf.3.html)

**Scope** — One C file. Use the arguments the shell gives you. Leave options and escape sequences out.

[Project 01](#01%20%C2%B7%20Unix%20command-line%20utilities%20in%20C) · [All projects](#Projects)

---

<a id="build-unix-tools-catch-a-regression-in-your-first-command"></a>

### 01b · Write regression tests and debug the `say` command

**Platform** — Linux or macOS · C17 and Git

#### Description

Give `say` a repeatable check. Save the exact output for no arguments, one word and two words in separate files. Make a test command that builds with warnings and debug information, compares output byte for byte and reports failure through its exit status. Record a working version in a local Git repository.

#### Expected behavior

Change the spacing between two words. Only the two-word test fails. Stop at the output call in a debugger, inspect the arguments, fix the defect and rerun all three checks. A build error must also fail the check, even with an old executable present.

#### Concepts to learn

1. **Git commits, diffs and regression tests**

   Git records snapshots called commits. Inspect the diff, stage just the relevant source and fixtures and commit a passing baseline. Reproduce a failure from the saved inputs before editing the program.  
   **Book** — [*Pro Git* · §2.2 · Recording Changes](https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository)  
   **Also** — [diff(1)](https://man7.org/linux/man-pages/man1/diff.1.html)

2. **Compiler, linker and runtime errors**

   Distinguish a compiler diagnostic, a missing symbol at link time and wrong output from a running program. Build with `-std=c17 -Wall -Wextra -g`. Step from main into the printing code and inspect the active function calls.  
   **Book background** — *CS:APP* · §§1.2, 3.7.1  
   **Also** — [LLDB tutorial](https://lldb.llvm.org/use/tutorial.html)

**Scope** — One script or Make target. Compare stdout, stderr and exit status separately. Keep input fixtures and the test in version control. Leave binaries out.

[Project 01](#01%20%C2%B7%20Unix%20command-line%20utilities%20in%20C) · [All projects](#Projects)

---

<a id="build-unix-tools-copy-input-to-output-with-cat" data-legacy="0b"></a>

### 01c · Implement `cat` with standard input and output

**Platform** — macOS or Linux · C17 and POSIX

#### Description

Write `copyin`. Read whatever arrives through standard input, the program’s usual input stream. Send each byte unchanged to standard output, the stream normally displayed in the terminal. Stop when the input ends.

#### Example

```console
$ printf 'red\nblue\n' | ./copyin
red
blue
```

#### Concepts to learn

1. **Standard streams and shell redirection**

   Programs normally start with standard input (`stdin`), standard output (`stdout`) and a separate error stream (`stderr`). A shell pipe `|` sends one program’s standard output to the next program’s standard input.  
   **Books** — *CS:APP* · §10.10, p. 911 · [*xv6* · §1.3, p. 16](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=16)  
   **Also** — [stdin(3)](https://man7.org/linux/man-pages/man3/stdin.3.html)

2. **Byte input and `EOF` with `getchar`**

   A byte on these systems can have any value from 0 to 255. Keep the result of `getchar` in an `int` so it can also hold the distinct end-of-file indicator `EOF`.  
   **Books** — *The C Programming Language* · §1.5.1, p. 18 · [*Beej’s Guide to C* · §§9.2–9.3](https://beej.us/guide/bgc/html/split/file-inputoutput.html)  
   **Also** — [getchar(3)](https://man7.org/linux/man-pages/man3/getchar.3.html)

3. **Character output and stream error detection**

   A successful `putchar` writes one byte to the output stream. An input error can look like the end of input until you check the stream’s error flag.  
   **Book** — [*Beej’s Guide to C* · §9.3](https://beej.us/guide/bgc/html/split/file-inputoutput.html) · [§9.5](https://beej.us/guide/bgc/html/split/file-inputoutput.html)  
   **Also** — [ferror(3)](https://man7.org/linux/man-pages/man3/ferror.3.html)

4. **Standard I/O buffering and flushing**

   The C library can hold several bytes in a temporary area called a buffer before it sends them to the operating system. A terminal and a pipe can use different buffering rules.  
   **Book** — *The Linux Programming Interface* · §13.2, p. 237  
   **Also** — [setbuf(3)](https://man7.org/linux/man-pages/man3/setbuf.3.html)

**Scope** — Read one byte at a time. Use `getchar` for input and `putchar` for output. Leave filenames and growing arrays for later.

[Project 01](#01%20%C2%B7%20Unix%20command-line%20utilities%20in%20C) · [All projects](#Projects)

---

<a id="build-unix-tools-count-lines-words-and-bytes-with-wc" data-legacy="0c"></a>

### 01d · Implement `wc` with a word-counting state machine

**Platform** — macOS or Linux · C17 and POSIX

#### Description

Write `count`. Print the number of lines, words and bytes, in that order. Count a line for each newline and a word for each run of non-whitespace bytes. Include spaces and newlines in the byte count. Try a small artificial limit of ten for the byte count. Ten bytes should succeed and the eleventh should report overflow.

Compare a line containing just the single precomposed character é and a newline with a line containing e and a newline. In UTF-8 the first line has three bytes and the second has two. Use the C locale and count ASCII whitespace in both.

#### Example

```console
$ printf 'one  two\n' | ./count
1 2 9
$ printf 'one' | ./count
0 1 3
```

#### Concepts to learn

1. **ASCII characters and byte counts**

   ASCII assigns numbers to characters such as letters, spaces and newlines. Some other encodings use several bytes for one displayed character. This command counts bytes.  
   **Book** — *CS:APP* · §2.1.4, p. 49  
   **Also** — [ascii(7)](https://man7.org/linux/man-pages/man7/ascii.7.html)

2. **Whitespace classification and locale**

   Spaces, tabs and line endings can all separate words. Understand which values the C character tests accept and how the selected locale can change classification.  
   **Book background** — *CS:APP* · §2.1.4, p. 49  
   **Also** — [isspace(3)](https://man7.org/linux/man-pages/man3/isspace.3.html)

3. **Word boundaries and two-state machines**

   A state machine keeps a small amount of history. Here the two states are inside and outside a word. A transition into a word is enough to count it even when it ends at EOF.  
   **Book** — *The C Programming Language* · §§1.5.3–1.5.4, p. 20  
   **Also** — [wc(1)](https://man7.org/linux/man-pages/man1/wc.1.html)

4. **Integer width and unsigned counter overflow**

   The width of an integer limits its largest representable count. Unsigned arithmetic wraps after the maximum, so a long stream can produce a plausible but incorrect small count. Ordinary signed overflow has undefined behavior, which means C gives no guarantee about the result or what the program does next. Check the limit before incrementing either kind of counter.  
   **Book** — *CS:APP* · §2.2.1, p. 60 · §2.3.1, p. 84  
   **Also** — [stdint.h](https://en.cppreference.com/w/c/types/integer.html)

5. **UTF-8 byte sequences and Unicode code points**

   A Unicode code point is a number assigned to a character or component. UTF-8 encodes one code point in one to four bytes. A displayed character may combine several code points. This utility counts bytes and never needs to decode incomplete sequences.  
   **Book** — [*Beej’s Guide to C* · Ch. 27 · Unicode, Wide Characters, and All That](https://beej.us/guide/bgc/html/split/unicode-wide-characters-and-all-that.html)  
   **Also** — [RFC 3629 · UTF-8](https://www.rfc-editor.org/rfc/rfc3629.html)

**Scope** — Treat spaces, tabs, newlines, carriage returns, form feeds and vertical tabs as whitespace. Keep just counters and enough state to notice when a word starts.

[Project 01](#01%20%C2%B7%20Unix%20command-line%20utilities%20in%20C) · [All projects](#Projects)

---

<a id="build-unix-tools-display-raw-bytes-with-hexdump" data-legacy="0d"></a>

### 01e · Implement `hexdump` with hexadecimal byte formatting

**Platform** — macOS or Linux · C17 and POSIX

#### Description

Write `showbytes`. Display each input byte as two hexadecimal digits so that spaces, newlines and zero bytes are visible. Start each row with the position of its first byte, counting from zero.

Optional representation check. On a target that documents IEEE 754 binary32 for float, inspect the object bytes for 1.0 and both signed zeros. Record the byte order. Keep a byte dump separate from a numeric conversion.

#### Example

```console
$ printf 'A\n' | ./showbytes
00000000  41 0a
```

#### Concepts to learn

1. **Binary and hexadecimal notation**

   A bit has two values. Four bits correspond to one hexadecimal digit, so two digits can represent all eight bits of one byte. Leading zeros keep the columns aligned.  
   **Book** — *CS:APP* · §2.1.1, p. 36  
   **Also** — [printf(3)](https://man7.org/linux/man-pages/man3/printf.3.html)

2. **Unsigned bytes and bit masks**

   A mask selects particular bits. Shifting changes their positions. Use an unsigned value when separating a byte into its high and low halves.  
   **Book** — *CS:APP* · §2.1.7, p. 54 · §2.1.9, p. 57  
   **Also** — [Beej · bitwise operations](https://beej.us/guide/bgc/html/split/bitwise-operations.html)

3. **Byte offsets and endianness**

   An offset counts bytes from the beginning. Endianness describes how the bytes of a larger number are ordered. The pair `01 02` represents 258 in big-endian order and 513 in little-endian order.  
   **Book** — *CS:APP* · §2.1.3, p. 42  
   **Also** — [endian(3)](https://man7.org/linux/man-pages/man3/endian.3.html)

4. **Integer promotions and conversions**

   Keep the input result in an `int` until you have checked for EOF. Narrow integers such as `unsigned char` usually become `int` in arithmetic. When signed and unsigned values meet, the common type can turn a negative value into a large positive one. Make sure a byte with all bits set prints as `ff` and EOF produces no byte.  
   **Book** — [*Beej’s Guide to C* · §§15.4.1–15.4.2](https://beej.us/guide/bgc/html/split/types-iii-conversions.html#integer-promotions)  
   **Also** — [Arithmetic conversions](https://en.cppreference.com/w/c/language/conversion.html)

5. **Optional · IEEE 754 binary32 floating-point representation**

   Locate the sign, biased exponent and fraction of binary32. Compare positive and negative zero numerically and by bytes. Inspect through unsigned character bytes or a copy. A four-byte float alone does not establish its encoding.  
   **Book** — *CS:APP* · §§2.4.1–2.4.2, 2.4.6  
   **Also** — [C11 draft · §5.2.4.2.2 and Annex F](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf)

**Scope** — Print up to 16 bytes per row in the order you read them. The byte-order example below explains how to interpret the output. Your program only needs to display it.

[Project 01](#01%20%C2%B7%20Unix%20command-line%20utilities%20in%20C) · [All projects](#Projects)

---

<a id="build-unix-tools-read-the-first-lines-of-a-file-with-head" data-legacy="0e"></a>

### 01f · Implement `head` with buffered file input

**Platform** — macOS or Linux · C17 and POSIX

#### Description

Write `first`. Accept a line count and a filename, open the file and print up to that many lines. A line longer than your temporary array should still count as one line. Reject negative counts, trailing junk and counts too large for your chosen type before opening the file.

#### Example

```console
$ printf 'red\nblue\ngreen\n' > colors.txt
$ ./first 2 colors.txt
red
blue
```

#### Concepts to learn

1. **Pointer dereferencing and null pointers**

   A pointer stores an address. The address-of operator `&` obtains one and `*` accesses the object it points to. A null pointer identifies no object. A failed open can return one.  
   **Book** — [*Beej’s Guide to C* · §§5.1–5.5](https://beej.us/guide/bgc/html/split/pointers.html)  
   **Also** — [C pointers](https://en.cppreference.com/w/c/language/pointer.html)

2. **File stream lifetime and `FILE *`**

   A `FILE *` refers to a C library stream that remembers information such as the current position and error flags. Opening it creates a resource that the program must close.  
   **Book** — [*Beej’s Guide to C* · §§9.1–9.2](https://beej.us/guide/bgc/html/split/file-inputoutput.html)  
   **Also** — [fopen(3)](https://man7.org/linux/man-pages/man3/fopen.3.html)

3. **Array capacity, valid length and pointer conversion**

   A buffer with room for 64 bytes might receive only 12. Passing an array to a function usually supplies a pointer to its first element. The function needs a separate way to know the size.  
   **Book** — [*Beej’s Guide to C* · §6.6](https://beej.us/guide/bgc/html/split/arrays.html) · [§9.6](https://beej.us/guide/bgc/html/split/file-inputoutput.html)  
   **Also** — [fread(3)](https://man7.org/linux/man-pages/man3/fread.3.html)

4. **Partial lines and `fgets` buffer limits**

   A call to `fgets` stops at a newline, the end of input or the buffer limit. One successful call can return only part of a long line. Keep the last piece even if the file ends without a newline.  
   **Books** — [*Beej’s Guide to C* · §9.3.1](https://beej.us/guide/bgc/html/split/file-inputoutput.html) · *CS:APP* · §10.5.2, p. 898  
   **Also** — [fgets(3)](https://man7.org/linux/man-pages/man3/fgets.3.html)

5. **Numeric argument parsing and range checks**

   An argument arrives as text. Check that conversion consumed a number, that no unwanted characters remain and that the result fits the allowed range.  
   **Book background** — *The Linux Programming Interface* · §3.4, p. 48  
   **Also** — [strtol(3)](https://man7.org/linux/man-pages/man3/strtol.3.html)

6. **Undefined, unspecified and implementation-defined behavior**

   Whether plain `char` is signed is implementation-defined, so the compiler must document its choice. The order of evaluating function arguments is unspecified, so keep dependent steps in separate statements. Reading beyond the array is undefined behavior, for which C makes no guarantees. Use the long-line case to check the bounds of each read.  
   **Book background** — [*Beej’s Guide to C* · §14.2](https://beej.us/guide/bgc/html/split/types-ii-way-more-types.html#character-types) · [*Beej’s Guide to C* · §6.6](https://beej.us/guide/bgc/html/split/arrays.html#arrays-and-pointers)  
   **Also** — [C11 draft · §§3.4.1–3.4.4, 6.5.2.2](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf), [Behavior categories](https://en.cppreference.com/w/c/language/behavior.html)

**Scope** — Start with the first two lines of a named file. Use a small buffer and `fgets`. Once lines longer than the buffer work, accept the number of lines as an argument.

[Project 01](#01%20%C2%B7%20Unix%20command-line%20utilities%20in%20C) · [All projects](#Projects)

---

<a id="build-unix-tools-copy-a-file-with-cp" data-legacy="0f"></a>

### 01g · Implement `cp` with POSIX file descriptors

**Platform** — macOS or Linux · C17 and POSIX

#### Description

Write `copyfile`. Copy a source file to a new destination in fixed-size chunks. A file descriptor is a number the operating system gives your program to refer to an open file. Use those numbers to read and write the bytes.

#### Example

```console
$ printf 'example\n' > source.txt
$ ./copyfile source.txt backup.txt
$ cmp source.txt backup.txt && echo identical
identical
```

#### Concepts to learn

1. **C library calls and system calls**

   The kernel is the part of the operating system that controls resources such as files. A system call asks it to perform an operation. A library function may do its own buffering and make several system calls.  
   **Book** — *The Linux Programming Interface* · §§3.1–3.3, p. 43  
   **Also** — [syscalls(2)](https://man7.org/linux/man-pages/man2/syscalls.2.html)

2. **File descriptor allocation and lifetime**

   A process is a running instance of a program. Its descriptor table connects small integers with open resources. An exclusive create lets the copy fail safely if the output already exists.  
   **Book** — *The Linux Programming Interface* · §§4.1–4.3, p. 69  
   **Also** — [open(2)](https://man7.org/linux/man-pages/man2/open.2.html)

3. **Short reads and partial writes**

   A successful transfer can move fewer bytes than requested. Only the returned count tells you how much was read or how much output remains. A read returning zero at the end of a regular file ends the copy.  
   **Books** — *The Linux Programming Interface* · §§4.4–4.5, p. 79 · *CS:APP* · §10.5.1, p. 897  
   **Also** — [write(2)](https://man7.org/linux/man-pages/man2/write.2.html)

4. **Error reporting with `errno` and descriptor cleanup**

   Functions such as `open` can return an error indicator and set `errno` to explain it. Account for partial setup and for failures reported when closing the output.  
   **Book** — *The Linux Programming Interface* · §3.4, p. 48 · §4.6, p. 80  
   **Also** — [errno(3)](https://man7.org/linux/man-pages/man3/errno.3.html)

**Scope** — Use a new destination. Refuse to overwrite an existing file. Try an empty file and one larger than your buffer. The system command `cmp` checks whether two files have identical bytes.

[Project 01](#01%20%C2%B7%20Unix%20command-line%20utilities%20in%20C) · [All projects](#Projects)

---

<a id="build-unix-tools-find-matching-lines-with-grep" data-legacy="0g"></a>

### 01h · Implement literal substring matching for `grep`

**Platform** — macOS or Linux · C17 and POSIX

#### Description

Write `findtext`. Accept a search string and print every input line containing it. Ask the POSIX `getline` function to supply space for each line so that one long line is as easy to search as a short one.

#### Example

```console
$ printf 'red\nblue\ngreen\n' | ./findtext re
red
green
```

#### Concepts to learn

1. **Dynamic buffer ownership with `getline` and `free`**

   Dynamic allocation requests space while the program runs. Start with a null pointer and a capacity of zero so `getline` can allocate a buffer. Your program owns that buffer and must call `free` when it finishes, even after a failed read.  
   **Book** — [*Beej’s Guide to C* · §§12.1–12.2](https://beej.us/guide/bgc/html/split/manual-memory-allocation.html)  
   **Also** — [malloc(3)](https://man7.org/linux/man-pages/man3/malloc.3.html)

2. **Pointer-to-pointer arguments for buffer replacement**

   A pointer stores the address of the line. If a longer line needs more space, `getline` may replace that address. Passing the address of the pointer lets the function update the caller’s variable.  
   **Book** — [*Beej’s Guide to C* · §5.4](https://beej.us/guide/bgc/html/split/pointers.html) · [§12.5.1](https://beej.us/guide/bgc/html/split/manual-memory-allocation.html)  
   **Also** — [getline(3)](https://man7.org/linux/man-pages/man3/getline.3.html)

3. **Substring search with `strstr`**

   A substring is a consecutive run of characters within a string. A successful `strstr` returns a pointer inside the original line. That pointer depends on the line remaining valid.  
   **Books** — *C Interfaces and Implementations* · §15.1, p. 243 · [*Beej’s Guide to C* · §7.6](https://beej.us/guide/bgc/html/split/strings.html)  
   **Also** — [strstr(3)](https://man7.org/linux/man-pages/man3/strstr.3.html)

4. **Line lengths and newline preservation**

   A line can already include its newline. Printing an additional newline can create a blank line after every match. Keep the returned length separate from the space reserved for the buffer.  
   **Book** — [*Beej’s Guide to C* · §9.3.1](https://beej.us/guide/bgc/html/split/file-inputoutput.html)  
   **Also** — [getline(3)](https://man7.org/linux/man-pages/man3/getline.3.html)

**Scope** — Plain text and case-sensitive matching. The program releases the memory. Project 02 builds a line reader from scratch.

[Project 01](#01%20%C2%B7%20Unix%20command-line%20utilities%20in%20C) · [All projects](#Projects)

---

<a id="build-unix-tools-final" data-legacy="0final"></a>

### 01 final · Combine seven Unix commands with a function pointer table

**Platform** — macOS or Linux · C17 and POSIX

#### Description

Combine the seven commands into `utils`. The first word after `utils` selects the command. The remaining words are arguments for that command. Give each command a function and keep its input and output behavior intact. Start with two direct calls. Then look up each command in a table and call its handler through a function pointer. An unknown name should print the available commands and return a failure status.

For a separate linkage experiment, give the dispatcher and a help command access to one read-only command count defined in a single source file. Declare it in a shared header with `extern`. Compare the two object files with `nm`. Try file-local copies instead and compare the addresses in one process. Keep private state private in the finished program.

Run the checks from your first command against the corresponding subcommand in the suite. Use a single test target for all seven commands and keep a regression input for one bug.

#### Example

```console
$ ./utils echo red blue | ./utils wc
1 2 9
$ printf 'red\nblue\ngreen\n' > colors.txt
$ ./utils head 2 colors.txt | ./utils grep blue
blue
```

#### Concepts to learn

1. **Header files and separate compilation**

   A header lists functions that other files may call. A source file after its includes and macros are processed is called a translation unit. Compiling it produces an object file. The linker combines these files into the executable.  
   **Books** — *CS:APP* · §§7.1–7.3, p. 671 · *C Interfaces and Implementations* · §2.1, p. 15  
   **Also** — [Clang stages](https://clang.llvm.org/docs/CommandGuide/clang.html)

2. **External and internal linkage with `static`**

   Linkage determines whether another source file can refer to a name. Keep helpers used by just one file private with `static`. Put the declarations that commands share in a header.  
   **Book** — *CS:APP* · §7.5, p. 675  
   **Also** — [C storage duration and linkage](https://en.cppreference.com/w/c/language/storage_duration.html)

3. **Makefile targets, prerequisites and recipes**

   A target is a file to build, its prerequisites are the files it depends on and its recipe is the command that builds it. Changing only `wc.c` should rebuild its object file and relink `utils`.  
   **Book** — *Managing Projects with GNU Make* · §§1.1–1.3, 1.5  
   **Also** — [GNU Make manual](https://www.gnu.org/software/make/manual/html_node/)

4. **Function pointers and command dispatch**

   A function pointer holds the address of a callable function. Give every handler the same signature, meaning the same parameter and return types. Use `typedef` to give the pointer type a short name. Use the same parameters as `main` for each handler and an `int` result. Pair each name with a handler in an array of records. When commands already have numeric IDs, an array of function pointers alone can serve as the table, as in xv6 later. Pass the command name as argument zero and return the handler’s status. This choice of function at run time is dynamic dispatch.  
   **Book** — [*Beej’s Guide to C* · §10.2.3](https://beej.us/guide/bgc/html/split/typedef-making-new-types.html#typedef-and-pointers) · [*Beej’s Guide to C* · §23.7](https://beej.us/guide/bgc/html/split/pointers-iii-pointers-to-pointers-and-more.html)  
   **Also** — [C function pointers](https://en.cppreference.com/w/c/language/pointer.html)

5. **Header dependencies and incremental builds**

   If two commands include a shared header, editing it can require both to be recompiled. A compiler can write these dependencies for Make. Try this after your first simple Makefile works.  
   **Book** — *Managing Projects with GNU Make* · §2.7  
   **Also** — [Automatic prerequisites](https://www.gnu.org/software/make/manual/html_node/Automatic-Prerequisites.html)

6. **Storage duration and header guards**

   Scope determines where a name is visible. Storage duration determines how long an object exists. A file-level `static const` command table lasts throughout the run and stays private to its source file. The `const` qualifier makes the entries read-only. Use a header guard, a conditional directive such as `#ifndef` paired with a macro definition, to process a header only once per translation unit.  
   **Books** — [*Beej’s Guide to C* · §§16.2.2–16.2.3](https://beej.us/guide/bgc/html/split/types-iv-qualifiers-and-specifiers.html#static) · [*Beej’s Guide to C* · §19.3.2](https://beej.us/guide/bgc/html/split/the-c-preprocessor.html#if-not-defined-ifndef)  
   **Also** — [C11 draft · §§6.2.1–6.2.4](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf), [Conditional compilation](https://en.cppreference.com/w/c/preprocessor/conditional.html)

7. **Declarations, definitions and `extern`**

   At file scope, `extern int count` without an initializer normally declares an object defined elsewhere. `int count` is a tentative definition. An initializer makes either form a definition. A header guard cannot stop multiple source files from defining the same object. File-scope `static` gives a name internal linkage. Inside a function, a local `static` object keeps its value across calls while its name stays in the block.  
   **Books** — *CS:APP* · §§7.5–7.6.1 · [*Beej’s Guide to C* · §§16.2.2–16.2.3](https://beej.us/guide/bgc/html/split/types-iv-qualifiers-and-specifiers.html#static)  
   **Also** — [C11 draft · §§6.2.1–6.2.4, 6.9.2](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf), [GNU nm](https://sourceware.org/binutils/docs/binutils/nm.html)

**Scope** — Start with `echo` and `wc` in one file. Add `cat`, `head`, `cp`, `hexdump` and `grep`. Finish by splitting the functions into files and building `utils` with `make`. Use one shared declaration for the handler type. Automatic header dependencies are optional.

[Project 01](#01%20%C2%B7%20Unix%20command-line%20utilities%20in%20C) · [All projects](#Projects)

---

<a id="project-text" data-legacy="1"></a>

## 02 · C library for byte buffers and text parsing

**Path** — Foundation  
**Builds on** — [01](#01%20%C2%B7%20Unix%20command-line%20utilities%20in%20C)

Build a command that prints a chosen field from each line. Give it a reusable library for storing bytes, reading long lines and finding fields. The same library can power `grep` from Project 01.

**First pass** — Ship the static library with two clients. Shared linking and CMake can wait.

- [02a · Implement a resizable byte array in C](#02a%20%C2%B7%20Implement%20a%20resizable%20byte%20array%20in%20C)
- [02b · Read arbitrary-length lines with a growable buffer](#02b%20%C2%B7%20Read%20arbitrary-length%20lines%20with%20a%20growable%20buffer)
- [02c · Split delimited text into zero-copy field views](#02c%20%C2%B7%20Split%20delimited%20text%20into%20zero-copy%20field%20views)
- [02d · Find the most delimiters in a fixed-size sliding window](#02d%20%C2%B7%20Find%20the%20most%20delimiters%20in%20a%20fixed-size%20sliding%20window)
- [02e · Load a shared library at runtime with `dlopen` · Optional](#02e%20%C2%B7%20Load%20a%20shared%20library%20at%20runtime%20with%20dlopen%20%C2%B7%20Optional)
- **[02 final · Package `libbytes` and link a text-processing client](#02%20final%20%C2%B7%20Package%20libbytes%20and%20link%20a%20text-processing%20client)**

**Read and investigate** — Follow a growth request in [Git’s strbuf](https://github.com/git/git/blob/master/strbuf.c). Predict what happens to the trailing zero. In your own program, force one growth failure and compare the original length and bytes with the result.

[Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions)

---

<a id="build-text-a-dynamic-byte-buffer" data-legacy="1a"></a>

### 02a · Implement a resizable byte array in C

**Platform** — macOS or Linux · C17

#### Description

Build a dynamic array in C. It stores bytes and can grow when it fills up. Give it operations to create an empty array, append a byte, read a byte by position and release its memory. Use it in a program named `reverse` that reads all of standard input, then prints the bytes in reverse order.

Count the old bytes that would need copying if every growth moved the array. Compare increasing capacity by one with doubling it, using the same stream. Measure capacity separately from the number of bytes stored.

Add a debug build with `-fsanitize=address,undefined -fno-omit-frame-pointer -g` at compile and link time where supported. Run the capacity boundary tests and save the smallest failing input before fixing a bug. Keep an ordinary build for comparison.

#### Example

```console
$ printf 'hello world' | ./reverse
dlrow olleh
```

#### Concepts to learn

1. **Automatic arrays and dynamically allocated storage**

   A local array normally lives on the call stack, the space used for active function calls. It expires when its block ends. `malloc` reserves a block on the heap that remains available after a function returns. A buffer can store its address, length and capacity together in a struct.  
   **Book** — *The Linux Programming Interface* · §6.3, p. 115 · §7.1.2, p. 140  
   **Also** — [malloc(3)](https://man7.org/linux/man-pages/man3/malloc.3.html)

2. **Pointer arithmetic and array bounds**

   A pointer to the first byte and an index identify an element. Pointer arithmetic advances in units of the pointed-to type. Stay within the same array or one position past its end. That last position can mark a stopping point but cannot be read. Handle empty input before computing a last element. Reading a position outside the stored data is an error, even if there is spare space later in the allocation.  
   **Book** — [*Beej’s Guide to C* · §6.6](https://beej.us/guide/bgc/html/split/arrays.html) · [§11.1](https://beej.us/guide/bgc/html/split/pointers2.html)  
   **Also** — [C array access](https://en.cppreference.com/w/c/language/operator_member_access.html)

3. **Buffer length and capacity**

   Length counts the bytes stored. Capacity counts the bytes that fit. A buffer holding `abc` in four slots has length three and capacity four. A zero byte is data, so `strlen` cannot measure this buffer.  
   **Books** — *C Interfaces and Implementations* · §10.2, p. 165 · [*Open Data Structures* · §2.1](https://opendatastructures.org/ods-cpp/2_Array_Based_Lists.html)  
   **Also** — [Hanson’s array implementation](https://github.com/drh/cii)

4. **Resizing with `realloc`**

   Ask for space for more bytes when the array fills. A successful resize can move all the data. Use the returned pointer and discard old pointers into the array even if the address appears unchanged.  
   **Book** — [*Beej’s Guide to C* · §12.5](https://beej.us/guide/bgc/html/split/manual-memory-allocation.html)  
   **Also** — [C realloc](https://en.cppreference.com/w/c/memory/realloc.html), [glibc · changing block size](https://sourceware.org/glibc/manual/latest/html_node/Changing-Block-Size.html)

5. **Geometric growth and amortized cost**

   Adding one slot at a time can copy old bytes repeatedly. Multiplying capacity by a fixed factor makes an occasional expensive copy spread over many cheap appends. The average cost per append over that sequence is called its amortized cost. Check that the new capacity fits in `size_t`, the unsigned type used for object sizes, before multiplying.  
   **Book** — [*Open Data Structures* · §2.1](https://opendatastructures.org/ods-cpp/2_Array_Based_Lists.html)  
   **Also** — [Open Data Structures · growing and shrinking](https://opendatastructures.org/ods-cpp/2_1_Fast_Stack_Operations_U.html)

6. **Allocation failure and memory cleanup**

   On failure, a nonzero `realloc` request leaves the original allocation valid. Preserve the old data and length, check that a larger size fits and decide who will eventually call `free`.  
   **Books** — [*Beej’s Guide to C* · §§12.1–12.2](https://beej.us/guide/bgc/html/split/manual-memory-allocation.html) · *CS:APP* · §2.3.4, p. 96  
   **Also** — [realloc(3)](https://man7.org/linux/man-pages/man3/realloc.3.html)

7. **Time complexity and auxiliary space**

   Big O describes an upper bound on growth with input size. For n bytes, compare a full scan with reading one position. Distinguish the O(n) stored bytes from the O(1) extra space needed to print them backward. A single growing append can cost O(n) even when appending costs O(1) amortized over a sequence.  
   **Book** — [*Open Data Structures* · §§1.3–1.5](https://opendatastructures.org/ods-cpp/1_Introduction.html)  
   **Also** — [Princeton · resizing an array stack](https://algs4.cs.princeton.edu/13stacks/)

8. **AddressSanitizer and UndefinedBehaviorSanitizer diagnostics**

   AddressSanitizer checks many invalid memory accesses. UndefinedBehaviorSanitizer checks selected language violations such as signed overflow. Read the first diagnostic and identify the operation and object involved. A clean run covers only executed cases.  
   **Book background** — *CS:APP* · §9.11 · Common Memory-Related Bugs in C Programs  
   **Also** — [Clang · AddressSanitizer](https://clang.llvm.org/docs/AddressSanitizer.html) · [Clang · UndefinedBehaviorSanitizer](https://clang.llvm.org/docs/UndefinedBehaviorSanitizer.html)

**Scope** — One C file. Use `malloc`, `realloc` and `free`. Start with room for four bytes so the example forces growth. Preserve zero bytes and handle empty input. Reverse bytes, including any newline.

[Project 02](#02%20%C2%B7%20C%20library%20for%20byte%20buffers%20and%20text%20parsing) · [All projects](#Projects)

---

<a id="build-text-a-line-reader-that-handles-long-lines" data-legacy="1b"></a>

### 02b · Read arbitrary-length lines with a growable buffer

**Platform** — macOS or Linux · C17

#### Description

Build `number` without using `getline`. Write a function that reads one line from a stream and lets the calling code print it with a line number. It must handle lines longer than the current buffer and a final line without a newline.

#### Example

```console
$ printf 'first\n\nlast' | ./number
1 first
2
3 last
```

#### Concepts to learn

1. **Empty lines, trailing data and end of file**

   An immediate newline is an empty line that still gets a number. End of input with no pending bytes produces no line. If bytes remain, return the unfinished last line exactly once.  
   **Book** — *CS:APP* · §10.5.2, p. 898  
   **Also** — [getline(3)](https://man7.org/linux/man-pages/man3/getline.3.html), [CS:APP · csapp.c](https://csapp.cs.cmu.edu/3e/ics3/code/src/csapp.c)

2. **Buffer capacity reuse between lines**

   Length returns to zero for each new line. Capacity can stay large after a long line. A short line following a long one must not display leftover bytes.  
   **Book** — [*Beej’s Guide to C* · §12.5.1](https://beej.us/guide/bgc/html/split/manual-memory-allocation.html)  
   **Also** — [getline(3) · compare its behavior](https://man7.org/linux/man-pages/man3/getline.3.html)

3. **Allocation failure during line input**

   A failed request for a larger allocation leaves the existing bytes intact. Distinguish a memory error partway through a line from an ordinary end of input.  
   **Book** — [*Beej’s Guide to C* · §12.5](https://beej.us/guide/bgc/html/split/manual-memory-allocation.html)  
   **Also** — [C realloc](https://en.cppreference.com/w/c/memory/realloc.html), [glibc · changing block size](https://sourceware.org/glibc/manual/latest/html_node/Changing-Block-Size.html)

4. **Line reader return values and error reporting**

   Let the caller distinguish a line, the end of the stream and a read error. Decide whether the returned bytes include the newline. The caller must finish using a line before the next read overwrites it.  
   **Books** — *C Interfaces and Implementations* · §§2.1–2.4, p. 15 · [*Beej’s Guide to C* · §9.3](https://beej.us/guide/bgc/html/split/file-inputoutput.html)  
   **Also** — [ferror(3)](https://man7.org/linux/man-pages/man3/ferror.3.html)

**Optional memory check** — Use [LLVM — AddressSanitizer](https://clang.llvm.org/docs/AddressSanitizer.html) to find reads outside the buffer. On Linux, [Valgrind — Memcheck](https://valgrind.org/docs/manual/mc-manual.html) can also report lost allocations. [LLVM — UndefinedBehaviorSanitizer](https://clang.llvm.org/docs/UndefinedBehaviorSanitizer.html) checks errors such as signed overflow. Start with one tool. For the underlying mistakes, read *CS:APP* · §§9.11.9–9.11.10, p. 874 and *C Interfaces and Implementations* · §5.3, p. 76.

**Scope** — Keep one line in memory. Reuse the buffer for the next read. If the allocation cannot grow, keep the partial line available and report an error.

[Project 02](#02%20%C2%B7%20C%20library%20for%20byte%20buffers%20and%20text%20parsing) · [All projects](#Projects)

---

<a id="build-text-split-a-line-into-fields-without-copying-it" data-legacy="1c"></a>

### 02c · Split delimited text into zero-copy field views

**Platform** — macOS or Linux · C17

#### Description

Write `fields`. Read one line and print the length of each comma-separated field. Describe each field using its start address and length. This pair is called a view because the original line still holds the bytes. Expose the bytes through a pointer to `const` data. Use the growth rule from 02a to collect the views in an array. This time an element is a whole view, so check that the capacity times the size of one view fits in `size_t`.

Compare the pointer and length of a field before and after advancing a local copy of the view. The caller’s original view must still name the same bytes. Explain which bytes a pointer to `const` protects and who can still change them.

#### Example

```console
$ printf 'red,,blue,\n' | ./fields
3 0 4 0
```

#### Concepts to learn

1. **Borrowed byte ranges and ownership**

   The buffer owner decides when the line is released. A field just borrows part of it. The field cannot be used after that region is overwritten or freed.  
   **Book** — *C Interfaces and Implementations* · §16.1, p. 269 · §2.4, p. 24  
   **Also** — [C object model](https://en.cppreference.com/w/c/language/object.html), [Hanson repo · src/text.c](https://github.com/drh/cii)

2. **Bounded delimiter search with `memchr`**

   A view may end before the original string ends. A bounded search such as `memchr` stops at a specified length, so a delimiter in the next field cannot be mistaken for one in this field.  
   **Book** — *C Interfaces and Implementations* · §15.3, p. 251  
   **Also** — [memchr(3)](https://man7.org/linux/man-pages/man3/memchr.3.html)

3. **View lifetime and invalidation**

   If a new line replaces the current one or the array grows and moves, old field addresses may no longer identify the same bytes. This is called invalidation.  
   **Book** — [*Beej’s Guide to C* · §12.5](https://beej.us/guide/bgc/html/split/manual-memory-allocation.html)  
   **Also** — [C realloc](https://en.cppreference.com/w/c/memory/realloc.html)

4. **Read-only views with `const`**

   A pointer to `const` bytes prevents changes through that pointer. The owner can still overwrite or free the line. Copying the small view copies its address and length only. Keep every view valid until the last length has been printed.  
   **Book** — [*Beej’s Guide to C* · §16.1.1](https://beej.us/guide/bgc/html/split/types-iv-qualifiers-and-specifiers.html#const)  
   **Also** — [const](https://en.cppreference.com/w/c/language/const.html)

**Scope** — Ignore the line ending. Keep empty fields. Use one delimiter and omit quoting.

[Project 02](#02%20%C2%B7%20C%20library%20for%20byte%20buffers%20and%20text%20parsing) · [All projects](#Projects)

---

<a id="build-text-find-the-densest-span-of-delimiters" data-legacy="1d"></a>

### 02d · Find the most delimiters in a fixed-size sliding window

**Platform** — macOS or Linux · C17

#### Description

Build `span` on the line reader from 02b. Given a positive width k and a delimiter byte, print the starting offset and delimiter count of the width-k span containing the most delimiters. Keep the earliest tie. Write a baseline that rescans each span, then a version with two moving positions. Count byte inspections in each.

#### Expected behavior

For `a,,b,c` with width 3 and a comma delimiter, report offset 0 and count 2. A line shorter than k has no result. Width zero is invalid.

#### Concepts to learn

1. **Two pointers and a sliding window**

   A window is a contiguous part of the line. Track its inclusive start and exclusive end. When both advance, account for the byte leaving and the byte entering. Check the last full window without reading past the line.  
   **Book background** — [*Open Data Structures* · §1.5](https://opendatastructures.org/ods-cpp/1_Introduction.html)  
   **Also** — [USACO Guide · two pointers and sliding windows](https://usaco.guide/silver/two-pointers)

2. **Time complexity of rescanning and incremental updates**

   For n bytes and k at most n, the baseline inspects k bytes for each of n − k + 1 starts. The moving window needs O(n) work. Compare fixed k with k near n/2. The difference is easier to see when k grows with n.  
   **Book** — [*Open Data Structures* · §§1.3–1.5](https://opendatastructures.org/ods-cpp/1_Introduction.html)  
   **Also** — [USACO Guide · sliding window](https://usaco.guide/silver/two-pointers)

**Scope** — One line at a time. Exclude the newline. Keep the input buffer unchanged and use constant extra storage. Use this to find test cases for the field splitter.

[Project 02](#02%20%C2%B7%20C%20library%20for%20byte%20buffers%20and%20text%20parsing) · [All projects](#Projects)

---

<a id="build-text-inspect-a-library-at-runtime"></a>

### 02e · Load a shared library at runtime with `dlopen` · Optional

**Platform** — Linux · C17, ELF and POSIX

#### Description

Package your field splitter behind a narrow function accepting a borrowed byte range. Build a static client, a shared-library client and a small client that loads your own shared object by explicit path. Inspect dynamic dependencies, exported names and relocation entries for one call.

#### Expected behavior

All three clients agree on an empty field. In a temporary copy, rename the shared object. The static client still works. The explicit loader reports a missing file and handles an unknown symbol without calling it.

#### Concepts to learn

1. **Static linking, runtime loading and relocation**

   An archive contributes object code when linked. A shared object can be loaded at startup or on request. Relocations identify references the linker or loader must resolve. Find one imported symbol with readelf.  
   **Book** — *CS:APP* · §§7.10–7.12  
   **Also** — [ld.so(8)](https://man7.org/linux/man-pages/man8/ld.so.8.html) · [dlopen(3)](https://man7.org/linux/man-pages/man3/dlopen.3.html)

2. **ELF symbol visibility and dynamic lookup**

   Export the splitter and hide one helper. On ELF targets, a procedure linkage table (PLT) may route calls through addresses in the global offset table (GOT). Compare a direct call with lookup by name. Check lookup errors and keep the handle alive while the pointer is used. This loader API is outside ISO C.  
   **Book** — *CS:APP* · §§7.11–7.12  
   **Also** — [dlsym(3)](https://man7.org/linux/man-pages/man3/dlsym.3.html)

**Scope** — Use a trusted local library. Keep the function signature identical across the boundary and release all library-owned objects before unloading. Inspect only the relocation mechanism your compiler actually emitted.

[Project 02](#02%20%C2%B7%20C%20library%20for%20byte%20buffers%20and%20text%20parsing) · [All projects](#Projects)

---

<a id="build-text-final" data-legacy="1final"></a>

### 02 final · Package `libbytes` and link a text-processing client

**Platform** — macOS or Linux · C17

#### Description

Move the buffer, reader and field splitter into `libbytes`. A library is a set of functions that another program can call. Write a separate program named `pick` that uses those functions to print one numbered field from every line. Then use the reader in a small `grep` command.

Hide the buffer layout from both programs. Reuse one growable array implementation for bytes and for the field views in `pick`. Change the order of the private buffer fields. Rebuild the library and relink the original client object files. Each program should give the same results as before the change.

Use the dense delimiter spans from 02d to test adjacent empty fields, including the last field on a line.

If you built the runtime client, use the same splitter signature in the public header and compare its field results against the static client.

#### Example

```console
$ printf 'red,10\nblue,20\n' | ./pick 2
10
20
```

#### Concepts to learn

1. **Public API contracts and implementation boundaries**

   The public interface is the set of functions and types other programs are meant to use. A program using that interface is sometimes called a client of the library. Here it is the local `pick` command.  
   **Book** — *C Interfaces and Implementations* · §§2.1–2.4, p. 15  
   **Also** — [Beej · multiple source files](https://beej.us/guide/bgc/html/split/multifile-projects.html)

2. **Buffer ownership and view invalidation**

   The caller can borrow a view into the buffer. Define which operations invalidate it and which preserve capacity.  
   **Book** — *C Interfaces and Implementations* · §§2.3–2.4, p. 21  
   **Also** — [C realloc](https://en.cppreference.com/w/c/memory/realloc.html)

3. **Failure guarantees for buffer growth**

   If a request for more space fails, the calling program should still have its old pointer, length and capacity. Define the return value that tells it about the failure.  
   **Book** — [*Beej’s Guide to C* · §12.2 · §12.5](https://beej.us/guide/bgc/html/split/manual-memory-allocation.html)  
   **Also** — [C realloc](https://en.cppreference.com/w/c/memory/realloc.html), [glibc · changing block size](https://sourceware.org/glibc/manual/latest/html_node/Changing-Block-Size.html)

4. **Static library archives and linker symbols**

   An archive is a collection of object files. A symbol is a name, such as a function name, used during linking. The linker can copy needed pieces from `libbytes.a` into `pick`.  
   **Books** — *CS:APP* · §7.6.2, p. 684 · *The Linux Programming Interface* · §41.2, p. 834  
   **Also** — [GNU ar](https://sourceware.org/binutils/docs/binutils/ar.html)

5. **Shared libraries and runtime loading**

   A shared library stays in a separate file. When `pick` starts, the loader has to find `libbytes.so` on Linux. Understand how a search path recorded in the executable can help it find the library.  
   **Book** — *The Linux Programming Interface* · §§41.10–41.12, p. 851  
   **Also** — [ld.so(8)](https://man7.org/linux/man-pages/man8/ld.so.8.html)

6. **Optional · CMake targets and dependencies**

   A build target represents the program or library being built. A target for `pick` needs to know where the public header lives and which library to link. Private compiler options can stay with `libbytes`.  
   **Book** — [*Mastering CMake* · Key Concepts → Targets](https://cmake.org/cmake/help/book/mastering-cmake/chapter/Key%20Concepts.html)  
   **Also** — [CMake tutorial](https://cmake.org/cmake/help/latest/guide/tutorial/index.html), [CMake — Usage requirements](https://cmake.org/cmake/help/latest/manual/cmake-buildsystem.7.html)

7. **Opaque structs and information hiding**

   An opaque struct has a name in the public header and a definition visible only to the library. Clients can hold pointers to this incomplete type. Let the library create and destroy buffers and expose the length and a borrowed view through functions. Keep the small view itself public.  
   **Books** — *C Interfaces and Implementations* · §§2.1–2.4 · [*Beej’s Guide to C* · §35.5](https://beej.us/guide/bgc/html/split/incomplete-types.html#completing-incomplete-types)  
   **Also** — [C11 draft · §6.2.5](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf), [Hanson · array interface](https://raw.githubusercontent.com/drh/cii/master/include/array.h)

8. **Generic storage with `void *` and `memcpy`**

   A `void *` can carry an object address without its specific type. Give each array a fixed element size. Check the total byte count before growth, use byte pointers for offsets and copy one complete element in or out with `memcpy`. Require the value being appended to live outside the array so growth cannot invalidate its address. A copied view still borrows the line.  
   **Books** — *C Interfaces and Implementations* · §§10.1–10.2 · [*Beej’s Guide to C* · §11.3](https://beej.us/guide/bgc/html/split/pointers2.html#void-pointers)  
   **Also** — [memcpy(3)](https://man7.org/linux/man-pages/man3/memcpy.3.html), [C11 draft · §§6.3.2.3, 7.24.2.1](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf)

9. **Optional · shared library symbol visibility**

   An externally linked function can still be hidden from clients of a shared library. Compare the names in the Linux shared object’s dynamic symbol table with the public header. Read how compiler visibility attributes control exports on that platform.  
   **Book background** — *The Linux Programming Interface* · §§41.10–41.12  
   **Also** — [Clang · visibility attribute](https://clang.llvm.org/docs/AttributeReference.html), [nm · dynamic symbols](https://sourceware.org/binutils/docs/binutils/nm.html)

**Scope** — Build `pick` against a static library first. Number fields from one. Reuse the reader in `grep` to check that a second command can use the same library. Shared libraries on Linux and a CMake build are optional.

[Project 02](#02%20%C2%B7%20C%20library%20for%20byte%20buffers%20and%20text%20parsing) · [All projects](#Projects)

---

<a id="project-cache" data-legacy="2"></a>

## 03 · Least recently used (LRU) cache in C

**Path** — Foundation  
**Builds on** — [02](#02%20%C2%B7%20C%20library%20for%20byte%20buffers%20and%20text%20parsing)

Build a small store that remembers only a fixed number of key-value pairs. When it fills up, remove the entry that went unused the longest. This is least recently used (LRU) eviction.

**First pass** — Show that every eviction preserves both indexes and that capacity stays bounded.

- [03a · Reorder a playlist with an intrusive linked list](#03a%20%C2%B7%20Reorder%20a%20playlist%20with%20an%20intrusive%20linked%20list)
- [03b · Count word frequencies with a hash table](#03b%20%C2%B7%20Count%20word%20frequencies%20with%20a%20hash%20table)
- [03c · Allocate and reuse record slots with a bitmap](#03c%20%C2%B7%20Allocate%20and%20reuse%20record%20slots%20with%20a%20bitmap)
- [03d · Index cache entries with linear probing](#03d%20%C2%B7%20Index%20cache%20entries%20with%20linear%20probing)
- **[03 final · Combine a hash table and a recency list for LRU eviction](#03%20final%20%C2%B7%20Combine%20a%20hash%20table%20and%20a%20recency%20list%20for%20LRU%20eviction)**

**Read and investigate** — Trace a deletion through [Linux list helpers](https://github.com/torvalds/linux/blob/master/include/linux/list.h). Use a watchpoint on a recycled slot to identify its last writer. Explain why eviction must update both indexes.

[Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions)

---

<a id="build-cache-reorder-a-playlist" data-legacy="2a"></a>

### 03a · Reorder a playlist with an intrusive linked list

**Platform** — macOS or Linux · C17

#### Description

Give each track a title and links to its previous and next neighbors. Build operations to add a track, remove it and move it to the front without shifting an array of songs. Once that works, move the links into a reusable link struct. Embed it by making the struct itself the first member of each track. Print the track order using only the links to traverse the list.

Before adding the previous link, make a forward-only playlist. Remove the first track with a given title and return the detached node. Try an empty list, a matching head and a missing title. Repeat the same operations with both links present.

#### Expected behavior

Moving C to the front of `A B C` produces `C A B`. Removing A leaves `C B`.

#### Concepts to learn

1. **Doubly linked list traversal**

   A list node holds data or connects to a record. A doubly linked node points to its previous and next neighbors. When you already have its address, a move changes only a few links.  
   **Book** — [*Open Data Structures* · §3.2](https://opendatastructures.org/ods-cpp/3_Linked_Lists.html)  
   **Also** — [Linux · list operations](https://docs.kernel.org/core-api/list.html)

2. **Intrusive list nodes and struct embedding**

   An intrusive list puts the links inside a record, such as a track. Reordering the links moves the track in the playlist without copying its title.  
   **Book** — *Linux Kernel Development* · Ch. 6, pp. 85–96  
   **Also** — [Linux — Intrusive linked lists](https://docs.kernel.org/core-api/list.html)

3. **Node removal and object ownership**

   Removing a node and freeing a record have different effects. A record may still be referenced by a separate index.  
   **Books** — *Linux Kernel Development* · Ch. 6, pp. 85–96 · *C Interfaces and Implementations* · §2.4, p. 24  
   **Also** — [C object model](https://en.cppreference.com/w/c/language/object.html)

4. **Struct composition and `offsetof`**

   Composition builds a record from smaller parts. C permits conversion between a struct pointer and a pointer to its first ordinary member. Convert a link back only when it belongs to a live track. Measure the member’s byte offset with `offsetof`. Compare it with a second layout that puts the title first. Only measure that second layout.  
   **Book background** — *Linux Kernel Development* · Ch. 6, pp. 85–96 · [*Beej’s Guide to C* · §11.1](https://beej.us/guide/bgc/html/split/pointers2.html)  
   **Also** — [offsetof(3)](https://man7.org/linux/man-pages/man3/offsetof.3.html), [Linux — Intrusive linked lists](https://docs.kernel.org/core-api/list.html)

5. **Optional · list traversal macros and repeated argument evaluation**

   A macro expands source text before compilation. A list macro can hide repeated traversal code. Understand why an argument that changes a value could cause surprises if expanded twice.  
   **Book** — [*Beej’s Guide to C* · §19.5](https://beej.us/guide/bgc/html/split/the-c-preprocessor.html)  
   **Also** — [C — Macro replacement](https://en.cppreference.com/w/c/preprocessor/replace.html)

6. **Linux `container_of` and enclosing object pointers**

   Linux recovers the enclosing object from an embedded member using its offset and the enclosing type. Follow `list_entry` in your tree and compare `container_of` with `container_of_const`, which preserves the member pointer’s `const` qualification. The member name matters when a record has two links. The kernel macro uses compiler extensions. Keep the first-member layout in the portable exercise.  
   **Book** — [*Beej’s Guide to C* · §§20.5–20.7](https://beej.us/guide/bgc/html/split/structs-ii-more-fun-with-structs.html#struct-padding-bytes)  
   **Also** — [C11 draft · §6.7.2.1 ¶15](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf), [Linux · include/linux/container_of.h](https://raw.githubusercontent.com/torvalds/linux/master/include/linux/container_of.h), [Linux · linked lists](https://docs.kernel.org/core-api/list.html)

7. **Singly linked list traversal and removal**

   Each node stores only its successor. Changing the head can change the caller’s first pointer. Distinguish finding a node from unlinking it when you already know the link pointing to it. Leave ownership with the caller.  
   **Book** — [*Open Data Structures* · §3.1](https://opendatastructures.org/ods-cpp/3_Linked_Lists.html)  
   **Also** — [Linux · linked list operations](https://docs.kernel.org/core-api/list.html)

**Scope** — Start with a `Track` struct that points directly to the next and previous tracks. Accept a pointer to an existing track for a move. Keep tracks at stable addresses while linked. Traversal macros are optional.

[Project 03](#03%20%C2%B7%20Least%20recently%20used%20%28LRU%29%20cache%20in%20C) · [All projects](#Projects)

---

<a id="build-cache-count-words-with-a-hash-table" data-legacy="2b"></a>

### 03b · Count word frequencies with a hash table

**Platform** — macOS or Linux · C17

#### Description

Read words and count each distinct spelling. A hash table uses a calculated number to choose where to look for a word. Keep distinct words separate even when they land in the same place. Pass each word and its count to a caller-supplied visitor. Run the same traversal once to print counts and once to count distinct spellings.

Count key comparisons for a hit at the head of a bucket, an ordinary input and a failed lookup with every key forced into one bucket. Explain which measurement describes a best case, which estimates an average for that input, and which demonstrates a worst case.

#### Expected behavior

`pear plum pear` gives `pear 2` and `plum 1` in either order.

#### Concepts to learn

1. **Hash collisions and lookup complexity**

   A hash function converts a word into a number. A bucket holds entries that choose the same location. Lookup is usually close to constant time, written O(1), but may scan all n entries, O(n), if they collide.  
   **Book** — [*Open Data Structures* · §5.1](https://opendatastructures.org/ods-cpp/5_Hash_Tables.html)  
   **Also** — [Hanson · word counts](https://github.com/drh/cii)

2. **Hash functions and key equality**

   Distinct words may land in the same bucket. A matching hash narrows the search but the key still determines identity.  
   **Book** — *C Interfaces and Implementations* · §§8.2–8.3, p. 118  
   **Also** — [Open Data Structures — Hash tables](https://opendatastructures.org/ods-cpp/5_Hash_Tables.html)

3. **Load factor and table resizing**

   Load factor compares entry count with bucket count. A higher ratio means longer searches on average. Changing the number of buckets can change where each word belongs, so existing words must be redistributed.  
   **Book** — [*Open Data Structures* · §5.1](https://opendatastructures.org/ods-cpp/5_Hash_Tables.html)  
   **Also** — [Hanson repo · src/table.c](https://github.com/drh/cii)

4. **Key ownership and lifetime**

   A reusable input buffer changes on the next read. Decide which bytes must be copied and who releases them.  
   **Book** — *C Interfaces and Implementations* · §2.4, p. 24 · §8.3, p. 125  
   **Also** — [strdup(3)](https://man7.org/linux/man-pages/man3/strdup.3.html)

5. **Callback signatures and context pointers**

   A callback is a function supplied to another function to invoke. Let the visitor receive the word, the count and a `void *` pointing to caller-owned state. The counting visitor updates that state. Use the matching object type inside each visitor. The table neither saves the pointer nor permits changes to its entries during a visit.  
   **Books** — *C Interfaces and Implementations* · §§8.1–8.2 · [*Beej’s Guide to C* · §23.7](https://beej.us/guide/bgc/html/split/pointers-iii-pointers-to-pointers-and-more.html#pointers-to-functions)  
   **Also** — [Hanson · Table_map](https://raw.githubusercontent.com/drh/cii/master/include/table.h), [C11 draft · §6.3.2.3](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf)

**Scope** — Start with a few buckets. Keep a list of entries in each bucket and grow the table as it fills.

[Project 03](#03%20%C2%B7%20Least%20recently%20used%20%28LRU%29%20cache%20in%20C) · [All projects](#Projects)

---

<a id="build-cache-reuse-record-numbers" data-legacy="2c"></a>

### 03c · Allocate and reuse record slots with a bitmap

**Platform** — macOS or Linux · C17

#### Description

Make a store with a fixed number of slots. Give each record its slot number as a handle, a value the caller can use to find it later. Track free slots with one bit per slot, called a bitmap.

#### Expected behavior

With two slots, adding A and B fills the store. Removing A lets C use slot 0. The old handle for A must be discarded.

#### Concepts to learn

1. **Bitmap word and bit indexing**

   Split a slot number into a word index and a bit position. Mask unused bits in the final partial word.  
   **Book** — *C Interfaces and Implementations* · §13.2, p. 202  
   **Also** — [Linux — Bitmap operations](https://docs.kernel.org/core-api/kernel-api.html), [Hanson repo · src/bit.c](https://github.com/drh/cii)

2. **Unsigned masks and valid shift counts**

   Set, clear and test individual positions using unsigned masks of a known width. A shift count must be nonnegative and smaller than the width of the promoted left operand. Test the last bit of one word and the first bit of the next.  
   **Book** — [*Beej’s Guide to C* · §§24.1–24.2](https://beej.us/guide/bgc/html/split/bitwise-operations.html)  
   **Also** — [Bit operations](https://graphics.stanford.edu/~seander/bithacks.html)

3. **Handle reuse and stale references**

   A handle can be reused for a different object. Define exactly when a caller must discard an old handle.  
   **Book background** — *C Interfaces and Implementations* · §5.3, p. 76  
   **Also** — [C object model](https://en.cppreference.com/w/c/language/object.html)

4. **Breakpoints and watchpoints for slot reuse**

   A breakpoint pauses at a chosen line. A watchpoint pauses when a chosen memory location changes. Follow one slot from release to reuse and inspect which function wrote the new value.  
   **Manual** — [*Debugging with GDB* · §5.1.2](https://sourceware.org/gdb/current/onlinedocs/gdb.html/Set-Watchpoints.html)  
   **Also** — [GDB manual](https://sourceware.org/gdb/current/onlinedocs/gdb.html/), [addr2line(1)](https://man7.org/linux/man-pages/man1/addr2line.1.html)

**Scope** — Use a bitmap over fixed slots. Report failure when full. For this version the caller must discard a handle when it deletes a record. A generation number that detects old handles is optional.

[Project 03](#03%20%C2%B7%20Least%20recently%20used%20%28LRU%29%20cache%20in%20C) · [All projects](#Projects)

---

<a id="build-cache-probe-a-fixed-cache-index" data-legacy="2d"></a>

### 03d · Index cache entries with linear probing

**Platform** — macOS or Linux · C17

#### Description

Build `probe`, an alternative index for the slots from 03c. Store integer keys and slot numbers in a fixed array. Support put, find and delete. Start at the key modulo the array length and check successive positions, wrapping at the end. Compare results with a simple list of live key and slot pairs.

#### Expected behavior

With five cells, insert keys 4, 9 and 14. Delete 4. Finding 14 still succeeds. Updating 9 leaves one copy. A missing key always terminates even when every cell has been used.

#### Concepts to learn

1. **Open addressing and linear probing**

   The array itself holds the entries. Collisions produce runs of occupied cells. Bound each search by the table size and compare probe counts at different loads.  
   **Book** — [*Open Data Structures* · §5.2](https://opendatastructures.org/ods-cpp/5_Hash_Tables.html)  
   **Also** — [Princeton · hash tables](https://algs4.cs.princeton.edu/34hash/)

2. **Tombstones and probe chains**

   A never-used cell ends an unsuccessful search. A deleted cell may have displaced keys beyond it. Track a reusable position while continuing far enough to discover a duplicate.  
   **Book** — [*Open Data Structures* · §5.2](https://opendatastructures.org/ods-cpp/5_Hash_Tables.html)  
   **Also** — [Princeton · linear probing](https://algs4.cs.princeton.edu/34hash/)

**Scope** — Nonnegative keys. No resizing. Print probes per operation and report a full table. For the final cache, adapt the probe sequence to the key type and hash function from 03b.

[Project 03](#03%20%C2%B7%20Least%20recently%20used%20%28LRU%29%20cache%20in%20C) · [All projects](#Projects)

---

<a id="build-cache-final" data-legacy="2final"></a>

### 03 final · Combine a hash table and a recency list for LRU eviction

**Platform** — macOS or Linux · C17

#### Description

Build `lru` with `put`, `get` and `delete`. Use the hash table to find a record, the slots to limit storage and the linked list to track use. Move a record to the front on a successful read, insert or update. At capacity, a new key replaces the record at the back. Print hits, misses and evictions. Embed the recency link in each slot record. Have the hash table refer to that same record. Fill a two-slot cache and verify that promoting one key changes which key the next insertion evicts.

Replay one eviction trace against both the chained and probing indexes. Check that deleted keys cannot reveal recycled slot contents.

#### Expected behavior

At capacity two, `put a 1`, `put b 2`, `get a`, `put c 3` evicts `b`. A later `get b` misses.

#### Concepts to learn

1. **Hash indexing for cache lookup**

   Map a key to the live record so promotion does not require walking a list.  
   **Book** — *C Interfaces and Implementations* · §8.3, p. 125  
   **Also** — [Open Data Structures — Hash tables](https://opendatastructures.org/ods-cpp/5_Hash_Tables.html)

2. **Recency updates and LRU eviction**

   An item can be unlinked and reinserted at the front using its links while the key index continues to identify it.  
   **Book** — [*Open Data Structures* · §3.2](https://opendatastructures.org/ods-cpp/3_Linked_Lists.html)  
   **Also** — [Linux — Intrusive linked lists](https://docs.kernel.org/core-api/list.html)

3. **Cache slot reuse and stale handles**

   Eviction must remove every reference to an old record before the backing slot can be reassigned.  
   **Book** — *C Interfaces and Implementations* · §13.2, p. 202 · §5.3, p. 76  
   **Also** — [Linux — Bitmap operations](https://docs.kernel.org/core-api/kernel-api.html), [C object model](https://en.cppreference.com/w/c/language/object.html)

4. **Cache consistency after failed updates**

   Specify whether a failed insertion may evict an existing key and how the list and index stay consistent.  
   **Book** — [*Beej’s Guide to C* · §12.5](https://beej.us/guide/bgc/html/split/manual-memory-allocation.html)  
   **Also** — [C realloc](https://en.cppreference.com/w/c/memory/realloc.html)

**Scope** — String keys, integer values and one thread. Aim for average constant time for lookup and promotion. Detach an evicted entry from both indexes before reusing its storage.

[Project 03](#03%20%C2%B7%20Least%20recently%20used%20%28LRU%29%20cache%20in%20C) · [All projects](#Projects)

---

<a id="project-shell" data-legacy="3"></a>

## 04 · Unix shell with pipelines and job control

**Path** — Foundation

**Environment** — Linux

**Builds on** — [01](#01%20%C2%B7%20Unix%20command-line%20utilities%20in%20C) · [02](#02%20%C2%B7%20C%20library%20for%20byte%20buffers%20and%20text%20parsing)

Build a shell that starts programs, redirects input and output and connects processes with pipes. Trace what happens when someone types `ls | wc -l`.

**First pass** — Follow 04a through 04e, inspect a process in 04g and finish the foreground shell. Return to 04f for terminal job control, 04h for filesystem tracing or 04i for syntax trees.

- [04a · Launch and wait for a child process with `fork` and `exec`](#04a%20%C2%B7%20Launch%20and%20wait%20for%20a%20child%20process%20with%20fork%20and%20exec)
- [04b · Redirect file descriptors with `dup2`](#04b%20%C2%B7%20Redirect%20file%20descriptors%20with%20dup2)
- [04c · Connect two child processes with a Unix pipe](#04c%20%C2%B7%20Connect%20two%20child%20processes%20with%20a%20Unix%20pipe)
- [04d · Parse shell commands, pipelines and redirections](#04d%20%C2%B7%20Parse%20shell%20commands%2C%20pipelines%20and%20redirections)
- [04e · Implement shell built-ins for directories and environment variables](#04e%20%C2%B7%20Implement%20shell%20built-ins%20for%20directories%20and%20environment%20variables)
- [04f · Implement foreground and background job control · Optional](#04f%20%C2%B7%20Implement%20foreground%20and%20background%20job%20control%20%C2%B7%20Optional)
- [04g · Inspect ELF loading and process memory maps on Linux](#04g%20%C2%B7%20Inspect%20ELF%20loading%20and%20process%20memory%20maps%20on%20Linux)
- [04h · Trace directory enumeration and path lookup in `ls` · Optional](#04h%20%C2%B7%20Trace%20directory%20enumeration%20and%20path%20lookup%20in%20ls%20%C2%B7%20Optional)
- [04i · Build a shell syntax tree from postfix tokens · Optional](#04i%20%C2%B7%20Build%20a%20shell%20syntax%20tree%20from%20postfix%20tokens%20%C2%B7%20Optional)
- **[04 final · Combine shell built-ins, redirection and pipelines in `msh`](#04%20final%20%C2%B7%20Combine%20shell%20built-ins%2C%20redirection%20and%20pipelines%20in%20msh)**

**Read and investigate** — Trace a pipe in [dash · eval.c](https://git.kernel.org/pub/scm/utils/dash/dash.git/tree/src/eval.c). On a local copy of your shell, leave one writer open. Use `strace -f` and the descriptor list to identify which process prevents EOF. Save the repaired case as a timeout test.

[Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions)

---

<a id="build-shell-launch-a-program" data-legacy="3a"></a>

### 04a · Launch and wait for a child process with `fork` and `exec`

**Platform** — Linux · C17 and POSIX

#### Description

Write `run`. Take another program’s name and arguments, start it in a child process and wait for it to finish. Show the child’s result so a failed launch is distinguishable from success.

Launch a child that reports its inherited input and output descriptors. Check that an unrelated parent file opened with close-on-exec is absent after a successful exec. Give the child only the access needed for this job.

#### Example

```console
$ ./run echo hello
hello
exit 0
```

#### Concepts to learn

1. **Process creation with `fork`**

   A running program has a process identifier (PID). `fork` creates a child process. Both resume after the same call and receive different return values, which let them take different roles.  
   **Book** — *The Linux Programming Interface* · §§6.1–6.2, p. 113 · §24.2, p. 515  
   **Also** — [fork(2)](https://man7.org/linux/man-pages/man2/fork.2.html)

2. **Process image replacement and `PATH` lookup**

   A successful `exec` replaces the current program inside a process. `execvp` accepts an array of arguments ending in a null pointer and can use the directories in `PATH` to find a command.  
   **Book** — *The Linux Programming Interface* · §§27.1–27.2.1, p. 563  
   **Also** — [execvp(3)](https://man7.org/linux/man-pages/man3/execvp.3.html)

3. **Child exit status and `waitpid`**

   The parent can collect a finished child’s status with `waitpid`. Normal exit, termination by a signal and failure to start the requested program need distinct explanations.  
   **Book** — *The Linux Programming Interface* · §§26.1.2–26.1.3, p. 544  
   **Also** — [waitpid(2)](https://man7.org/linux/man-pages/man2/waitpid.2.html)

**Scope** — One command and its arguments. Report the child’s exit status, or report that the requested program could not start. No command parsing yet.

[Project 04](#04%20%C2%B7%20Unix%20shell%20with%20pipelines%20and%20job%20control) · [All projects](#Projects)

---

<a id="build-shell-redirect-input-and-output" data-legacy="3b"></a>

### 04b · Redirect file descriptors with `dup2`

**Platform** — Linux · C17 and POSIX

#### Description

Write `redirect`. Run a program with its usual input coming from a file and its output going to a second file. The program should have no need to know either filename. Force the second open to fail by giving a path in a missing directory. Report that path, leave the input closed and skip the launch.

#### Example

```console
$ printf 'hello\n' > in.txt
$ ./redirect in.txt out.txt cat
$ cat out.txt
hello
```

#### Concepts to learn

1. **Standard file descriptors**

   Programs conventionally use 0 for input, 1 for output and 2 for errors. The child inherits descriptors, so it can route a program’s input and output before replacing its own program.  
   **Book** — *CS:APP* · §§10.8–10.9, p. 906  
   **Also** — [stdin(3)](https://man7.org/linux/man-pages/man3/stdin.3.html)

2. **Descriptor duplication and redirection with `dup2`**

   `dup2` makes a chosen descriptor refer to the same open file as another. Both refer to shared file state, including the current offset. Closing one descriptor leaves the other usable.  
   **Book** — *The Linux Programming Interface* · §§5.4–5.5, p. 94  
   **Also** — [dup(2)](https://man7.org/linux/man-pages/man2/dup.2.html)

3. **Descriptor inheritance across `exec`**

   Open descriptors usually stay available when a new program starts. Decide which ones the child actually needs and close unused copies. Keep the parent’s own input and output intact.  
   **Book** — *The Linux Programming Interface* · §27.4, p. 575  
   **Also** — [close(2)](https://man7.org/linux/man-pages/man2/close.2.html)

4. **Partial failure and `goto` cleanup chains**

   After each successful open, the program owns one more descriptor. Use labels for the stages of releasing acquired resources in reverse order. Jump to the right stage on failure. Preserve the original `errno` value, the system’s error detail, if cleanup calls might change it.  
   **Book** — [*Beej’s Guide to C* · §31.5](https://beej.us/guide/bgc/html/split/goto.html#multi-level-cleanup)  
   **Also** — [errno(3)](https://man7.org/linux/man-pages/man3/errno.3.html), [Linux · centralized exits](https://docs.kernel.org/process/coding-style.html)

**Scope** — Use one child and two distinct files in a scratch directory. In the example, `cat` gets no filename arguments. Only `redirect` sees the two filenames.

[Project 04](#04%20%C2%B7%20Unix%20shell%20with%20pipelines%20and%20job%20control) · [All projects](#Projects)

---

<a id="build-shell-connect-two-programs-with-a-pipe" data-legacy="3c"></a>

### 04c · Connect two child processes with a Unix pipe

**Platform** — Linux · C17 and POSIX

#### Description

Write `runpipe`. Run two programs at the same time and send the first program’s output into the second program’s input through a pipe, a temporary channel managed by the kernel.

#### Expected behavior

Running `./runpipe` with the fixed commands `printf 'one two\n'` and `wc -w` prints `2`.

#### Concepts to learn

1. **Pipe endpoints and data flow**

   A pipe provides a read descriptor and a write descriptor. Data moves in one direction. It has limited capacity and carries bytes without preserving the boundaries of individual writes.  
   **Book** — *The Linux Programming Interface* · §§44.1–44.2, p. 889  
   **Also** — [pipe(2)](https://man7.org/linux/man-pages/man2/pipe.2.html)

2. **Concurrent pipe readers, writers and blocking**

   A producer can fill a pipe and wait for space. The reader must be able to run while the producer is still active. Each program should see its end as an ordinary standard stream.  
   **Books** — *The Linux Programming Interface* · §44.4, p. 899 · [*xv6* · §1.3, p. 16](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=16)  
   **Also** — [Kerrisk · pipe_ls_wc.c](https://man7.org/tlpi/code/online/dist/pipes/pipe_ls_wc.c.html)

3. **Pipe closure, blocking and end of file**

   A reader sees the end only after buffered data is consumed and all writers have closed. A stray copy of a write end in the parent can keep the reader waiting.  
   **Book** — *The Linux Programming Interface* · §44.10, p. 917  
   **Also** — [pipe(7)](https://man7.org/linux/man-pages/man7/pipe.7.html)

**Scope** — Use two fixed argument lists. Both children must finish even when the producer writes more than the pipe can hold.

[Project 04](#04%20%C2%B7%20Unix%20shell%20with%20pipelines%20and%20job%20control) · [All projects](#Projects)

---

<a id="build-shell-parse-a-command-line" data-legacy="3d"></a>

### 04d · Parse shell commands, pipelines and redirections

**Platform** — Linux · C17 and POSIX

#### Description

Build a parser, a function that turns text into a structured description. Print each command, its arguments, its input and output files and whether the pipeline should run in the background. Do not execute it. Represent each token with a kind and a matching value. For a word keep a view of the text, and for an operator keep its operator code.

#### Expected behavior

`cat < in.txt | wc -w > count.txt` gives two commands. The first reads `in.txt` and the second writes `count.txt`.

#### Concepts to learn

1. **Shell tokenization and operators**

   A token is one meaningful piece of the command. Distinguish words from operators such as `>`. The same input line can contain several commands connected by pipes.  
   **Book background** — *CS:APP* · §8.4.6, p. 753  
   **Also** — [dash(1)](https://man7.org/linux/man-pages/man1/dash.1.html)

2. **Command records and argument arrays**

   An argument list is an array of strings for a single program. Keep filenames and control operators separate so the program does not accidentally receive them as ordinary arguments.  
   **Book** — *The Linux Programming Interface* · §6.6, p. 122 · §27.2, p. 567  
   **Also** — [exec(3)](https://man7.org/linux/man-pages/man3/exec.3.html)

3. **Syntax validation and token lifetime**

   A redirection operator needs a filename and a pipe needs a command on both sides. If tokens refer to positions in the original line, that line has to survive until all the tokens have been used.  
   **Book background** — *C Interfaces and Implementations* · §16.1, p. 269 · *CS:APP* · §8.4.6, p. 753  
   **Also** — [POSIX · Shell command language](https://pubs.opengroup.org/onlinepubs/9799919799/utilities/V3_chap02.html)

4. **Tagged unions and command dispatch**

   An `enum` gives names to the possible kinds. A `union` gives several members the same storage. Together they form a tagged union when the kind identifies the member to read. Use a `switch` on the kind to print each token. A fixed set of cases works well here because each case needs different data.  
   **Books** — [*Beej’s Guide to C* · §22.2](https://beej.us/guide/bgc/html/split/enumerated-types-enum.html#your-enum-is-a-type) · [*Beej’s Guide to C* · §20.9](https://beej.us/guide/bgc/html/split/structs-ii-more-fun-with-structs.html#unions)  
   **Also** — [Union members](https://en.cppreference.com/w/c/language/union.html), [C11 draft · §6.7.2.1](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf)

**Scope** — Start with tokens separated by spaces. Support `<`, `>`, `|` and a final `&`. Reject missing filenames and empty commands. Leave quotes and expansion out.

[Project 04](#04%20%C2%B7%20Unix%20shell%20with%20pipelines%20and%20job%20control) · [All projects](#Projects)

---

<a id="build-shell-change-directories-and-environment-variables" data-legacy="3e"></a>

### 04e · Implement shell built-ins for directories and environment variables

**Platform** — Linux · C17 and POSIX

#### Description

Build a small prompt that recognizes `cd`, `pwd`, `set NAME VALUE`, `get NAME` and `exit`. These are built-ins, commands the shell handles itself so changes remain after the command finishes. Use a command table whose callbacks receive the arguments and a pointer to a shell state struct. Let `exit` request that the prompt stop after the current command has been cleaned up.

#### Expected behavior

`set COLOR blue` followed by `get COLOR` prints `blue`. A subsequent `cd /` changes what `pwd` prints.

#### Concepts to learn

1. **Process working directory**

   A relative path starts in the calling process’s current directory. Changing a child’s directory does not change where its parent looks for the next file.  
   **Book** — *The Linux Programming Interface* · §18.10, p. 363  
   **Also** — [chdir(2)](https://man7.org/linux/man-pages/man2/chdir.2.html)

2. **Process environment variables**

   An environment associates names with text values. Children inherit a copy of their parent’s environment. Changing a variable in the shell affects programs started afterward.  
   **Book** — *The Linux Programming Interface* · §6.7, p. 125  
   **Also** — [setenv(3)](https://man7.org/linux/man-pages/man3/setenv.3.html)

3. **Built-ins and parent process state**

   Commands that change the shell’s own state need to run in that process. A child calling `exit` finishes the child and leaves the prompt alive.  
   **Books** — *CS:APP* · §8.4.6, p. 753 · *The Linux Programming Interface* · §25.1, p. 531  
   **Also** — [CS:APP · shell example](https://csapp.cs.cmu.edu/3e/ics3/code/ecf/shellex.c)

4. **Typed callback context and state ownership**

   All built-ins know the shell state type, so declare the callback parameter with that type. Borrow the state for one call. A built-in that keeps text after the prompt reads its next line must arrange a longer lifetime for that text.  
   **Books** — [*Beej’s Guide to C* · §23.7](https://beej.us/guide/bgc/html/split/pointers-iii-pointers-to-pointers-and-more.html#pointers-to-functions) · *C Interfaces and Implementations* · §2.4  
   **Also** — [setenv(3)](https://man7.org/linux/man-pages/man3/setenv.3.html)

**Scope** — One prompt loop with simple whitespace splitting. Use your process’s environment. Skip variable expansion in commands.

[Project 04](#04%20%C2%B7%20Unix%20shell%20with%20pipelines%20and%20job%20control) · [All projects](#Projects)

---

<a id="build-shell-manage-foreground-and-background-jobs" data-legacy="3f"></a>

### 04f · Implement foreground and background job control · Optional

**Platform** — Linux · C17 and POSIX

#### Description

Run a program in its own process group, a set of processes that receive terminal signals together. Allow it to stop, continue in the background and return to the foreground. The shell must regain the terminal when the job stops or exits.

#### Expected behavior

Start `sleep 30`. Ctrl-Z stops the job. `bg` resumes it, `fg` brings it back and Ctrl-C ends it while the prompt survives.

#### Concepts to learn

1. **Job control signals and interruption**

   Signals let the terminal or shell request a change in another process. Ctrl-C usually sends `SIGINT`, Ctrl-Z sends `SIGTSTP` and `SIGCONT` resumes a stopped job.  
   **Book** — *The Linux Programming Interface* · §§20.1–20.2, p. 388 · §34.7.3, p. 722  
   **Also** — [signal(7)](https://man7.org/linux/man-pages/man7/signal.7.html)

2. **Process groups and signal delivery**

   A process group puts all the commands in one pipeline under a shared group number. A terminal can send a single interrupt to every process in its foreground group.  
   **Book** — *The Linux Programming Interface* · §34.2, p. 701  
   **Also** — [setpgid(2)](https://man7.org/linux/man-pages/man2/setpgid.2.html)

3. **Foreground process groups and terminal ownership**

   The terminal has a foreground process group. Moving it changes which job can read interactively. Account for SIGTTOU when reclaiming control.  
   **Book** — *The Linux Programming Interface* · §§34.4–34.5, p. 706  
   **Also** — [tcsetpgrp(3)](https://man7.org/linux/man-pages/man3/tcsetpgrp.3.html)

4. **Job state transitions**

   A stopped child has not exited. Track stops, continuation and termination as distinct events.  
   **Book** — *The Linux Programming Interface* · §§26.1.2–26.1.3, p. 544 · §34.7.2, p. 717  
   **Also** — [waitpid(2)](https://man7.org/linux/man-pages/man2/waitpid.2.html), [Kerrisk · job_mon.c](https://man7.org/tlpi/code/online/dist/pgsjc/job_mon.c.html)

5. **Pseudoterminals and shell sessions**

   A terminal emulator and a shell can communicate through a pair of devices called a pseudoterminal. The shell uses the side that behaves like a terminal. You can use an ordinary terminal window for this exercise.\
   **Book** — *The Linux Programming Interface* · §§64.2–64.4, p. 1380  
   **Also** — [pty(7)](https://man7.org/linux/man-pages/man7/pty.7.html)

6. **Canonical terminal input and signal generation**

   The terminal can echo keystrokes and collect a full line before delivering it. This line-oriented behavior is called canonical mode. Some keys cause the terminal to signal a process group.  
   **Book** — *The Linux Programming Interface* · §§62.5–62.6, p. 1301  
   **Also** — [termios(3)](https://man7.org/linux/man-pages/man3/termios.3.html)

**Scope** — Start with one foreground job in an interactive terminal. Add stop and resume for that job. Pseudoterminals and terminal input modes below are background reading.

[Project 04](#04%20%C2%B7%20Unix%20shell%20with%20pipelines%20and%20job%20control) · [All projects](#Projects)

---

<a id="build-shell-see-how-linux-loads-a-program" data-legacy="3g"></a>

### 04g · Inspect ELF loading and process memory maps on Linux

**Platform** — Linux · C17 and POSIX

#### Description

Write `mapview PID`. A memory mapping connects a range of addresses in a process to code or data, often from a file. Find the ranges for a running program you own, its loader and one shared library. The loader helps bring required libraries into memory when a program starts.

Add a small target program that prints the addresses of an initialized writable global, a zero-initialized global, a live local variable and a heap allocation. Keep the objects alive while inspecting them. Match each address to a mapping and compare two launches.

#### Expected behavior

Start `sleep 60` in the background using your usual terminal shell. For a dynamically linked `sleep`, print its executable range and filename from `/proc/PID/maps`. Compare the permissions and file offset with a segment listed by `readelf -l`.

#### Concepts to learn

1. **ELF executable segments**

   ELF is a common Linux executable format. Its program headers describe ranges of the file to map into memory. An interpreter entry can name the dynamic loader that starts a program using shared libraries.  
   **Book** — *CS:APP* · §§7.7–7.9, p. 689  
   **Also** — [ELF specification](https://gabi.xinuos.com/)

2. **Relocation and runtime addresses**

   A shared library’s address may change from run to run. Relocation is the process of filling in references whose final memory addresses become known only when code is linked or loaded.  
   **Books** — *CS:APP* · §7.10, p. 698 · *The Linux Programming Interface* · §41.12, p. 854  
   **Also** — [ld.so(8)](https://man7.org/linux/man-pages/man8/ld.so.8.html)

3. **Linux process memory mappings**

   Compare file offsets and permissions with mapped ranges. Address randomization can shift a whole image without changing its relative layout.  
   **Books** — *CS:APP* · §9.7.2, p. 828 · *The Linux Programming Interface* · §12.1, p. 223  
   **Also** — [proc_pid_maps(5)](https://man7.org/linux/man-pages/man5/proc_pid_maps.5.html)

4. **Static data, heap and stack placement**

   Locate executable code, read-only data, writable data, zero-filled storage, the stack and anonymous mappings. ELF sections such as `.data` and `.bss` can share a mapped range. A large allocation can live outside the range labeled `[heap]`. The permissions and private or shared flag describe a mapping. They cannot tell you which physical pages are currently shared.  
   **Book** — *The Linux Programming Interface* · §§6.3–6.4  
   **Also** — [proc_pid_maps(5)](https://man7.org/linux/man-pages/man5/proc_pid_maps.5.html), [proc_pid_smaps(5)](https://man7.org/linux/man-pages/man5/proc_pid_smaps.5.html)

**Scope** — Linux with a dynamically linked executable. Read the text file Linux provides for the process. Use `readelf` for the executable itself.

[Project 04](#04%20%C2%B7%20Unix%20shell%20with%20pipelines%20and%20job%20control) · [All projects](#Projects)

---

<a id="build-shell-list-a-directory-and-trace-ls" data-legacy="3h"></a>

### 04h · Trace directory enumeration and path lookup in `ls` · Optional

**Platform** — Linux · C17 and POSIX

#### Description

Write `list` to print names and file types in one directory. Trace the calls your program makes to the kernel and compare them with `ls -l`. Explain why a long listing can require more file information.

#### Expected behavior

In a directory containing `notes` and `src/`, report a file and a directory. Locate the calls that obtained the names in both traces.

#### Concepts to learn

1. **Directory stream ownership and cleanup**

   A directory stream owns resources that must be released even after a failed read.  
   **Book** — *The Linux Programming Interface* · §18.8, p. 352  
   **Also** — [opendir(3)](https://man7.org/linux/man-pages/man3/opendir.3.html)

2. **Directory entry lifetime and end-of-stream detection**

   Distinguish an error from end of stream and account for the limited lifetime of the returned entry.  
   **Book** — *CS:APP* · §10.7, p. 905  
   **Also** — [readdir(3)](https://man7.org/linux/man-pages/man3/readdir.3.html), [Kerrisk · list_files.c](https://man7.org/tlpi/code/online/dist/dirs_links/list_files.c.html)

3. **Batched directory reads and variable-length records**

   The kernel can return multiple variable-length records in one call. The library exposes them one at a time.  
   **Book background** — *The Linux Programming Interface* · §18.8, p. 352  
   **Also** — [getdents(2)](https://man7.org/linux/man-pages/man2/getdents.2.html)

4. **Path resolution, inodes and lookup caches**

   A directory connects names to file records called inodes. The kernel can remember earlier lookups in memory, so finding a name may require no new disk read.  
   **Books** — *Linux Kernel Development* · Ch. 13, pp. 275–278 · *The Linux Programming Interface* · §14.5, p. 259  
   **Also** — [Linux — Virtual filesystem](https://docs.kernel.org/filesystems/vfs.html), [Linux — Pathname lookup](https://docs.kernel.org/filesystems/path-lookup.html)

**Scope** — Use a small directory. Skip `.` and `..`. If an entry does not say what kind of file it is, ask the system for its file information. Use `strace` to record the system calls.

[Project 04](#04%20%C2%B7%20Unix%20shell%20with%20pipelines%20and%20job%20control) · [All projects](#Projects)

---

<a id="build-shell-turn-a-command-stream-into-a-syntax-tree" data-legacy="3i"></a>

### 04i · Build a shell syntax tree from postfix tokens · Optional

**Platform** — macOS or Linux · C17

#### Description

Build `plan` with the command records from 04d. Read a line in postfix order, where every binary operator follows its two operands. A word names a command. The operators `|` and `&&` join two commands or subtrees. Build one tree and print its fully parenthesized form without executing it.

#### Expected behavior

The input `list filter | count &&` prints `((list | filter) && count)`. Reject `list |` and `list count`. A failed parse must release every partial tree.

#### Concepts to learn

1. **Stack operations and postfix parsing**

   A stack removes the most recently pushed value. Store subtree roots on the stack. A binary operator needs two roots and their order matters. A complete input leaves one root.  
   **Book** — [*Open Data Structures* · §2.1](https://opendatastructures.org/ods-cpp/2_Array_Based_Lists.html)  
   **Also** — [Princeton · stacks and expression evaluation](https://algs4.cs.princeton.edu/13stacks/)

2. **Binary syntax trees and traversal**

   A leaf holds a command. An internal node holds an operator with left and right children. For infix output, visit the left child, the operator and the right child in order. A postorder walk visits both children before the operator and should recover the input tokens.  
   **Book** — [*Open Data Structures* · §6.1](https://opendatastructures.org/ods-cpp/6_Binary_Trees.html)  
   **Also** — [Princeton · expression evaluation](https://algs4.cs.princeton.edu/13stacks/)

**Scope** — One word per command. Bound the number of tokens and tree depth. Use an array of nodes with stable indexes. For a recursive walk, each call visits a smaller subtree and stops at a leaf. The shell can keep executing simple pipelines.

[Project 04](#04%20%C2%B7%20Unix%20shell%20with%20pipelines%20and%20job%20control) · [All projects](#Projects)

---

<a id="build-shell-final" data-legacy="3final"></a>

### 04 final · Combine shell built-ins, redirection and pipelines in `msh`

**Platform** — Linux · C17 and POSIX

#### Description

Build `msh`. Combine the prompt, parser, launcher, redirection and pipelines. First support `cd`, `pwd`, `set`, `get` and `exit` on foreground commands. For the job-control extension, add `jobs`, `bg` and `fg` after 04f. Add a trace mode showing the process IDs and pipe ends for each stage. Trace a run of `ls | wc -l` and identify each child, the program it loads and the pipe ends it keeps. Use 04g to recognize the loader in the trace.

Use the token tags to distinguish redirections from arguments and the callback table for built-ins. After a failed redirection, the next command should still use the terminal. Release temporary parsing storage even on this path.

If you completed 04h, locate the directory reads in the trace. If you completed 04i, compare a three-command pipeline with the plan printed from the equivalent postfix input.

#### Expected behavior

In a directory containing three ordinary files with simple names, `ls | wc -l` prints `3`. Trace output goes to standard error so it cannot change that count. With job control enabled, `sleep 30 &` returns a prompt and `jobs` lists the running job.

#### Concepts to learn

1. **Process creation and `PATH` search**

   A child inherits process state from `fork`. PATH-aware exec functions locate a candidate executable when given a bare command name.  
   **Book** — *The Linux Programming Interface* · §24.2, p. 515 · §27.2.1, p. 568  
   **Also** — [fork(2)](https://man7.org/linux/man-pages/man2/fork.2.html), [execvp(3)](https://man7.org/linux/man-pages/man3/exec.3.html), [CS:APP · shellex.c](https://csapp.cs.cmu.edu/3e/ics3/code/ecf/shellex.c)

2. **Process image replacement with `exec`**

   Successful execution changes the program running under the same PID. Open descriptors can survive this transition.  
   **Books** — *The Linux Programming Interface* · §27.1, p. 563 · *CS:APP* · §7.9, p. 697  
   **Also** — [execve(2)](https://man7.org/linux/man-pages/man2/execve.2.html), [Kerrisk · t_execve.c](https://man7.org/tlpi/code/online/dist/procexec/t_execve.c.html)

3. **Pipeline process and descriptor ownership**

   Each child keeps the descriptors for its own input and output. For the job-control extension, put all stages of a pipeline in one process group and give terminal input to the foreground group.\
   **Book** — *The Linux Programming Interface* · §34.7.2, p. 717 · §44.4, p. 899  
   **Also** — [setpgid(2)](https://man7.org/linux/man-pages/man2/setpgid.2.html), [tcsetpgrp(3)](https://man7.org/linux/man-pages/man3/tcsetpgrp.3.html), [Kerrisk · pipe_ls_wc.c](https://man7.org/tlpi/code/online/dist/pipes/pipe_ls_wc.c.html)

4. **Pipe blocking, EOF and `SIGPIPE`**

   A reader sees EOF only after buffered data is consumed and all writers close. A writer with no readers can receive SIGPIPE.  
   **Book** — *The Linux Programming Interface* · §44.10, p. 917  
   **Also** — [pipe(7)](https://man7.org/linux/man-pages/man7/pipe.7.html)

5. **File descriptor lifetime and cleanup**

   Account for the parent's copies as well as those inherited by both children.  
   **Book** — *The Linux Programming Interface* · §27.4, p. 575 · §5.4, p. 94  
   **Also** — [close(2)](https://man7.org/linux/man-pages/man2/close.2.html)

6. **Optional · background job updates with `SIGCHLD`**

   Linux can notify a parent through `SIGCHLD` when a child changes state. One notification may cover several children. Keep their recorded states consistent with the statuses the shell collects.  
   **Book** — *The Linux Programming Interface* · §26.3, p. 555 · §34.7.2, p. 717  
   **Also** — [waitpid(2)](https://man7.org/linux/man-pages/man2/waitpid.2.html)

7. **Shell command execution and system call tracing**

   Separate the work done by your shell from the work done by the new program. In a Linux trace, identify the call that starts `ls`, the loader’s memory mappings, the directory reads, the output writes and the shell waiting for completion. The exact calls can vary.  
   **Books** — *Systems Performance* · §5.5.4, p. 205 · *CS:APP* · §8.4.6, p. 753  
   **Also** — [strace(1)](https://man7.org/linux/man-pages/man1/strace.1.html), [ELF specification](https://gabi.xinuos.com/), [getdents(2)](https://man7.org/linux/man-pages/man2/getdents.2.html)

**Scope** — Run built-ins as standalone commands. Support one foreground pipeline. Reject `&` until you add background jobs. Use the syntax from 04d. Leave scripting, quoting and wildcard expansion out.

[Project 04](#04%20%C2%B7%20Unix%20shell%20with%20pipelines%20and%20job%20control) · [All projects](#Projects)

---

<a id="project-allocators" data-legacy="4"></a>

## 05 · Memory allocator library in C

**Path** — Foundation

**Builds on** — [02](#02%20%C2%B7%20C%20library%20for%20byte%20buffers%20and%20text%20parsing) · [03](#03%20%C2%B7%20Least%20recently%20used%20%28LRU%29%20cache%20in%20C)

Build three ways to hand out memory. Use an arena for data discarded together, a pool for equal-sized objects and a free list for different sizes. Start by controlling where an allocation begins.

**First pass** — Keep the allocator library as a portfolio candidate. Document the ownership and failure contract.

- [05a · Implement aligned allocation and deallocation](#05a%20%C2%B7%20Implement%20aligned%20allocation%20and%20deallocation)
- [05b · Implement a bump allocator with arena reset](#05b%20%C2%B7%20Implement%20a%20bump%20allocator%20with%20arena%20reset)
- [05c · Implement a fixed-size object pool with a free list](#05c%20%C2%B7%20Implement%20a%20fixed-size%20object%20pool%20with%20a%20free%20list)
- [05d · Implement a first-fit allocator with block coalescing](#05d%20%C2%B7%20Implement%20a%20first-fit%20allocator%20with%20block%20coalescing)
- [05e · Build a polymorphic allocator interface with function pointers](#05e%20%C2%B7%20Build%20a%20polymorphic%20allocator%20interface%20with%20function%20pointers)
- **[05 final · Build a word index with arena, pool and free-list allocators](#05%20final%20%C2%B7%20Build%20a%20word%20index%20with%20arena%2C%20pool%20and%20free-list%20allocators)**

**Read and investigate** — Compare your table with [SQLite’s allocation interface](https://www.sqlite.org/c3ref/mem_methods.html). Revisit the failure case from 05e after a few days. Give yourself only the failing input. Find the first incorrect size or ownership change in a debugger, then rerun the case with a sanitizer.

[Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions)

---

<a id="build-allocators-return-memory-at-an-aligned-address" data-legacy="4a"></a>

### 05a · Implement aligned allocation and deallocation

**Platform** — macOS or Linux · C17

#### Description

Write `aligned_malloc(size, alignment)` and `aligned_free(ptr)`. An aligned address is a multiple of the requested boundary. Make the returned bytes usable and remember enough information to release the original allocation later.

#### Expected behavior

A 24-byte request with alignment 64 returns an address divisible by 64. Free several requests in a different order.

#### Concepts to learn

1. **Allocation size and the pointer returned by `malloc`**

   A pointer returned by `malloc` identifies the start of allocated space. Returning a later address to meet an alignment requirement creates a second address to track. Only the original one may be passed to `free`.  
   **Books** — *CS:APP* · §9.9.1, p. 840 · *The Linux Programming Interface* · §7.1.2, p. 140  
   **Also** — [malloc(3)](https://man7.org/linux/man-pages/man3/malloc.3.html)

2. **Alignment constraints and `posix_memalign`**

   Alignment is a rule about where an object may begin in memory. A 16-byte boundary means the address is a multiple of 16. Compare your function’s contract with the one specified for `posix_memalign`.  
   **Books** — [*Beej’s Guide to C* · §12.6](https://beej.us/guide/bgc/html/split/manual-memory-allocation.html) · *CS:APP* · §3.9.3, p. 273  
   **Also** — [posix_memalign(3)](https://man7.org/linux/man-pages/man3/posix_memalign.3.html)

3. **Padding and byte pointer arithmetic**

   The initial address determines how much space is lost before the first suitably aligned byte. Use `unsigned char *` for byte offsets within the allocation. Arithmetic on `void *` is a GNU extension. If you calculate padding from `uintptr_t`, document the flat address representation assumed on these targets.  
   **Books** — *CS:APP* · §3.9.3, p. 273 · [*Beej’s Guide to C* · §11.1](https://beej.us/guide/bgc/html/split/pointers2.html)  
   **Also** — [Chris Wellons — Arena allocator tips](https://nullprogram.com/blog/2023/09/27/), [posix_memalign(3)](https://man7.org/linux/man-pages/man3/posix_memalign.3.html)

4. **Saving the original pointer for aligned deallocation**

   The original pointer is metadata, information the allocator needs about the block. Any metadata stored beside the returned bytes must fit within the original allocation and be correctly aligned for the way it is accessed.  
   **Book** — *CS:APP* · §9.9.6, p. 847 · §9.11.9, p. 874  
   **Also** — [C object model](https://en.cppreference.com/w/c/language/object.html)

5. **Checked size arithmetic and overflow**

   Account for array multiplication, hidden metadata and worst-case padding. Check each intermediate expression in the type that evaluates it.  
   **Book** — *CS:APP* · §2.3.1, p. 84 · §2.3.4, p. 96  
   **Also** — [Integer conversions](https://en.cppreference.com/w/c/language/conversion.html), [GCC builtins](https://gcc.gnu.org/onlinedocs/gcc/Integer-Overflow-Builtins.html)

6. **Allocation ownership and matching deallocation**

   The underlying free operation needs the original allocation pointer. An adjusted interior pointer is only part of your custom API.  
   **Books** — *The Linux Programming Interface* · §7.1.2, p. 140 · *C Interfaces and Implementations* · §2.4, p. 24  
   **Also** — [malloc(3)](https://man7.org/linux/man-pages/man3/malloc.3.html)

7. **Boundary tests for size and alignment**

   Exercise offset and size extremes. Sanitizers see the backing allocation, so also check that payload writes leave your metadata intact.  
   **Books** — *C Interfaces and Implementations* · §5.3, p. 76 · *CS:APP* · §9.11.5, p. 872  
   **Also** — [LLVM — AddressSanitizer](https://clang.llvm.org/docs/AddressSanitizer.html)

8. **Struct layout, padding and alignment**

   Compare `sizeof`, `_Alignof` and the `offsetof` values of a header containing a byte flag, a length and the original pointer. Reorder the fields and observe the result. Padding between fields and at the end lets the next object in an array start correctly aligned. Include all of it in the allocation budget.  
   **Books** — [*Beej’s Guide to C* · §§20.5–20.6](https://beej.us/guide/bgc/html/split/structs-ii-more-fun-with-structs.html#struct-padding-bytes) · *Modern C* · §12.7  
   **Also** — [C11 draft · §§6.2.8, 6.7.2.1](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf), [Object layout](https://en.cppreference.com/w/c/language/object.html)

**Scope** — Use `malloc` and `free` underneath. Accept powers of two at least as large as pointer alignment. Reject impossible sizes and invalid alignments.

[Project 05](#05%20%C2%B7%20Memory%20allocator%20library%20in%20C) · [All projects](#Projects)

---

<a id="build-allocators-build-an-arena-allocator" data-legacy="4b"></a>

### 05b · Implement a bump allocator with arena reset

**Platform** — macOS or Linux · C17

#### Description

Reserve a block of memory and hand out smaller pieces by moving a position called the cursor. Reset the cursor to reuse the entire block. Add a checkpoint, a saved position that lets you discard only newer allocations.

#### Expected behavior

Store a filename, save the cursor, then split a line into temporary words. Rewind to the saved position. The filename remains valid, but the temporary words expire.

#### Concepts to learn

1. **Arena storage and bump allocation**

   An arena is one allocation divided into smaller pieces with a shared lifetime. A cursor records how much space has already been handed out. Moving it forward is often called bump allocation.  
   **Book** — *C Interfaces and Implementations* · §§6.1–6.2, p. 90  
   **Also** — [Ginger Bill · linear allocation](https://www.gingerbill.org/article/2019/02/08/memory-allocation-strategies-002/)

2. **Alignment and padding**

   The next aligned address depends on the current cursor. Padding also consumes capacity.  
   **Books** — *C Interfaces and Implementations* · §6.2, p. 92 · *CS:APP* · §3.9.3, p. 273  
   **Also** — [Chris Wellons — Arena allocator tips](https://nullprogram.com/blog/2023/09/27/)

3. **Shared object lifetimes and bulk release**

   Resetting the cursor makes earlier storage available for reuse. References to the old words must not escape the line being processed.  
   **Book** — *C Interfaces and Implementations* · §§6.1–6.2, p. 90  
   **Also** — [Chris Wellons — Arena allocator tips](https://nullprogram.com/blog/2023/09/27/), [Hanson repo · src/arena.c](https://github.com/drh/cii)

4. **Arena capacity and overflow checks**

   Account for the requested bytes and padding before changing the cursor. Failure should leave the arena usable.  
   **Books** — *C Interfaces and Implementations* · §6.2, p. 92 · *CS:APP* · §2.3.1, p. 84  
   **Also** — [GCC builtins](https://gcc.gnu.org/onlinedocs/gcc/Integer-Overflow-Builtins.html)

5. **Arena checkpoints and rollback**

   A saved cursor allows an inner operation to discard its temporary data while retaining allocations made before it.  
   **Book background** — *C Interfaces and Implementations* · §6.2, p. 92  
   **Also** — [Chris Wellons — Arena allocator tips](https://nullprogram.com/blog/2023/09/27/)

**Scope** — One fixed block, aligned allocations, reset and destruction. Restore nested checkpoints in reverse order. No individual frees.

[Project 05](#05%20%C2%B7%20Memory%20allocator%20library%20in%20C) · [All projects](#Projects)

---

<a id="build-allocators-reuse-fixed-size-objects-in-a-pool" data-legacy="4c"></a>

### 05c · Implement a fixed-size object pool with a free list

**Platform** — macOS or Linux · C17

#### Description

Divide one block into slots for connection records. Give each record a numeric identifier and a byte counter. Keep unused slots linked together so that a returned slot can satisfy the next request. After a release, allocate a different record in the same slot. Verify its fields through the new record and check that another live slot is unchanged.

#### Expected behavior

A two-slot pool rejects the third live request. Releasing the first record makes another request possible.

#### Concepts to learn

1. **Pool storage and slot layout**

   The pool reserves one block and divides it into slots. That block is its backing storage. Releasing the whole block ends the lifetime of every slot, including ones still in use.  
   **Books** — *C Interfaces and Implementations* · §6.2, p. 92 · *The Linux Programming Interface* · §7.1.2, p. 140  
   **Also** — [Chris Wellons — Arena allocator tips](https://nullprogram.com/blog/2023/09/27/)

2. **Intrusive free lists in unused slots**

   A slot can hold either a live object or a link to the next unused slot. Make room for the larger of those two representations and respect the alignment of both.  
   **Book** — *CS:APP* · §9.9.13, p. 862  
   **Also** — [Ginger Bill — Pool allocators](https://www.gingerbill.org/article/2019/02/16/memory-allocation-strategies-004/)

3. **Pool slot size, stride and alignment**

   The stride is the distance between the starts of neighboring slots. It must fit either the record or a link and preserve the required alignment at every slot, including the second one.  
   **Book** — *CS:APP* · §3.9.3, p. 273  
   **Also** — [C object model](https://en.cppreference.com/w/c/language/object.html)

4. **Free lists and internal fragmentation**

   Equal slots eliminate the search for a suitable hole but can waste bytes inside every allocation.  
   **Book** — *CS:APP* · §9.9.4, p. 846 · §9.9.13, p. 862  
   **Also** — [OSTEP — Free-space management](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-freespace.pdf)

5. **Arenas and size classes**

   Compare the single pool with size classes that group requests by suitable allocation size.  
   **Books** — *CS:APP* · §9.9.14, p. 863 · [*OSTEP* · §17.4](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-freespace.pdf#page=13)  
   **Also** — [jemalloc manual](https://jemalloc.net/jemalloc.3.html)

6. **Effective type, object lifetime and strict aliasing**

   Aliasing means two pointers reach the same storage. C limits the types through which a stored value can be accessed. In allocated storage without a declared type, a typed write can establish the effective type for subsequent reads. Write the free link before reading it and initialize a new record before accessing its fields. A cast alone does neither. Returning a slot ends the client’s right to use it even while the backing allocation lives.  
   **Book** — *Modern C* · §§12.3, 12.6–12.7  
   **Also** — [C11 draft · §§6.2.4, 6.5 ¶¶6–7](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf), [Clang · strict aliasing](https://clang.llvm.org/docs/UsersManual.html)

**Scope** — One record type. Allocate the block once and release the entire pool at shutdown.

[Project 05](#05%20%C2%B7%20Memory%20allocator%20library%20in%20C) · [All projects](#Projects)

---

<a id="build-allocators-allocate-different-sizes-from-a-free-list" data-legacy="4d"></a>

### 05d · Implement a first-fit allocator with block coalescing

**Platform** — macOS or Linux · C17

#### Description

Keep a list of unused ranges inside one block. Give each request the first range large enough, split excess space into another range and merge neighboring ranges when freed. Print the holes after each operation.

#### Expected behavior

Two adjacent free ranges of 32 bytes can become a 64-byte range before accounting for any bookkeeping.

#### Concepts to learn

1. **Block headers and allocation metadata**

   A returned payload must have a recoverable block extent, including any space consumed by alignment.  
   **Book** — *CS:APP* · §9.9.6, p. 847 · §9.9.11, p. 851  
   **Also** — [Ginger Bill — Free list allocators](https://www.gingerbill.org/article/2021/11/30/memory-allocation-strategies-005/), [CS:APP · mm.c](https://csapp.cs.cmu.edu/3e/ics3/code/vm/malloc/mm.c)

2. **Internal and external fragmentation**

   Unused space inside an allocated block is internal fragmentation. Separate holes that add up to enough space but cannot hold one large request are external fragmentation.  
   **Book** — *CS:APP* · §9.9.4, p. 846  
   **Also** — [OSTEP — Free-space management](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-freespace.pdf)

3. **Block splitting and coalescing**

   A split needs enough leftover space for a usable free block. Coalescing depends on adjacency in memory, not just list order.  
   **Book** — *CS:APP* · §9.9.8, p. 849 · §§9.9.10–9.9.11, p. 850  
   **Also** — [Ginger Bill — Free list allocators](https://www.gingerbill.org/article/2021/11/30/memory-allocation-strategies-005/), [CS:APP · mm.c](https://csapp.cs.cmu.edu/3e/ics3/code/vm/malloc/mm.c)

4. **Block boundaries and metadata corruption**

   A write past one suballocation can damage the next block without leaving the backing allocation. Validate neighboring records independently.  
   **Books** — *CS:APP* · §9.11.5, p. 872 · *C Interfaces and Implementations* · §5.3, p. 76  
   **Also** — [LLVM — AddressSanitizer](https://clang.llvm.org/docs/AddressSanitizer.html)

5. **Metadata access and type punning**

   Type punning interprets a representation as a different type. Reading another union member in C depends on the representation and can encounter a trap representation, a bit pattern invalid for that type. For metadata at byte offsets, copy a previously stored value back into a properly aligned object of the original type with `memcpy`. This also avoids dereferencing a misaligned pointer.  
   **Books** — *Modern C* · §§12.1–12.2, 12.6 · [*Beej’s Guide to C* · §20.9.1](https://beej.us/guide/bgc/html/split/structs-ii-more-fun-with-structs.html#union-type-punning)  
   **Also** — [C11 draft · §§6.2.6.1, 6.5.2.3, 7.24.2.1](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf), [Linux · unaligned accesses](https://docs.kernel.org/core-api/unaligned-memory-access.html)

**Scope** — Use a fixed block and one thread. Use offsets within that block to order holes and check for adjacency. Store each block’s size and whether it is free.

[Project 05](#05%20%C2%B7%20Memory%20allocator%20library%20in%20C) · [All projects](#Projects)

---

<a id="build-allocators-polymorphic-allocator-interface" data-legacy="4e"></a>

### 05e · Build a polymorphic allocator interface with function pointers

**Platform** — macOS or Linux · C17

#### Description

Build `grow`, a byte array that accepts an allocator when it is created. Select the arena from 05b or the free list from 05d on the command line. Start with room for four bytes. When the next byte would exceed capacity, request twice the space and copy the live bytes. Keep the array code identical for both runs.

#### Expected behavior

```console
$ ./grow arena abcdef
length=6 capacity=8 data=abcdef
$ ./grow freelist abcdef
length=6 capacity=8 data=abcdef
$ ./grow freelist abcdef --fail-second
growth failed length=4 capacity=4 data=abcd
```

Use regions large enough for both requests including padding. Also try the failed request with the arena. After successful growth the free list can reuse the old block immediately. The arena holds both blocks until its owner resets it.

#### Concepts to learn

1. **Allocator callback signatures and adapters**

   An adapter translates a common call into a particular allocator’s operation. Define one allocation signature taking a `void *` context, two `size_t` arguments for byte count and alignment, and returning a `void *` or `NULL` on failure. An optional release function accepts two `void *` arguments, the context and a live block, and returns nothing. Write functions with those exact signatures. Calling through an incompatible function pointer has undefined behavior.  
   **Books** — [*Beej’s Guide to C* · §23.7](https://beej.us/guide/bgc/html/split/pointers-iii-pointers-to-pointers-and-more.html#pointers-to-functions) · *C Interfaces and Implementations* · §5.1  
   **Also** — [C11 draft · §6.5.2.2 ¶9](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf), [Function pointers](https://en.cppreference.com/w/c/language/pointer.html)

2. **C-style polymorphism with operation tables and context pointers**

   An operation table, also called a vtable, groups function pointers by role. Pair a pointer to a read-only table with a context pointing to one allocator instance. Each adapter converts the context back to its own state type. Choosing that pair at run time lets one array work with different implementations. Two arenas can share a table while keeping separate cursors.  
   **Books** — [*Beej’s Guide to C* · §11.3](https://beej.us/guide/bgc/html/split/pointers2.html#void-pointers) · [*Beej’s Guide to C* · §23.7](https://beej.us/guide/bgc/html/split/pointers-iii-pointers-to-pointers-and-more.html#pointers-to-functions)  
   **Also** — [SQLite · memory allocator methods](https://www.sqlite.org/c3ref/mem_methods.html), [C11 draft · §6.3.2.3](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf)

3. **Allocator capabilities, ownership and lifetime**

   Use an absent release callback to mean that only the owner can reclaim storage in bulk. The array may release its own blocks through the originating instance when supported. It must never reset a shared arena. The table and state must outlive the array and any outstanding allocations. Count individual releases before destroying the array. Successful growth should produce one with the free list and zero with the arena. The pool in the next mini-project needs an exact size and an alignment limit.\
   **Book** — *C Interfaces and Implementations* · §§5.1, 6.1  
   **Also** — [Hanson · arena interface](https://raw.githubusercontent.com/drh/cii/master/include/arena.h), [Pool allocation](https://www.gingerbill.org/article/2019/02/16/memory-allocation-strategies-004/)

4. **Array growth and allocation failure guarantees**

   Require a positive size and a supported power-of-two alignment. For this array use the alignment of a pointer. Reject invalid requests, overflow and exhaustion without consuming space. Only replace the array’s pointer and capacity once the new storage contains the old data. An unsuccessful append must leave the previous bytes readable.  
   **Books** — *C Interfaces and Implementations* · §§10.1–10.2 · [*Beej’s Guide to C* · §12.5](https://beej.us/guide/bgc/html/split/manual-memory-allocation.html#changing-allocated-size-with-realloc)  
   **Also** — [GCC · checked arithmetic](https://gcc.gnu.org/onlinedocs/gcc/Integer-Overflow-Builtins.html), [posix_memalign(3)](https://man7.org/linux/man-pages/man3/posix_memalign.3.html)

**Scope** — Two adapters, one array and one thread. Count requests to force the second allocation to fail. Use allocate-and-copy growth only. Save the pool adapter for the final project.

[Project 05](#05%20%C2%B7%20Memory%20allocator%20library%20in%20C) · [All projects](#Projects)

---

<a id="build-allocators-final" data-legacy="4final"></a>

### 05 final · Build a word index with arena, pool and free-list allocators

**Platform** — macOS or Linux · C17

#### Description

Build a text index that counts words. Use an arena for temporary words in a line, a pool for the records that hold counts and a free list for the saved spellings. Pass three instances of the 05e interface to the index.

Configure the pool from 05c for word records instead of connection records. Add an adapter that accepts exactly the size of one word record and only alignments its slots provide. Advertise those limits alongside each table and context. Keep reset and destruction with the owner of each region.

#### Expected behavior

After processing `red red` and resetting the temporary arena, the saved record still says `red 2`. Removing it releases both the record and its spelling. An oversized pool request should fail without taking a slot. Force a spelling allocation to fail after reserving a record. The next valid insertion should still have that slot available and the earlier counts should be intact.

#### Concepts to learn

1. **Allocator capability checks**

   Match a client’s size, alignment and release needs to the advertised capabilities before accepting its allocator. The record store needs individual release. The spelling store also needs variable sizes. Run the same input with the free list supplying both records and spellings. The counts should agree.  
   **Book** — [*Beej’s Guide to C* · §23.7](https://beej.us/guide/bgc/html/split/pointers-iii-pointers-to-pointers-and-more.html)  
   **Also** — [C — Function pointers](https://en.cppreference.com/w/c/language/pointer.html)

2. **Allocation contracts for alignment, size and failure**

   State alignment, overflow, zero-size and failure behavior consistently across the backends. Return a reserved record to the instance that supplied it if copying the spelling fails. Publish the new entry only when both allocations have succeeded.  
   **Books** — *C Interfaces and Implementations* · §5.1, p. 69 · *CS:APP* · §9.9.3, p. 844  
   **Also** — [posix_memalign(3)](https://man7.org/linux/man-pages/man3/posix_memalign.3.html), [GCC builtins](https://gcc.gnu.org/onlinedocs/gcc/Integer-Overflow-Builtins.html)

3. **Arena reset and individual object lifetimes**

   A temporary token may disappear after a line. Copy the bytes needed by an entry before reset.  
   **Book** — *C Interfaces and Implementations* · §5.1, p. 69 · §6.1, p. 90  
   **Also** — [Chris Wellons — Arena allocator tips](https://nullprogram.com/blog/2023/09/27/), [Ginger Bill — Pool allocators](https://www.gingerbill.org/article/2019/02/16/memory-allocation-strategies-004/)

4. **Variable-size blocks and free-list coalescing**

   Deleted keys leave differently sized holes. Account for padding when recovering each block and coalescing neighbors.  
   **Book** — *CS:APP* · §§9.9.12–9.9.14, p. 854  
   **Also** — [Ginger Bill — Free list allocators](https://www.gingerbill.org/article/2021/11/30/memory-allocation-strategies-005/)

**Scope** — Use one region per allocator. Check requested alignments as in 05a and reject unsupported ones. Allow a whole-arena reset and individual releases for the pool and free list. Keep the program single-threaded.

[Project 05](#05%20%C2%B7%20Memory%20allocator%20library%20in%20C) · [All projects](#Projects)

---

<a id="project-memory" data-legacy="5"></a>

## 06 · Virtual memory and page replacement simulator

**Path** — Foundation

**Environment** — Linux for 06d

**Builds on** — [03](#03%20%C2%B7%20Least%20recently%20used%20%28LRU%29%20cache%20in%20C) · [04](#04%20%C2%B7%20Unix%20shell%20with%20pipelines%20and%20job%20control) · [05](#05%20%C2%B7%20Memory%20allocator%20library%20in%20C)

A program refers to memory using numbers called virtual addresses. The processor and operating system map them to physical memory. Build a simulator that explains where each access goes and why some accesses must wait or fail.

**First pass** — Start with array-backed regions. Use a balanced tree on the kernel path.

- [06a · Trace CPU loads and memory access patterns](#06a%20%C2%B7%20Trace%20CPU%20loads%20and%20memory%20access%20patterns)
- [06b · Implement two-level page table translation](#06b%20%C2%B7%20Implement%20two-level%20page%20table%20translation)
- [06c · Cache address translations in a simulated TLB](#06c%20%C2%B7%20Cache%20address%20translations%20in%20a%20simulated%20TLB)
- [06d · Measure page faults and copy-on-write after `fork`](#06d%20%C2%B7%20Measure%20page%20faults%20and%20copy-on-write%20after%20fork)
- [06e · Compare FIFO and Clock page replacement](#06e%20%C2%B7%20Compare%20FIFO%20and%20Clock%20page%20replacement)
- [06f · Implement virtual memory range lookup and updates](#06f%20%C2%B7%20Implement%20virtual%20memory%20range%20lookup%20and%20updates)
- [06g · Index virtual memory regions with a red-black tree · Optional](#06g%20%C2%B7%20Index%20virtual%20memory%20regions%20with%20a%20red-black%20tree%20%C2%B7%20Optional)
- **[06 final · Simulate address translation, page faults and eviction](#06%20final%20%C2%B7%20Simulate%20address%20translation%2C%20page%20faults%20and%20eviction)**

**Read and investigate** — Trace one address through [xv6 · walk](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/vm.c). Compare the number of levels and permission flags with your model. Reproduce a stale translation after remapping one simulated page and test the invalidation fix.

[Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions)

---

<a id="build-memory-trace-a-load-from-instruction-to-memory"></a>

### 06a · Trace CPU loads and memory access patterns

**Platform** — Linux or macOS · C17 and a debugger

#### Description

Build a small address-trace reader. Sum the unsigned byte at each valid offset into a fixed byte array. Reject out-of-range offsets before indexing. Stop inside the loop, locate the load and the addition in disassembly and record one iteration in terms of registers and memory.

#### Expected behavior

With bytes 2, 5 and 8, offsets 2, 0 and 2 give 18. Offset 3 reports an error. A second version with two independent partial sums gives the same total. Compare the instructions emitted when optimization is enabled.

#### Concepts to learn

1. **Load instructions and CPU registers**

   A program counter identifies an instruction. Registers hold operands such as a base address, an offset and an accumulator. Separate computing an address from reading the byte stored there.  
   **Book** — *CS:APP* · §§3.4, 5.7.1  
   **Also** — [LLDB tutorial](https://lldb.llvm.org/use/tutorial.html)

2. **Instruction pipelines and data dependencies**

   A pipeline overlaps steps of different instructions. Each update of one accumulator depends on its previous value. Compare that dependency with two accumulators. A branch predictor guesses which instruction comes next. Identify the branch or conditional operation guarding the load.  
   **Book background** — *CS:APP* · §§4.4, 5.9.1, 5.11.2  
   **Also** — [LLVM · loop vectorization](https://llvm.org/docs/Vectorizers.html)

3. **Cache and main memory hierarchy**

   A cache keeps copies of recently accessed memory in fixed-size lines. Classify nearby and repeated offsets for an assumed 64-byte line. A virtual page is a separate unit for address translation.  
   **Book** — *CS:APP* · §§6.2–6.4  
   **Also** — [OSTEP · Paging](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-paging.pdf)

**Scope** — One process, small inputs and a wide unsigned result. Keep the offset trace for the page simulator. No assembly programming or timing target. Use your debugger’s disassembly view. Single-step the instructions between the bounds check and the update.

[Project 06](#06%20%C2%B7%20Virtual%20memory%20and%20page%20replacement%20simulator) · [All projects](#Projects)

---

<a id="build-memory-translate-addresses-with-two-levels-of-tables" data-legacy="5a"></a>

### 06b · Implement two-level page table translation

**Platform** — macOS or Linux · C17

#### Description

Split virtual memory into fixed-size pages and physical memory into equally sized frames. Write a program that finds the frame for a page through two tables. Print both indexes, the byte offset and either a physical address or a reason the access failed. Represent an entry in the second table as one unsigned 32-bit word with the frame number in bits 31 through 12, counting from bit 0 at the right, a present flag in bit 0 and a writable flag in bit 1. Leave other bits clear.

Allocate a second-level table only when a page in its range is first mapped. Compare the table count for pages 0 and 1 against pages 0 and 1024. Both traces map two pages, but the second needs two leaf tables.

#### Expected behavior

With 4 KiB pages, virtual address `0x1003` is page 1 plus 3 bytes. If page 1 maps to frame 5, the result is `0x5003`. A present, read-only entry for frame 5 is `0x00005001`. Reading through it succeeds and writing through it reports a protection fault.

#### Concepts to learn

1. **Virtual pages and physical frames**

   An address a program uses belongs to its own virtual address space. A page table records which physical frame, if any, supplies the bytes for each virtual page. A fault transfers control to the kernel when an access needs attention.  
   **Books** — *The Linux Programming Interface* · §6.4, p. 118 · [*xv6* · §3.1, p. 31](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=31)  
   **Also** — [OSTEP · paging](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-paging.pdf)

2. **Virtual address translation and page offsets**

   The offset selects a byte within a page and remains unchanged when the virtual page becomes a physical frame.  
   **Book** — *CS:APP* · §9.6.4, p. 821  
   **Also** — [OSTEP — Address translation](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-mechanism.pdf)

3. **Two-level page table indexing**

   A 4 KiB page contains 4,096 bytes, so its offset needs 12 bits. In this model the top 10 bits choose a table and the next 10 choose a row within that table. That final row is the leaf entry.  
   **Book** — *CS:APP* · §9.6.3, p. 819  
   **Also** — [OSTEP — Smaller page tables](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-smalltables.pdf), [Linux — Page tables](https://docs.kernel.org/mm/page_tables.html)

4. **Page permissions and access checks**

   A present entry can still forbid a write. Track protection failures separately from missing translations.  
   **Books** — *CS:APP* · §9.5, p. 812 · *The Linux Programming Interface* · §50.1, p. 1045  
   **Also** — [Linux — Page tables](https://docs.kernel.org/mm/page_tables.html)

5. **Bit masks, shifts and compile-time layout checks**

   A flag is one bit recording a yes or no property. Use masks to isolate the flags and shifts to recover the frame. Reject a frame number that cannot fit before shifting it. Use C11’s `_Static_assert` to make the build fail if the field masks overlap or the index and offset widths do not add up to 32.  
   **Books** — [*Beej’s Guide to C* · §§24.1–24.2](https://beej.us/guide/bgc/html/split/bitwise-operations.html#bitwise-and-or-xor-and-not) · [*Beej’s Guide to C* · §§37.3–37.4](https://beej.us/guide/bgc/html/split/fixed-width-integer-types.html#using-fixed-size-constants)  
   **Also** — [Static assertions](https://en.cppreference.com/w/c/language/static_assert.html), [Linux · include/linux/bitfield.h](https://raw.githubusercontent.com/torvalds/linux/master/include/linux/bitfield.h)

6. **Optional · C bit fields and layout portability**

   C bit fields let a struct member occupy a chosen number of bits. Allocation order within a storage unit is implementation-defined. Compare the local layout with the explicit masks. Keep the simulator’s format independent of compiler layout and host byte order.  
   **Book** — [*Beej’s Guide to C* · §20.8](https://beej.us/guide/bgc/html/split/structs-ii-more-fun-with-structs.html#bit-fields)  
   **Also** — [Bit fields](https://en.cppreference.com/w/c/language/bit_field.html), [C11 draft · §6.7.2.1 ¶¶10–12](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf)

7. **Optional · radix trees for sparse address spaces**

   A radix tree selects a child from a group of key bits at each level. Count the second-level tables needed by a dense trace and a sparse one. Look at how Linux’s XArray indexes objects by integer keys.  
   **Book background** — [*Open Data Structures* · §13.1](https://opendatastructures.org/newhtml/ods/latex/integers.html)  
   **Also** — [Linux · XArray](https://docs.kernel.org/core-api/xarray.html)

**Scope** — Use simulated 32-bit addresses. Give the two indexes 10 bits each and the offset 12 bits. Include read-only pages.

[Project 06](#06%20%C2%B7%20Virtual%20memory%20and%20page%20replacement%20simulator) · [All projects](#Projects)

---

<a id="build-memory-cache-recent-address-translations" data-legacy="5b"></a>

### 06c · Cache address translations in a simulated TLB

**Platform** — macOS or Linux · C17

#### Description

Build a four-entry translation lookaside buffer (TLB), a cache that remembers recent page-to-frame mappings. Print whether a lookup used the cache, needed the page tables or found no mapping.

#### Expected behavior

Read two bytes on page 1. The first lookup misses and the second hits. Remap page 1 and check that the old frame is never used afterward.

#### Concepts to learn

1. **Locality of address translations**

   Multiple byte addresses in the same virtual page can reuse a cached translation.  
   **Book** — [*OSTEP* · §§19.1–19.2](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-tlbs.pdf#page=2)  
   **Also** — [Linux · page tables](https://docs.kernel.org/mm/page_tables.html)

2. **TLB reach and replacement**

   Reach is the amount of memory covered by cached page translations. Four entries for 4 KiB pages cover 16 KiB. Looking up a fifth distinct page may force one entry out.  
   **Books** — [*OSTEP* · §19.6](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-tlbs.pdf#page=11) · *CS:APP* · §9.6.2, p. 817  
   **Also** — [perf-stat(1)](https://man7.org/linux/man-pages/man1/perf-stat.1.html)

3. **TLB invalidation after mapping changes**

   When a mapping changes, a stale cached frame or permission can be wrong even if the page table is correct.  
   **Books** — [*OSTEP* · §19.5](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-tlbs.pdf#page=9) · [*xv6* · §3.2, p. 34](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=34)  
   **Also** — [Linux — Page tables](https://docs.kernel.org/mm/page_tables.html), [Linux · TLB invalidation](https://docs.kernel.org/core-api/cachetlb.html)

**Scope** — One address space and a fixed table. Compare looking up neighboring bytes with moving a page at a time.

[Project 06](#06%20%C2%B7%20Virtual%20memory%20and%20page%20replacement%20simulator) · [All projects](#Projects)

---

<a id="build-memory-measure-what-happens-when-a-process-writes-to-memory" data-legacy="5c"></a>

### 06d · Measure page faults and copy-on-write after `fork`

**Platform** — Linux · C17

#### Description

Reserve memory on Linux and compare what the system reports before and after writing to each page. Create a child process, let it change alternate pages and inspect what the parent sees. Repeat with shared memory.

Reuse the child process from [04a](#04a%20%C2%B7%20Launch%20and%20wait%20for%20a%20child%20process%20with%20fork%20and%20exec) and the pipe setup from [04c](#04c%20%C2%B7%20Connect%20two%20child%20processes%20with%20a%20Unix%20pipe). This time the child keeps running the same program. Create both pipes before the fork and close the unused ends in each process.

Initialize one byte on each of four pages before `fork`. Use two pipes for a request and reply handshake before and after the child writes pages 0 and 2. While both processes are alive, compare byte values at the same virtual addresses and inspect the matching ranges in `maps` and `smaps`. Let the child exit and collect its status. Run again with a shared anonymous mapping.

#### Expected behavior

With a private mapping, a child’s change leaves the parent’s byte alone. With a shared mapping, the parent can see it after the child exits.

Starting with `abcd` across the four pages, the child sees `AbCd`. After synchronization the parent sees `abcd` in the private run and `AbCd` in the shared run. The printed addresses can agree in both runs. Fault counts can include unrelated activity.

#### Concepts to learn

1. **Anonymous mappings and first-touch allocation**

   `mmap` asks the kernel for an address range. A private mapping keeps your writes private. An anonymous mapping starts without a file supplying its contents. Linux may wait until the first access to supply a physical page.  
   **Books** — *The Linux Programming Interface* · §49.4.1, p. 1024 · [*xv6* · §5.1, p. 51](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=51)  
   **Also** — [mmap(2)](https://man7.org/linux/man-pages/man2/mmap.2.html)

2. **Copy-on-write after `fork`**

   Parent and child can initially share physical pages after `fork`. For a writable private mapping, Linux can initially write-protect the translations. A write fault lets the kernel copy a still-shared page or reuse an exclusive one. The other process retains the original contents.  
   **Books** — *The Linux Programming Interface* · §24.2.2, p. 520 · [*xv6* · §5.3, p. 53](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=53)  
   **Also** — [fork(2)](https://man7.org/linux/man-pages/man2/fork.2.html)

3. **Heap growth, allocation reuse and `mmap`**

   Existing heap space may satisfy a request with no syscall. Returning a block to the allocator may leave its mapping intact.  
   **Book** — *The Linux Programming Interface* · §§7.1.1–7.1.3, p. 139 · §49.7, p. 1034  
   **Also** — [malloc(3)](https://man7.org/linux/man-pages/man3/malloc.3.html), [Kerrisk · free_and_sbrk.c](https://man7.org/tlpi/code/online/dist/memalloc/free_and_sbrk.c.html)

4. **Process memory map changes**

   Capture the address ranges at each stage to identify where an allocation resides.  
   **Book** — *The Linux Programming Interface* · §§49.2–49.3, p. 1020  
   **Also** — [proc_pid_maps(5)](https://man7.org/linux/man-pages/man5/proc_pid_maps.5.html), [Kerrisk · t_mmap.c](https://man7.org/tlpi/code/online/dist/mmap/t_mmap.c.html)

5. **Minor and major page faults**

   Separate faults resolved without storage I/O from those requiring it. Other activity in the process can affect both counts.  
   **Books** — *CS:APP* · §9.3.4, p. 808 · *The Linux Programming Interface* · §36.1, p. 753  
   **Also** — [getrusage(2)](https://man7.org/linux/man-pages/man2/getrusage.2.html)

6. **Page size and allocation granularity**

   Use the system page size for your stride instead of assuming the simulated page size applies.  
   **Book** — [*OSTEP* · §18.1](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-paging.pdf#page=1)  
   **Also** — [sysconf(3)](https://man7.org/linux/man-pages/man3/sysconf.3.html)

7. **Address space inheritance in Linux `fork`**

   Ordinary Linux `fork` creates a new memory-management context with its own mapping metadata. Inherited ranges normally have the same virtual addresses. Page tables can be copied or populated on demand. Private pages can share physical backing until a write. The parent can unmap a range without removing the child’s mapping. Trace `copy_mm`, `dup_mm` and `dup_mmap` in your kernel revision.  
   **Books** — *The Linux Programming Interface* · §24.2.2 · *Linux Kernel Development* · Ch. 3, pp. 31–34  
   **Also** — [fork(2)](https://man7.org/linux/man-pages/man2/fork.2.html), [Linux · kernel/fork.c](https://github.com/torvalds/linux/blob/master/kernel/fork.c), [Linux · memory faults](https://github.com/torvalds/linux/blob/master/mm/memory.c)

8. **Virtual memory isolation and sharing**

   Each process can protect and rearrange its own address space. The same mechanism supports sharing, demand allocation and file-backed pages. A valid virtual address need not have a resident physical page. Contrast this with a descriptor inherited across `fork`, where the two descriptor entries can refer to the same open file description and offset.  
   **Books** — *The Linux Programming Interface* · §§6.3–6.4 · *The Linux Programming Interface* · §24.2.1  
   **Also** — [mmap(2)](https://man7.org/linux/man-pages/man2/mmap.2.html), [open(2)](https://man7.org/linux/man-pages/man2/open.2.html)

**Scope** — Use the machine’s actual page size. Compare a small heap allocation with anonymous memory, which has no file supplying its initial contents.

[Project 06](#06%20%C2%B7%20Virtual%20memory%20and%20page%20replacement%20simulator) · [All projects](#Projects)

---

<a id="build-memory-choose-which-page-to-remove" data-legacy="5d"></a>

### 06e · Compare FIFO and Clock page replacement

**Platform** — macOS or Linux · C17

#### Description

Write a small simulator with three physical frames. Feed it page numbers. On a miss with all three frames occupied, choose a page to replace and print the decision. Try the same input with two policies. Give each policy a state object and operations to record an access and choose a victim. Replay the same trace through either table without testing the policy name inside the loop.

#### Expected behavior

For `1 2 3 4 2 5`, both policies remove 1 when 4 arrives. At 5, first-in, first-out removes 2. Clock gives page 2 a second chance because it was just read, so it removes 3.

#### Concepts to learn

1. **First-in, first-out (FIFO) page replacement**

   Remove the page that entered memory earliest. Reading a page already present does not move it to the back of the arrival queue.  
   **Book** — [*OSTEP* · §22.3](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys-policy.pdf#page=4)  
   **Also** — [OSTEP · vm-beyondphys-policy](https://github.com/remzi-arpacidusseau/ostep-homework)

2. **Clock replacement and page reference bits**

   Imagine inspecting the frames in a circle. Each frame has a bit that records a recent access. The next frame to inspect is the clock hand. Skip a marked frame and clear its mark. Replace the first unmarked frame. Mark each newly loaded or reread page.  
   **Book** — [*OSTEP* · §22.8](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys-policy.pdf#page=12)  
   **Also** — [OSTEP · vm-beyondphys-policy](https://github.com/remzi-arpacidusseau/ostep-homework)

3. **Page replacement policy interfaces**

   The simulator knows which page occupies each frame. The policy knows which frame to replace. Pass frame indexes to callbacks and give each run fresh policy state so that clock reference bits cannot leak across runs.  
   **Book** — [*Beej’s Guide to C* · §23.7](https://beej.us/guide/bgc/html/split/pointers-iii-pointers-to-pointers-and-more.html#pointers-to-functions)  
   **Also** — [OSTEP · replacement policies](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys-policy.pdf)

**Scope** — Use only page numbers and reads. Fill slots in order. For clock, start at slot zero, mark every accessed page and advance the hand after replacing a page.

[Project 06](#06%20%C2%B7%20Virtual%20memory%20and%20page%20replacement%20simulator) · [All projects](#Projects)

---

<a id="build-memory-manage-mapped-address-ranges" data-legacy="5e"></a>

### 06f · Implement virtual memory range lookup and updates

**Platform** — macOS or Linux · C17

#### Description

Build `regions` with map, unmap, lookup and dump operations. A mapping includes its starting address and excludes its end. Reject overlaps. Unmapping the middle can turn one mapping into two. Start with a sorted array and binary search.

Try recursive and iterative versions of the same binary search. Compare answers on an empty table, a single range, an address in a gap and the last byte of a range. Record the deepest nested call on a sorted table of 1,024 entries.

#### Expected behavior

Map `[0x1000,0x4000)` and remove `[0x2000,0x3000)`. Lookup of `0x2000` fails and `0x3000` succeeds. Dump the two surviving ranges in order.

#### Concepts to learn

1. **Predecessor search for address lookup**

   Find the last range whose start is at most the requested address. Check its end before accepting the hit. Binary search repeatedly halves the candidates. Array insertion may still move many entries.  
   **Book** — *Open Data Structures* · §§2.1, 6.2  
   **Also** — [C · binary search](https://en.cppreference.com/w/c/algorithm/bsearch.html)

2. **Balanced search trees and interval indexes**

   A binary search tree orders records by start address. Red-black rules limit its height under sorted inserts. Compare these indexes in [06g](#06g%20%C2%B7%20Index%20virtual%20memory%20regions%20with%20a%20red-black%20tree%20%C2%B7%20Optional) on the kernel path. Disjoint ranges need only predecessor lookup. An interval tree also tracks subtree ends to prune searches among overlapping intervals.\
   **Book** — [*Open Data Structures* · §§6.2, 9.1–9.2](https://opendatastructures.org/ods-cpp/6_Binary_Trees.html)  
   **Also** — [Linux · red-black and augmented trees](https://docs.kernel.org/core-api/rbtree.html), [Linux · Maple Tree](https://docs.kernel.org/core-api/maple_tree.html)

3. **Recursive search and stack usage**

   A recursive call solves a smaller instance. An empty search interval ends this search. Track how each call strictly shrinks the interval and how a candidate survives the return. Compare the logarithmic call depth with an iterative loop. Optimizations can remove stack frames, so measure logical depth separately. Prefer bounded stack use in kernel code.  
   **Book** — *CS:APP* · §3.7.6  
   **Also** — [LLDB · stack frames](https://lldb.llvm.org/use/map.html), [Linux · kernel stack constraints](https://docs.kernel.org/kernel-hacking/hacking.html)

**Scope** — Page-aligned simulated addresses. Use only the sorted array here. Keep the lookup trace for 06g. No physical memory allocation.

[Project 06](#06%20%C2%B7%20Virtual%20memory%20and%20page%20replacement%20simulator) · [All projects](#Projects)

---

<a id="build-memory-index-virtual-regions-with-a-red-black-tree" data-legacy="5f"></a>

### 06g · Index virtual memory regions with a red-black tree · Optional

**Platform** — macOS or Linux · C17

#### Description

Build `region-tree` for the kernel path. Load disjoint regions from 06f. First insert them into an ordinary binary search tree ordered by starting address. Then add red-black insertion. Replay sorted and shuffled input, report both heights and compare predecessor lookups against the sorted array.

#### Expected behavior

For page numbers 10, 20, 30 with length 4 pages each, an unbalanced tree built in that order has three levels. The balanced version has two. Page 23 belongs to the region starting at 20 and page 24 is a gap. Reject an overlapping insertion without changing the index.

#### Concepts to learn

1. **Binary search tree ordering**

   Smaller starts go left and larger starts go right. An inorder walk should agree with the sorted array. A lookup follows one path, so height determines the worst-case cost.  
   **Book** — [*Open Data Structures* · §6.2](https://opendatastructures.org/ods-cpp/6_Binary_Trees.html)  
   **Also** — [Linux · red-black trees](https://docs.kernel.org/core-api/rbtree.html)

2. **Red-black tree rotations and recoloring**

   A rotation changes local parent and child links while preserving sorted order. Check for a black root, no adjacent red nodes and equal black counts on paths to empty children. These constraints bound the height logarithmically.  
   **Book** — [*Open Data Structures* · §9.2](https://opendatastructures.org/ods-cpp/9_Red_Black_Trees.html)  
   **Also** — [Linux · inserting a node](https://docs.kernel.org/core-api/rbtree.html)

**Scope** — Insert and look up only. Use small integer page numbers. After each insertion, verify key ordering and color rules. Keep unmapping in 06f. Free the entire tree at shutdown.

[Project 06](#06%20%C2%B7%20Virtual%20memory%20and%20page%20replacement%20simulator) · [All projects](#Projects)

---

<a id="build-memory-final" data-legacy="5final"></a>

### 06 final · Simulate address translation, page faults and eviction

**Platform** — macOS or Linux · C17

#### Description

Build `vmsim`. Use the ranges from 06f to reject unmapped addresses before looking up pages. A mapped page without a resident frame can still be loaded. Replay reads and writes using the page tables and translation cache. Load missing valid pages into frames on demand. Use the two policies from 06e to choose a victim when memory fills. Print the cache misses, page faults and pages removed for each policy.

On the kernel path, load a fixed region set in 06g and compare every address decision with the array before replaying page faults.

Reuse the offset trace from the instruction exercise as virtual addresses. Compare the bytes seen by the loop before and after a page moves to a new physical frame.

#### Expected behavior

Map pages 1 through 3 and leave page 4 unmapped. Access to page 4 must fail without evicting a frame. With two frames, write 42 to page 1. Read pages 2 and 3, then return to page 1. Even if page 1 was evicted, the read must return 42.

#### Concepts to learn

1. **Page table lookup and access validation**

   The offset survives translation. A missing leaf and a write to a read-only page need different outcomes.  
   **Book** — *CS:APP* · §§9.6.2–9.6.4, p. 817  
   **Also** — [OSTEP — Address translation](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-mechanism.pdf), [OSTEP — Smaller page tables](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-smalltables.pdf)

2. **TLB consistency after eviction**

   Reusing a physical frame requires invalidating stale translations that could still reach its old contents.  
   **Books** — [*OSTEP* · §19.5](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-tlbs.pdf#page=9) · [*xv6* · §3.2, p. 34](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=34)  
   **Also** — [Linux · TLB invalidation](https://docs.kernel.org/core-api/cachetlb.html)

3. **Demand paging and page faults**

   A valid address can require a frame before it becomes accessible. Keep protection checks separate from residency.  
   **Books** — [*xv6* · §5.4, p. 53](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=53) · [*OSTEP* · §§21.2–21.5](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys.pdf#page=3)  
   **Also** — [getrusage(2)](https://man7.org/linux/man-pages/man2/getrusage.2.html)

4. **Dirty page writeback and recovery**

   A write marks a page dirty, meaning its contents differ from the saved copy. Save dirty data before reusing its frame. A clean page can be dropped and read again from its original source.  
   **Book** — [*OSTEP* · §22.3](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys-policy.pdf#page=4) · [§§22.8–22.9](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-beyondphys-policy.pdf#page=12)  
   **Also** — [OSTEP · vm-beyondphys-policy](https://github.com/remzi-arpacidusseau/ostep-homework)

**Scope** — One process, with an array acting as disk. Use the distinction between a first access and a forbidden access from 06d. The simulator need not create child processes.

[Project 06](#06%20%C2%B7%20Virtual%20memory%20and%20page%20replacement%20simulator) · [All projects](#Projects)

---

<a id="project-broker" data-legacy="7"></a>

## 07 · Local publish-subscribe message broker

**Path** — Foundation

**Environment** — Linux

**Builds on** — [02](#02%20%C2%B7%20C%20library%20for%20byte%20buffers%20and%20text%20parsing) · [04](#04%20%C2%B7%20Unix%20shell%20with%20pipelines%20and%20job%20control) · [06](#06%20%C2%B7%20Virtual%20memory%20and%20page%20replacement%20simulator)

Build a program that receives messages and forwards each one to people listening to a named topic. Use several processes on one machine to explore interprocess communication (IPC).

**First pass** — Start the programs in separate terminals. Use local sockets for messages and the shared mapping idea from 06d for traffic counters. Limit each subscriber’s queue.

- [07a · Control a worker process with POSIX signals](#07a%20%C2%B7%20Control%20a%20worker%20process%20with%20POSIX%20signals)
- [07b · Exchange a record through POSIX shared memory](#07b%20%C2%B7%20Exchange%20a%20record%20through%20POSIX%20shared%20memory)
- [07c · Exchange messages over Unix domain sockets](#07c%20%C2%B7%20Exchange%20messages%20over%20Unix%20domain%20sockets)
- [07d · Synchronize a shared ring buffer with semaphores](#07d%20%C2%B7%20Synchronize%20a%20shared%20ring%20buffer%20with%20semaphores)
- **[07 final · Route local messages by topic and handle slow subscribers](#07%20final%20%C2%B7%20Route%20local%20messages%20by%20topic%20and%20handle%20slow%20subscribers)**

**Read and investigate** — Find where [Redis · ae.c](https://github.com/redis/redis/blob/unstable/src/ae.c) invokes a file-event callback. Pause a subscriber, record queued bytes and explain which part of your broker owns those bytes at disconnect.

[Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions)

---

<a id="build-broker-control-a-running-program-with-signals" data-legacy="7a"></a>

### 07a · Control a worker process with POSIX signals

**Platform** — Linux · C17

#### Description

Build a worker that prints periodic status. A signal is a notification sent to a process. Make `SIGHUP` request a configuration reload and `SIGTERM` request a clean exit.

#### Expected behavior

Change the interval in a file. Sending `SIGHUP` to the worker changes how often it prints without restarting it.

#### Concepts to learn

1. **Signal delivery and pending signals**

   Disposition and signal masks determine what happens when a signal arrives. Ordinary signals can coalesce.  
   **Book** — *The Linux Programming Interface* · §20.1, p. 388 · §§20.10–20.12, p. 410  
   **Also** — [signal(7)](https://man7.org/linux/man-pages/man7/signal.7.html)

2. **Signal handler registration**

   Choose explicit behavior for interrupted calls and separate a notification from the work it triggers.  
   **Book** — *The Linux Programming Interface* · §20.13, p. 416  
   **Also** — [sigaction(2)](https://man7.org/linux/man-pages/man2/sigaction.2.html)

3. **Async-signal safety and `volatile sig_atomic_t`**

   A handler can interrupt library code while its internal state is half changed. Use only operations safe in that context. Have the handler assign a `volatile sig_atomic_t` flag. That type permits a simple uninterrupted access, and `volatile` tells the compiler the value can change unexpectedly. Block the signal while consuming and clearing the request. This pattern does not synchronize threads.  
   **Books** — [*Beej’s Guide to C* · §16.1.3](https://beej.us/guide/bgc/html/split/types-iv-qualifiers-and-specifiers.html#volatile) · *The Linux Programming Interface* · §§21.1.2–21.1.3, p. 422  
   **Also** — [signal-safety(7)](https://man7.org/linux/man-pages/man7/signal-safety.7.html), [sigprocmask(2)](https://man7.org/linux/man-pages/man2/sigprocmask.2.html)

**Scope** — One process. Keep the signal handler small and do the file work in the main loop.

[Project 07](#07%20%C2%B7%20Local%20publish-subscribe%20message%20broker) · [All projects](#Projects)

---

<a id="build-broker-share-a-notice-between-two-programs" data-legacy="7b"></a>

### 07b · Exchange a record through POSIX shared memory

**Platform** — Linux · C17

#### Description

Give two programs access to the same region of memory by name. Have the writer store one record and exit. Have the reader open the region and print the record. Compare the address each process used.

#### Expected behavior

The writer stores `revision 3, status ready`. The reader finds that record even if the region appears at another address.

#### Concepts to learn

1. **Named shared memory objects**

   Opening, sizing and mapping are distinct operations. Unlinking a name does not instantly invalidate existing mappings.  
   **Book** — *The Linux Programming Interface* · §§54.2–54.4, p. 1109  
   **Also** — [shm_open(3)](https://man7.org/linux/man-pages/man3/shm_open.3.html), [Kerrisk · pshm_write.c](https://man7.org/tlpi/code/online/dist/pshm/pshm_write.c.html)

2. **Shared mappings and visibility**

   A shared mapping allows processes to observe the same backing storage. The virtual addresses they see may differ.  
   **Book** — *The Linux Programming Interface* · §49.4.2, p. 1025  
   **Also** — [mmap(2)](https://man7.org/linux/man-pages/man2/mmap.2.html), [Kerrisk · pshm_read.c](https://man7.org/tlpi/code/online/dist/pshm/pshm_read.c.html)

3. **Portable binary record layout**

   Use byte offsets or fixed fields across the process boundary. An ordinary pointer describes one process’s address space.  
   **Books** — *The Linux Programming Interface* · §59.3, p. 1199 · *CS:APP* · §3.9.1, p. 265  
   **Also** — [shm_overview(7)](https://man7.org/linux/man-pages/man7/shm_overview.7.html)

**Scope** — Use a named POSIX shared memory object, a fixed-size record and sequential runs. One process removes the name after use.

[Project 07](#07%20%C2%B7%20Local%20publish-subscribe%20message%20broker) · [All projects](#Projects)

---

<a id="build-broker-exchange-messages-over-a-local-socket" data-legacy="7c"></a>

### 07c · Exchange messages over Unix domain sockets

**Platform** — Linux · C17

#### Description

A socket is an endpoint a program can send or receive data through. Build a listener and a sender that find each other through a local filesystem path. Exchange messages and report disconnection.

#### Expected behavior

Send `red` and `blue` separately. The listener receives two distinct messages and then sees the sender close.

#### Concepts to learn

1. **Listening and connected sockets**

   A listener waits at a known address. Accepting a connection gives it a separate socket for speaking to the other endpoint, called the peer. The listener can remain open for new connections.  
   **Book** — *The Linux Programming Interface* · §§56.2–56.5.2, p. 1153  
   **Also** — [unix(7)](https://man7.org/linux/man-pages/man7/unix.7.html)

2. **Unix socket addresses**

   A pathname identifies the listening endpoint. Its lifetime differs from the lifetime of accepted descriptors.  
   **Book** — *The Linux Programming Interface* · §57.1, p. 1165  
   **Also** — [unix(7)](https://man7.org/linux/man-pages/man7/unix.7.html), [Kerrisk · us_xfr_sv.c](https://man7.org/tlpi/code/online/dist/sockets/us_xfr_sv.c.html)

3. **Message boundaries with `SOCK_SEQPACKET`**

   Sequenced packets preserve records. Define a maximum message size and how the receiver handles an oversized packet.  
   **Book** — *The Linux Programming Interface* · §§57.2–57.3, p. 1167  
   **Also** — [socket(2)](https://man7.org/linux/man-pages/man2/socket.2.html)

4. **Socket multiplexing with `poll`**

   The `poll` system call waits for an event on any of several descriptors. A readable socket can contain data or indicate the end of a connection. Try two senders after the single-sender version works.  
   **Book** — *The Linux Programming Interface* · §§63.2.2–63.2.3, p. 1337  
   **Also** — [poll(2)](https://man7.org/linux/man-pages/man2/poll.2.html), [Kerrisk · poll_pipes.c](https://man7.org/tlpi/code/online/dist/altio/poll_pipes.c.html)

**Scope** — Use Linux Unix-domain sockets with `SOCK_SEQPACKET`, which preserves message boundaries. Use a private directory and a size limit.

[Project 07](#07%20%C2%B7%20Local%20publish-subscribe%20message%20broker) · [All projects](#Projects)

---

<a id="build-broker-pass-messages-through-a-shared-queue" data-legacy="7d"></a>

### 07d · Synchronize a shared ring buffer with semaphores

**Platform** — Linux · C17

#### Description

Have one process write numbered events into a shared array while a second process reads them in order. Start them separately using the shared memory object from 07b, or create a child process as in 04a. Reuse the beginning when an index reaches the end. Make the writer wait for room and the reader wait for data.

#### Expected behavior

With two slots, a third event must wait until the reader takes one. The reader sees `1 2 3` in order.

#### Concepts to learn

1. **Blocking waits for shared resources**

   A semaphore holds a count of available units. Waiting takes a unit or sleeps when none is available. Posting adds a unit and can wake a waiter. Free slots and ready items are different resources.  
   **Book** — *The Linux Programming Interface* · §§53.3.1–53.3.2, p. 1094  
   **Also** — [sem_overview(7)](https://man7.org/linux/man-pages/man7/sem_overview.7.html)

2. **Circular buffer indices and wraparound**

   The write and read positions wrap independently. Distinguish a free slot from a published message.  
   **Book** — [*Open Data Structures* · §2.3](https://opendatastructures.org/ods-cpp/2_Array_Based_Lists.html)  
   **Also** — [Linux — Circular buffers](https://docs.kernel.org/core-api/circular-buffers.html)

3. **Counting semaphores for free and occupied slots**

   One count can represent available slots and another ready messages. Process-shared synchronization must reside in shared memory.  
   **Books** — [*OSTEP* · §31.4](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-sema.pdf#page=6) · *The Linux Programming Interface* · §53.4, p. 1099  
   **Also** — [sem_init(3)](https://man7.org/linux/man-pages/man3/sem_init.3.html)

4. **Signal interruption of blocking waits**

   An interrupt can end a wait before ownership transfers. Preserve the counts when retrying or shutting down.  
   **Book** — *The Linux Programming Interface* · §53.3.1, p. 1094 · §21.5, p. 442  
   **Also** — [sem_wait(3)](https://man7.org/linux/man-pages/man3/sem_wait.3.html)

**Scope** — One writer and one reader. Put the two counting semaphores, counters that support waiting, in shared memory.

[Project 07](#07%20%C2%B7%20Local%20publish-subscribe%20message%20broker) · [All projects](#Projects)

---

<a id="build-broker-final" data-legacy="7final"></a>

### 07 final · Route local messages by topic and handle slow subscribers

**Platform** — Linux · C17

#### Description

Build `broker`. A subscriber asks for messages by topic. A publisher sends a topic and text. Route matching messages over local sockets, limit each waiting queue and let another program read traffic totals from shared memory. Stop cleanly on a signal.

#### Expected behavior

Two listeners follow `build` and one follows `music`. Publishing `build done` creates two deliveries. The status program reports one publication and two deliveries.

#### Concepts to learn

1. **Subscription lifetime and disconnect cleanup**

   Tie subscriptions to the current connection and remove them when it closes, including after an unexpected exit.  
   **Book** — *The Linux Programming Interface* · §56.5.5, p. 1159 · §63.2.3, p. 1341  
   **Also** — [unix(7)](https://man7.org/linux/man-pages/man7/unix.7.html), [poll(2)](https://man7.org/linux/man-pages/man2/poll.2.html)

2. **Topic indexing and subscriber iteration**

   An index maps topic names to subscribers. Updating membership while delivering a message needs an explicit iteration policy.  
   **Book** — *C Interfaces and Implementations* · §8.3, p. 125  
   **Also** — [Open Data Structures — Hash tables](https://opendatastructures.org/ods-cpp/5_Hash_Tables.html)

3. **Synchronized snapshots of shared counters**

   Protect a snapshot spanning several counters so another process cannot combine two different updates.  
   **Book** — *The Linux Programming Interface* · §53.3, p. 1094 · §54.3, p. 1112  
   **Also** — [OSTEP — Semaphores](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-sema.pdf), [shm_overview(7)](https://man7.org/linux/man-pages/man7/shm_overview.7.html)

4. **Broker shutdown and resource cleanup**

   Stop accepting new work, handle pending deliveries under a stated policy and unlink resources from ordinary control flow.  
   **Book** — *The Linux Programming Interface* · §21.1.3, p. 428 · §54.4, p. 1114  
   **Also** — [signal(7)](https://man7.org/linux/man-pages/man7/signal.7.html), [signal-safety(7)](https://man7.org/linux/man-pages/man7/signal-safety.7.html)

5. **Slow subscribers and nonblocking backpressure**

   A blocking write can make every other subscriber wait. On a nonblocking socket, a send that would have to wait returns control to the broker. Keep that message queued and try again when the socket is writable.  
   **Book** — *The Linux Programming Interface* · §5.9, p. 103 · *The Linux Programming Interface* · §63.2.2, p. 1337  
   **Also** — [poll(2)](https://man7.org/linux/man-pages/man2/poll.2.html), [send(2)](https://man7.org/linux/man-pages/man2/send.2.html)

**Scope** — Use a single broker with a fixed queue per subscriber. When a queue fills, reject further messages for that subscriber and count the drops. Store only the shared counters in shared memory.

[Project 07](#07%20%C2%B7%20Local%20publish-subscribe%20message%20broker) · [All projects](#Projects)

---

<a id="project-records" data-legacy="7.5"></a>

## 08 · C++ resource management and binary record library

**Path** — Foundation
**Environment** — First C++20 project  
**Builds on** — [01](#01%20%C2%B7%20Unix%20command-line%20utilities%20in%20C) · [02](#02%20%C2%B7%20C%20library%20for%20byte%20buffers%20and%20text%20parsing) · [05](#05%20%C2%B7%20Memory%20allocator%20library%20in%20C)

Build a small library for inspecting binary records from files and memory. First wrap an operating system resource in an object. Then let the object manage cleanup so the parser can focus on data. Use a C++20 compiler and the standard library. This is the first C++ project. Start with the C resource contract you already know. Read about classes and destructors before writing the first owner. References, moves, views and templates follow in separate mini-projects.

**First pass** — Keep the library small enough to reuse in the search engine. Allocation tuning is optional.

- [08a · Manage a file descriptor with a C++ RAII wrapper](#08a%20%C2%B7%20Manage%20a%20file%20descriptor%20with%20a%20C%2B%2B%20RAII%20wrapper)
- [08b · Transfer byte buffer ownership with C++ move semantics](#08b%20%C2%B7%20Transfer%20byte%20buffer%20ownership%20with%20C%2B%2B%20move%20semantics)
- [08c · Read a memory-mapped file through a bounded view](#08c%20%C2%B7%20Read%20a%20memory-mapped%20file%20through%20a%20bounded%20view)
- [08d · Parse length-prefixed binary records with C++ templates](#08d%20%C2%B7%20Parse%20length-prefixed%20binary%20records%20with%20C%2B%2B%20templates)
- [08e · Switch between file and memory sources with virtual dispatch](#08e%20%C2%B7%20Switch%20between%20file%20and%20memory%20sources%20with%20virtual%20dispatch)
- [08f · Replace a record source with strong exception safety](#08f%20%C2%B7%20Replace%20a%20record%20source%20with%20strong%20exception%20safety)
- [08g · Compare C++ templates and `std::function` for record visitors · Optional](#08g%20%C2%B7%20Compare%20C%2B%2B%20templates%20and%20std%3A%3Afunction%20for%20record%20visitors%20%C2%B7%20Optional)
- **[08 final · Package `librecords` and call C code from C++](#08%20final%20%C2%B7%20Package%20librecords%20and%20call%20C%20code%20from%20C%2B%2B)**

**Read and investigate** — Compare who owns backing bytes in [LLVM · MemoryBuffer](https://github.com/llvm/llvm-project/blob/main/llvm/include/llvm/Support/MemoryBuffer.h) and your mapping class. Run the malformed input through both of your clients. Trace the destructor sequence for the error path.

[Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions)

---

<a id="build-records-own-a-file-descriptor" data-legacy="7.5a"></a>

### 08a · Manage a file descriptor with a C++ RAII wrapper

**Platform** — macOS or Linux · C++20 and POSIX

#### Description

Build `fdinfo`. Open a path, print the file size and release its descriptor when the owning object leaves scope. Reject a missing file. Repeat both cases inside one process.

#### Expected behavior

Opening a three-byte file prints 3. After 100 successful opens interleaved with 100 missing paths, the open descriptor count returns to its starting value.

#### Concepts to learn

1. **Class scope and object lifetime**

   A class groups state with the functions allowed to change it. A constructor establishes the initial state. A destructor runs when a fully constructed object leaves scope. In C++, compile with the C++ driver and include the headers for the facilities you use.  
   **Book** — *A Tour of C++* · §§1.2, 2.3, 5.2  
   **Also** — [Classes](https://en.cppreference.com/w/cpp/language/classes.html)

2. **Resource acquisition is initialization (RAII)**

   RAII ties a resource to the lifetime of an owner. One successful open creates one obligation to close. If construction throws an exception, the enclosing object’s destructor will never run. Acquire the resource in an owner before doing later work that can fail.  
   **Book** — *A Tour of C++* · §§4.2–4.3, 6.3  
   **Also** — [open(2)](https://man7.org/linux/man-pages/man2/open.2.html), [close(2)](https://man7.org/linux/man-pages/man2/close.2.html), [RAII](https://en.cppreference.com/w/cpp/language/raii.html)

**Scope** — One class and a read-only regular file. Build with `c++ -std=c++20 fdinfo.cpp -o fdinfo`. Disable copying and moving for now. Check the count with a debugger or the system’s open-file tools.

[Project 08](#08%20%C2%B7%20C%2B%2B%20resource%20management%20and%20binary%20record%20library) · [All projects](#Projects)

---

<a id="build-records-transfer-a-byte-buffer" data-legacy="7.5b"></a>

### 08b · Transfer byte buffer ownership with C++ move semantics

**Platform** — macOS or Linux · C++20

#### Description

Read a short file into a buffer that owns a byte array. Pass the filled buffer to a second object without copying its contents. Use a known size for this exercise and handle a short read. Show the byte count and whether the original allocation reached the recipient.

Check that passing a named, move-only buffer by value fails to compile. Pass it again with `std::move` and count the moves. Test self-assignment, replacement of an existing buffer and destruction of both objects. Prefer a standard container once the ownership experiment is complete.

#### Expected behavior

Moving a buffer containing `abc` gives the recipient three bytes at the original address. Both objects can be destroyed safely. Replacing a second filled buffer releases its old allocation.

#### Concepts to learn

1. **Rvalue references and `std::move`**

   An expression such as the name of a buffer is an lvalue, which identifies an object. An rvalue reference can bind to an object offered for transfer. `std::move` permits selection of a move operation. The operation itself transfers ownership.  
   **Books** — *A Tour of C++* · §§1.7, 6.2, 16.6 · *Effective Modern C++* · Item 23  
   **Also** — [Value categories](https://en.cppreference.com/w/cpp/language/value_category.html)

2. **Rule of Zero and Rule of Five**

   Prefer members that already manage their resources so the compiler can generate safe operations. A `std::unique_ptr<T[]>` owns a dynamically allocated array and releases it on destruction. Moving transfers that responsibility. Copying is disabled. With a raw descriptor, account for destruction, copy construction, copy assignment, move construction and move assignment. Disable both copies. A moved-from buffer must keep its length consistent with its empty storage.  
   **Books** — *A Tour of C++* · §§6.2–6.3, 15.2 · *Effective Modern C++* · Items 17–18  
   **Also** — [Special member functions](https://en.cppreference.com/w/cpp/language/rule_of_three.html), [Unique ownership](https://en.cppreference.com/w/cpp/memory/unique_ptr.html)

3. **Value categories, move construction and move assignment**

   A named object expression is an lvalue, even when its declared type is an rvalue reference. A cast with `std::move` lets overload resolution choose a move operation. Distinguish construction from assignment and document which operations the source supports afterward.  
   **Book** — *A Tour of C++* · §§6.2, 16.6  
   **Also** — [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines)

**Scope** — Use `std::unique_ptr` for array ownership. Also make the descriptor wrapper movable. Leave a moved-from descriptor empty.

[Project 08](#08%20%C2%B7%20C%2B%2B%20resource%20management%20and%20binary%20record%20library) · [All projects](#Projects)

---

<a id="build-records-read-a-file-through-a-mapping" data-legacy="7.5c"></a>

### 08c · Read a memory-mapped file through a bounded view

**Platform** — macOS or Linux · C++20 and POSIX

#### Description

Implement a read-only file mapping with a bounded view of its bytes. Print the first line without copying it. Compare the result with ordinary input on the same file.

#### Expected behavior

For `red` followed by a newline and `blue`, print `red`. An empty file reports zero bytes without making a zero-length mapping. A final line can end at the mapping boundary.

#### Concepts to learn

1. **Mapping ownership, `std::span` and `std::string_view`**

   A mapping makes file bytes addressable. A `std::span` borrows a range of elements and remembers its length. A `std::string_view` borrows characters and may end without a terminating zero. Neither keeps the mapping alive.  
   **Book** — *A Tour of C++* · §§10.3, 15.3  
   **Also** — [mmap(2)](https://man7.org/linux/man-pages/man2/mmap.2.html), [span](https://en.cppreference.com/w/cpp/container/span.html)

2. **Descriptor and mapping lifetimes on failure**

   Build the mapping from separately owned resources. If obtaining the size or mapping the file fails, the descriptor must still close. Successfully mapped bytes remain valid after closing the descriptor until you unmap them.  
   **Book** — *A Tour of C++* · §§4.2–4.4, 6.3  
   **Also** — [mmap(2)](https://man7.org/linux/man-pages/man2/mmap.2.html), [fstat(2)](https://man7.org/linux/man-pages/man2/fstat.2.html)

**Scope** — Use a stable regular file. Keep ownership local and consume all views before unmapping.

[Project 08](#08%20%C2%B7%20C%2B%2B%20resource%20management%20and%20binary%20record%20library) · [All projects](#Projects)

---

<a id="build-records-decode-bounded-binary-records" data-legacy="7.5d"></a>

### 08d · Parse length-prefixed binary records with C++ templates

**Platform** — macOS or Linux · C++20

#### Description

Write a reader for a sequence of two-byte unsigned lengths followed by that many bytes. Put the high byte first. Treat all input as bytes. Use one generic integer reader for 16-bit lengths and a separate test of a 32-bit field. Return a payload view, clean end or a decoding error.

Expose a borrowed payload as `std::span<const std::byte>`. For a field known to contain text, offer a `std::string_view` with its explicit length. Copy a selected name before reusing the input storage. Test a name containing a zero byte.

#### Expected behavior

`00 02 48 69 00 00` produces `Hi` and an empty record. A single trailing `00` produces a short-header error at offset 6. The reader never advances past the end.

#### Concepts to learn

1. **Templates, concepts and `constexpr`**

   A template describes an operation for several types. Constrain the integer reader to the unsigned widths it supports. A C++20 concept expresses a compile-time requirement. Use `constexpr` to make the header width available during compilation.  
   **Book** — *A Tour of C++* · §§1.6, 7.3, 8.2  
   **Also** — [Constraints](https://en.cppreference.com/w/cpp/language/constraints.html), [Unsigned integral types](https://en.cppreference.com/w/cpp/concepts/unsigned_integral.html)

2. **Parse results with `std::optional` and `std::variant`**

   Use `std::optional` when absence alone is meaningful. Use `std::variant` for outcomes with different meanings or data. Reserve clean end for an empty input between records. A present zero-length payload is a valid record.  
   **Book** — *A Tour of C++* · §15.4  
   **Also** — [variant](https://en.cppreference.com/w/cpp/utility/variant.html), [optional](https://en.cppreference.com/w/cpp/utility/optional.html)

3. **Borrowed view invalidation**

   A view carries a range without owning the storage. Destruction, reallocation or buffer reuse can invalidate the range or change its meaning. A text view need not end in a zero byte.  
   **Book** — *A Tour of C++* · §§10.3, 14.2  
   **Also** — [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines)

**Scope** — Memory input only. Use a fixed maximum length of 4096 bytes. Preserve embedded zero bytes. Test an oversized length and a short body separately.

[Project 08](#08%20%C2%B7%20C%2B%2B%20resource%20management%20and%20binary%20record%20library) · [All projects](#Projects)

---

<a id="build-records-swap-file-and-memory-sources" data-legacy="7.5e"></a>

### 08e · Switch between file and memory sources with virtual dispatch

**Platform** — macOS or Linux · C++20

#### Description

Give the record reader two input sources. One borrows a memory range and the other owns a file mapping. Select a source at run time and pass each completed payload to a caller-supplied counting function.

#### Expected behavior

The same six bytes from 08d give two records and two payload bytes in both modes. Destroying a source releases its resources once.

#### Concepts to learn

1. **Virtual functions and runtime dispatch**

   An abstract base class declares an operation that each derived source implements. Calling through a base reference selects the override at run time. A virtual destructor permits destruction through the base. A hidden table pointer is a common implementation detail. C++ leaves its layout to the implementation.  
   **Books** — *A Tour of C++* · §§5.3–5.5 · *C++ Software Design* · Ch. 5 · Strategy  
   **Also** — [Virtual functions](https://en.cppreference.com/w/cpp/language/virtual.html), [Destructors](https://en.cppreference.com/w/cpp/language/destructor.html)

2. **Lambda callbacks and capture lifetimes**

   A lambda is a function object written at the point of use. Capture a running count by reference only while that count remains alive. A saved callback can outlast its creator, so document whether the reader stores it.  
   **Books** — *A Tour of C++* · §13.4 · *Effective Modern C++* · Items 31–32  
   **Also** — [Lambda expressions](https://en.cppreference.com/w/cpp/language/lambda.html)

**Scope** — One abstract byte source with a read-only view and a virtual destructor. Use one exclusive owner. Compare virtual calls with the command table in 01 final and the allocator interface in 05e. Identify where each implementation stores its state.

[Project 08](#08%20%C2%B7%20C%2B%2B%20resource%20management%20and%20binary%20record%20library) · [All projects](#Projects)

---

<a id="build-records-replace-a-record-source-safely"></a>

### 08f · Replace a record source with strong exception safety

**Platform** — Linux or macOS · C++20

#### Description

Build a reader that can replace its current input source with a newly opened one. Give it exclusive ownership through `std::unique_ptr`. Validate the new header before accepting the change. Test an open failure and a validation failure after opening.

#### Expected behavior

After reading one record from A, switching to a truncated B fails. The next read still produces the second record from A. Switching to a valid C releases A once. Count live sources after each operation.

#### Concepts to learn

1. **Smart pointer ownership and destruction**

   A unique pointer owns one object and can transfer ownership. A shared pointer extends lifetime across several owners. Choose shared ownership only when the last user genuinely determines cleanup. Deletion through a base interface requires an appropriate destruction contract.  
   **Book** — *A Tour of C++* · §§5.4, 15.2  
   **Also** — [C++ · unique_ptr](https://en.cppreference.com/w/cpp/memory/unique_ptr.html)

2. **Exception safety and rollback guarantees**

   The basic guarantee preserves invariants and prevents leaks. The strong guarantee also preserves observable state on failure. Identify which operations may throw and what remains unchanged if validation fails.  
   **Book** — *A Tour of C++* · §§4.2, 6.2  
   **Also** — [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines)

**Scope** — Two tiny files and one malformed fixture. Simulate a failure at a chosen read so the same test fails predictably. Destructors release resources without throwing. Keep one clear error boundary before any C caller.

[Project 08](#08%20%C2%B7%20C%2B%2B%20resource%20management%20and%20binary%20record%20library) · [All projects](#Projects)

---

<a id="build-records-compare-typed-and-erased-record-visitors"></a>

### 08g · Compare C++ templates and `std::function` for record visitors · Optional

**Platform** — Linux or macOS · C++20

#### Description

Run the same parser twice. One version accepts a callable as a template parameter with a C++20 constraint. The other accepts a copyable callback through `std::function`. Count records and accumulate payload sizes using both visitors. Compare with the virtual source interface and the C callback you built earlier.

#### Expected behavior

For payload lengths 2, 0 and 5, both visitors report three records and seven bytes. A callable with the wrong parameter type fails the constraint. Replacing the erased visitor at runtime changes the report without rebuilding the parser.

#### Concepts to learn

1. **Template parameters and concept constraints**

   A template can specialize code for the callable type. A concept states the operations the type must support. Check the contract at the call site using an invocability constraint.  
   **Book** — *A Tour of C++* · §§7.2, 8.2  
   **Also** — [C++ · constraints](https://en.cppreference.com/w/cpp/language/constraints.html)

2. **Type erasure and runtime dispatch**

   Type erasure hides multiple concrete types behind a common interface. Compare the C function and context pair, a virtual method and an owning callable wrapper. Inspect object sizes and separate language guarantees from the compiler’s choice of layout.  
   **Book background** — *A Tour of C++* · §§5.4, 13.4  
   **Also** — [C++ · function wrappers](https://en.cppreference.com/w/cpp/utility/functional/function.html)

**Scope** — Keep the parser shared. Use synchronous callbacks and document captured lifetimes. Compare the generated calls in one optimized build. Do not assume a virtual call always survives optimization.

[Project 08](#08%20%C2%B7%20C%2B%2B%20resource%20management%20and%20binary%20record%20library) · [All projects](#Projects)

---

<a id="build-records-final" data-legacy="7.5final"></a>

### 08 final · Package `librecords` and call C code from C++

**Platform** — macOS or Linux · C++20 and one C17 object file

#### Description

Package the source, owners and reader as `librecords`. Build `records` to count records and print their lengths. Add a second client that prints the first payload in hex using the byte formatter extracted from 01e. Compile that formatter as C.

Test the source replacement contract against each backend. If you compared visitor implementations, run the same fixture through both. Record which objects must outlive every borrowed range.

#### Expected behavior

Both clients accept the same file and memory fixtures. A truncated final record reports its offset. Running the failing case repeatedly leaves no descriptors or mappings behind.

#### Concepts to learn

1. **C language linkage and ownership across APIs**

   A C++ declaration with C language linkage lets the linker match the C symbol. Use a header both compilers can read. Agree on byte ownership and length. Catch exceptions in C++ before returning control through a C interface.  
   **Book** — *A Tour of C++* · §§3.2, 4.2  
   **Also** — [Language linkage](https://en.cppreference.com/w/cpp/language/language_linkage.html)

2. **Compile-time templates and virtual call overhead**

   Choose a template where the integer width is known at compilation and a virtual call where the input choice arrives at run time. Count source selections and bytes processed. Avoid a virtual call for each byte.  
   **Book** — *A Tour of C++* · §§5.4, 7.2–7.3  
   **Also** — [Virtual calls](https://en.cppreference.com/w/cpp/language/virtual.html)

3. **Optional · batch allocation with `std::pmr`**

   Use a `std::pmr` container for a batch of record offsets and a monotonic resource that reclaims space together. Destroy containers before the resource. Compare a growing vector, a vector with reserved capacity and a PMR vector on the same workload. Count upstream allocations and retained bytes. A memory resource chooses the allocation strategy at runtime.  
   **Book background** — *A Tour of C++* · §12.7 · *C++ High Performance* · Ch. 7 · Memory Management  
   **Also** — [Monotonic resource](https://en.cppreference.com/w/cpp/memory/monotonic_buffer_resource.html)

**Scope** — One library with two small clients. Keep the C boundary limited to a pointer, length and status. Leave asynchronous work to Project 09.

[Project 08](#08%20%C2%B7%20C%2B%2B%20resource%20management%20and%20binary%20record%20library) · [All projects](#Projects)

---

<a id="project-search" data-legacy="8"></a>

## 09 · Parallel file search engine in C++

**Path** — Foundation  
**Builds on** — [08](#08%20%C2%B7%20C%2B%2B%20resource%20management%20and%20binary%20record%20library)

Start with a C++ program that searches one file. Then divide files among threads, independent paths of execution in the same process, and collect the results without losing matches.

**First pass** — Use 09a and 09b as short integration exercises. Complete the search with the locked queue from 09e. For the optional queue comparison in 09i, try 09g first.

- [09a · Reverse input lines with `std::string` and `std::vector`](#09a%20%C2%B7%20Reverse%20input%20lines%20with%20std%3A%3Astring%20and%20std%3A%3Avector)
- [09b · Search a text file with C++ streams and predicates](#09b%20%C2%B7%20Search%20a%20text%20file%20with%20C%2B%2B%20streams%20and%20predicates)
- [09c · Implement a fixed-capacity circular queue with C++ templates](#09c%20%C2%B7%20Implement%20a%20fixed-capacity%20circular%20queue%20with%20C%2B%2B%20templates)
- [09d · Compare mutexes and atomic counters across threads](#09d%20%C2%B7%20Compare%20mutexes%20and%20atomic%20counters%20across%20threads)
- [09e · Synchronize a bounded work queue with condition variables](#09e%20%C2%B7%20Synchronize%20a%20bounded%20work%20queue%20with%20condition%20variables)
- [09f · Compare mutexes and reader-writer locks on a shared index · Optional](#09f%20%C2%B7%20Compare%20mutexes%20and%20reader-writer%20locks%20on%20a%20shared%20index%20%C2%B7%20Optional)
- [09g · Implement a single-producer, single-consumer ring with atomics · Optional](#09g%20%C2%B7%20Implement%20a%20single-producer%2C%20single-consumer%20ring%20with%20atomics%20%C2%B7%20Optional)
- [09h · Find approximate word matches with edit distance · Optional](#09h%20%C2%B7%20Find%20approximate%20word%20matches%20with%20edit%20distance%20%C2%B7%20Optional)
- [09i · Compare mutex and lock-free multi-producer queues · Optional](#09i%20%C2%B7%20Compare%20mutex%20and%20lock-free%20multi-producer%20queues%20%C2%B7%20Optional)
- **[09 final · Search files in parallel with a worker pool and bounded queues](#09%20final%20%C2%B7%20Search%20files%20in%20parallel%20with%20a%20worker%20pool%20and%20bounded%20queues)**

**Read and investigate** — Pause a shutdown with a producer blocked on a full queue. Capture all thread stacks with GDB or LLDB and name the event each thread needs. Compare the wakeup logic with [LLVM · ThreadPool](https://github.com/llvm/llvm-project/blob/main/llvm/lib/Support/ThreadPool.cpp). Preserve a one-slot shutdown test.

[Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions)

---

<a id="build-search-collect-lines-in-a-c-program" data-legacy="8a"></a>

### 09a · Reverse input lines with `std::string` and `std::vector`

**Platform** — macOS or Linux · C++20

#### Description

Use `lines` as a short standard-library exercise after 08. Write it in C++20. Read lines from standard input into `std::string` objects, store them in a `std::vector` and print the numbered lines in reverse order. A vector is C++’s standard dynamic array.

#### Example

```console
$ printf 'oak\nelm\n' | ./lines
2 elm
1 oak
```

#### Concepts to learn

1. **C++ compilation and the `std` namespace**

   A namespace groups related names. `std::` selects the C++ standard library. A C++ compiler driver such as `c++ -std=c++20 lines.cpp -o lines` can compile and link this program.  
   **Book** — *A Tour of C++* · §1.2, p. 2 · §3.2, p. 30  
   **Also** — [C++ namespaces](https://en.cppreference.com/w/cpp/language/namespace.html)

2. **Line input with `std::string` and `std::getline`**

   A `std::string` owns its characters and remembers its length. `std::getline` reads a line from a stream and removes the delimiter. Compare that behavior with the C line reader.  
   **Book** — *A Tour of C++* · §10.2, p. 125 · §§11.3–11.4, p. 139  
   **Also** — [std::getline](https://en.cppreference.com/w/cpp/string/basic_string/getline.html)

3. **Vector storage and element lifetime**

   A `std::vector` manages a resizable array and destroys its elements when they leave the container. Its size counts live elements and its capacity counts reserved slots.  
   **Book** — *A Tour of C++* · §12.2, p. 158  
   **Also** — [std::vector](https://en.cppreference.com/w/cpp/container/vector.html)

4. **Pass by value and pass by reference**

   A value parameter creates a separate object. A reference is another name for an existing object. A read-only reference lets a function inspect a line without copying its characters.  
   **Book** — *A Tour of C++* · §1.7, p. 11 · §1.5, p. 9  
   **Also** — [C++ references](https://en.cppreference.com/w/cpp/language/reference.html)

**Scope** — One source file and one thread. Use the standard library for storage. Use only standard library classes here.

[Project 09](#09%20%C2%B7%20Parallel%20file%20search%20engine%20in%20C%2B%2B) · [All projects](#Projects)

---

<a id="build-search-search-one-file-for-text" data-legacy="8b"></a>

### 09b · Search a text file with C++ streams and predicates

**Platform** — macOS or Linux · C++20

#### Description

Build `findone`. Reuse the file owner or view from 08 where it fits. Put the file and the operation that reads its next line in a class. Let a separate function decide whether a line contains the requested text. A function that answers yes or no is a predicate.

#### Expected behavior

Given `oak`, `elm` and `oak tree` on separate lines, searching for `oak` prints line numbers 1 and 3.

#### Concepts to learn

1. **RAII and class lifetime**

   A class keeps data and related operations together. Its constructor establishes a usable object and its destructor cleans up. Tying a resource such as a file to that lifetime is called RAII.  
   **Book** — *A Tour of C++* · §2.3, p. 23 · §6.3, p. 78  
   **Also** — [C++ file streams](https://en.cppreference.com/w/cpp/io/basic_ifstream.html)

2. **File stream opening, errors and cleanup**

   When the file stream leaves scope, its destructor closes the file. That still happens if reading ends early or an error causes the function to exit through an exception.  
   **Book** — *A Tour of C++* · §6.3, p. 78  
   **Also** — [C++ — Classes](https://en.cppreference.com/w/cpp/language/classes.html), [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines)

3. **String references and borrowed views**

   Pass read-only arguments without copying. A view into the current line must not outlive the storage it borrows.  
   **Book** — *A Tour of C++* · §1.7, p. 11 · §10.3, p. 128  
   **Also** — [C++ — References](https://en.cppreference.com/w/cpp/language/reference.html), [C++ — string_view](https://en.cppreference.com/w/cpp/string/basic_string_view.html)

4. **Iterators and search predicates**

   An iterator represents a position in a sequence. A predicate tests a value at that position. A lambda is a small function written where it is used and can refer to a search term from the surrounding code.  
   **Book** — *A Tour of C++* · §§13.2–13.4, p. 175  
   **Also** — [C++ — Iterators](https://en.cppreference.com/w/cpp/iterator.html), [C++ — Lambda captures](https://en.cppreference.com/w/cpp/language/lambda.html)

5. **Optional · ownership transfer with `std::unique_ptr`**

   A file stream can belong directly to a class. For a separately allocated object, `std::unique_ptr` expresses that there is just one owner. Moving it transfers the duty to release that object.  
   **Book** — *A Tour of C++* · §15.2, p. 196 · §6.2, p. 74  
   **Also** — [C++ — unique_ptr](https://en.cppreference.com/w/cpp/memory/unique_ptr.html), [std::move](https://en.cppreference.com/w/cpp/utility/move)

**Scope** — One file and one thread. Let the file object close the file automatically when its lifetime ends.

[Project 09](#09%20%C2%B7%20Parallel%20file%20search%20engine%20in%20C%2B%2B) · [All projects](#Projects)

---

<a id="build-search-a-circular-queue-for-different-types" data-legacy="8c"></a>

### 09c · Implement a fixed-capacity circular queue with C++ templates

**Platform** — macOS or Linux · C++20

#### Description

Build a fixed-capacity queue that returns the oldest item first. Use a C++ template so the same code works for integers and for messages whose contents can be moved to a new owner.

#### Expected behavior

Push A, B and C. Remove A and push D. The next three results are B, C and D even though the storage wrapped around.

#### Concepts to learn

1. **Class templates and queue element types**

   A template describes a class or function in terms of a type chosen later. The same ring can store numbers or messages as long as the operations it uses are supported by that type.  
   **Book** — *A Tour of C++* · §7.2, p. 88  
   **Also** — [C++ — Templates](https://en.cppreference.com/w/cpp/language/templates.html)

2. **Capacity and iterator invalidation**

   Reserving storage and constructing elements are separate operations. A reallocation can invalidate references to queued jobs.  
   **Book** — *A Tour of C++* · §12.2, p. 158  
   **Also** — [std::vector](https://en.cppreference.com/w/cpp/container/vector)

3. **Empty slots and object lifetime with `std::optional`**

   An unused slot need not contain a live message. `std::optional` can represent either no value or a constructed value. Releasing a slot should destroy the value it held.  
   **Book** — *A Tour of C++* · §15.4, p. 208  
   **Also** — [std::optional](https://en.cppreference.com/w/cpp/utility/optional)

4. **Circular queue invariants and index wraparound**

   A ring reuses a fixed array by wrapping its indexes back to zero. After every push or pop, the item count must stay between zero and capacity, and the oldest remaining item must be next. These rules are its invariants.  
   **Book** — [*Open Data Structures* · §2.3](https://opendatastructures.org/ods-cpp/2_Array_Based_Lists.html)  
   **Also** — [Linux — Circular buffers](https://docs.kernel.org/core-api/circular-buffers.html)

5. **Move construction for queue elements**

   Moving can transfer a resource into the receiving object. A move-only object permits that transfer while forbidding copying. Avoid relying on its old contents after a move.  
   **Book** — *A Tour of C++* · §6.2, p. 74 · §16.6, p. 223  
   **Also** — [C++ move constructors](https://en.cppreference.com/w/cpp/language/move_constructor.html)

6. **Optional · static and dynamic dispatch in C, C++ and Zig**

   Compare the C allocator interface from 05e with two ways to supply a C++ queue’s storage. A C++ virtual call chooses an override through a base reference at run time. A template can take a storage type at compile time. In the linked Zig allocator, find `ptr` and `vtable` and match them to the C context and operations. Compare what each caller must keep alive. No Zig build is needed.\
   **Book** — *A Tour of C++* · §§5.3–5.4, 7.2  
   **Also** — [Zig 0.14.1 · std.mem.Allocator](https://raw.githubusercontent.com/ziglang/zig/0.14.1/lib/std/mem/Allocator.zig), [C++ · virtual functions](https://en.cppreference.com/w/cpp/language/virtual.html)

**Scope** — One thread and three slots. Destroy each removed object before reusing its slot.

[Project 09](#09%20%C2%B7%20Parallel%20file%20search%20engine%20in%20C%2B%2B) · [All projects](#Projects)

---

<a id="build-search-count-events-across-threads" data-legacy="8d"></a>

### 09d · Compare mutexes and atomic counters across threads

**Platform** — macOS or Linux · C++20 and a C17 counter with POSIX threads

#### Description

Start several threads and have each count events. Compare a shared counter protected by a lock, an atomic counter updated in one indivisible operation and separate counters combined at the end. Repeat just the atomic counter in a separate C program using POSIX threads and `<stdatomic.h>`. Compare its total after all threads finish.

In the C version, start two threads in the same process. Give each thread a local counter and a `_Thread_local` counter. Have each report their addresses and the address of the shared counter while both are alive. Compare changes only after synchronization.

Build a separate ThreadSanitizer version with `-fsanitize=thread -g` where supported. Compare the report with a synchronized version. Repeat the correct counter test with adjacent and separated per-thread counters. Keep total work fixed.

#### Expected behavior

Four threads recording 1,000 events each must total 4,000. Optionally inspect a deliberately unsynchronized example under ThreadSanitizer.

#### Concepts to learn

1. **Thread creation, shared memory and joining**

   Threads in one process share memory but each has its own execution state. Starting a thread lets work overlap. Joining waits for that thread to finish before the caller uses its final results.  
   **Books** — *A Tour of C++* · §18.2, p. 238 · *CS:APP* · §1.7.2, p. 17  
   **Also** — [std::thread::join](https://en.cppreference.com/w/cpp/thread/thread/join.html)

2. **Mutexes and critical sections**

   A mutex allows only one holder at a time. The region of code that updates shared state while holding the lock is a critical section. Every thread accessing that state has to follow the same rule.  
   **Books** — *C++ Concurrency in Action* · §3.2.1 · *A Tour of C++* · §18.3, p. 241  
   **Also** — [std::mutex](https://en.cppreference.com/w/cpp/thread/mutex.html)

3. **Read-modify-write interleavings and data races**

   A single increment in source can involve a load, calculation and store. Conflicting unsynchronized accesses cause undefined behavior in C++.  
   **Book** — *C++ Concurrency in Action* · §3.1.1  
   **Also** — [OSTEP — Concurrency basics](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-intro.pdf), [CS:APP · sharing.c](https://csapp.cs.cmu.edu/3e/ics3/code/conc/sharing.c)

4. **Optional · ThreadSanitizer race reports**

   A data race happens when threads access the same location without the required synchronization and at least one writes. ThreadSanitizer can show where both accesses occurred. Compare their call stacks to find the shared object.  
   **Book background** — *C++ Concurrency in Action* · §3.1.1  
   **Also** — [LLVM — ThreadSanitizer](https://clang.llvm.org/docs/ThreadSanitizer.html)

5. **Atomic read-modify-write operations**

   An atomic read-modify-write preserves each increment. It does not automatically protect neighboring state.  
   **Book** — *C++ Concurrency in Action* · §5.2.5  
   **Also** — [C++ fetch_add](https://en.cppreference.com/w/cpp/atomic/atomic/fetch_add.html)

6. **False sharing between adjacent counters**

   Processors move memory in groups of bytes called cache lines. Two threads changing separate counters on the same line can force it to travel between processors. This slowdown is called false sharing.  
   **Book** — *C++ Concurrency in Action* · §8.2.3  
   **Also** — [C++ interference sizes](https://en.cppreference.com/w/cpp/thread/hardware_destructive_interference_size.html)

7. **Lock contention, spinning and Linux futex waits**

   Contention occurs when several threads need the same lock at the same time. A waiting thread may repeatedly check the lock or ask the kernel to put it to sleep. On Linux, a futex is one mechanism for arranging that wait.  
   **Books** — *C++ Concurrency in Action* · §8.2.2 · [*OSTEP* · §§28.14–28.15](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-locks.pdf#page=15)  
   **Also** — [futex(2)](https://man7.org/linux/man-pages/man2/futex.2.html)

8. **C11 atomics and the C memory model**

   The memory model defines what one thread may observe of another’s work. A data race between conflicting accesses, at least one non-atomic, is undefined behavior in C. Increment an `_Atomic` counter with a single fetch-and-add. Start with the default sequentially consistent order. Compare relaxed increments, which suffice for this isolated total read after joining.  
   **Books** — [*Beej’s Guide to C* · §§40.2–40.5](https://beej.us/guide/bgc/html/split/chapter-atomics.html#atomic-variables) · [*Beej’s Guide to C* · §40.13.6](https://beej.us/guide/bgc/html/split/chapter-atomics.html#relaxed)  
   **Also** — [C11 draft · §§5.1.2.4, 7.17](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf), [pthread_create(3)](https://man7.org/linux/man-pages/man3/pthread_create.3.html), [pthread_join(3)](https://man7.org/linux/man-pages/man3/pthread_join.3.html)

9. **Optional · cache coherence and store buffers**

   Cache coherence coordinates copies of the same cache line across cores. A processor may buffer stores before other cores observe them. Compare adjacent counters with separated ones and distinguish cache-line traffic from the language rules for publishing other data in 09g.  
   **Book background** — *C++ Concurrency in Action* · §§5.3.2–5.3.3, 8.2.3  
   **Also** — [Linux · false sharing](https://docs.kernel.org/kernel-hacking/false-sharing.html), [Memory hierarchy](https://www.akkadia.org/drepper/cpumemory.pdf)

10. **Linux tasks, threads and shared address spaces**

    Linux schedules individual tasks. Threads in a process normally share an address space and descriptor table. Each thread has its own register state, stack and thread-local objects. Another thread can still access a live stack object through a valid pointer. Separate processes normally have private address spaces. Compare this with the private and shared mappings you tested in 06d. On Linux compare process IDs with thread IDs under `/proc/self/task`.\
    **Books** — *The Linux Programming Interface* · §29.1 · *Linux Kernel Development* · Ch. 3, pp. 33–35\
    **Also** — [pthreads(7)](https://man7.org/linux/man-pages/man7/pthreads.7.html), [clone(2)](https://man7.org/linux/man-pages/man2/clone.2.html), [gettid(2)](https://man7.org/linux/man-pages/man2/gettid.2.html)

11. **Coherence traffic and shared counter contention**

    Cores can hold copies of a cache line. Writes to distinct counters in the same line can create coherence traffic even without a data race. Separate this cost from contention on one shared counter. Check your assumed line size and report measurements without assuming a speedup.\
    **Book background** — *CS:APP* · §§6.4, 6.4.5\
    **Also** — [Linux · false sharing](https://docs.kernel.org/kernel-hacking/false-sharing.html)

**Scope** — Time only the safe versions. Compare per-thread counters placed next to each other with ones placed farther apart.

[Project 09](#09%20%C2%B7%20Parallel%20file%20search%20engine%20in%20C%2B%2B) · [All projects](#Projects)

---

<a id="build-search-make-a-queue-safe-for-several-workers" data-legacy="8e"></a>

### 09e · Synchronize a bounded work queue with condition variables

**Platform** — macOS or Linux · C++20

#### Description

Build a queue that many threads can add to or take from. A producer submits numbered tickets and a consumer removes them. Wait when full or empty. Closing should wake everyone, reject further submissions and let accepted tickets finish.

#### Expected behavior

Close the queue with tickets 4 and 5 waiting. Each is processed exactly once. Every waiting worker eventually exits.

#### Concepts to learn

1. **Scoped locks and mutex ownership**

   A wait needs a lock it can release while sleeping and reacquire before the predicate is checked again.  
   **Book** — *C++ Concurrency in Action* · §3.2.6  
   **Also** — [C++ unique_lock](https://en.cppreference.com/w/cpp/thread/unique_lock.html)

2. **Mutexes and predicate waits**

   Waking does not reserve an item. Another worker may change the shared state before the awakened thread runs.  
   **Book** — *C++ Concurrency in Action* · §4.1.1  
   **Also** — [condition_variable::wait](https://en.cppreference.com/w/cpp/thread/condition_variable/wait), [CS:APP · sbuf.c](https://csapp.cs.cmu.edu/3e/ics3/code/conc/sbuf.c)

3. **Condition variables and lost wakeups**

   The condition is stored in queue state. A notification alone cannot preserve the fact that work or space became available.  
   **Books** — *C++ Concurrency in Action* · §4.1.1 · [*OSTEP* · §30.2](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-cv.pdf#page=6)  
   **Also** — [pthread_cond_wait(3p)](https://man7.org/linux/man-pages/man3/pthread_cond_wait.3p.html)

4. **Cooperative cancellation and thread joining**

   A stop request is cooperative. A worker blocked on a condition still needs a way to notice shutdown.  
   **Books** — *A Tour of C++* · §18.2, p. 238 · *C++ Concurrency in Action* · §2.1.2  
   **Also** — [std::jthread](https://en.cppreference.com/w/cpp/thread/jthread)

5. **Deadlock and lock ordering**

   A deadlock leaves each participant waiting for another to take an action it can no longer take. For example, a producer waiting for a full queue to drain must release the lock a consumer needs to remove an item.  
   **Book** — *C++ Concurrency in Action* · §§3.2.4–3.2.5  
   **Also** — [OSTEP — Common concurrency problems](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-bugs.pdf)

**Scope** — One lock and condition variables, which put threads to sleep while they wait for a condition to change. Include a one-slot queue.

[Project 09](#09%20%C2%B7%20Parallel%20file%20search%20engine%20in%20C%2B%2B) · [All projects](#Projects)

---

<a id="build-search-compare-locks-for-a-shared-search-index"></a>

### 09f · Compare mutexes and reader-writer locks on a shared index · Optional

**Platform** — Linux or macOS · C++20

#### Description

Give the search engine a small table of file names and match counts. Readers return a copy of one entry. A writer replaces both the count and its version together. Replay the same requests with a mutex and a reader-writer lock.

#### Expected behavior

Four readers and a writer observe only complete versions. A reader never sees a new version paired with an old count. Report writer wait time and total operations for mostly reads and for equal reads and writes.

#### Concepts to learn

1. **Exclusive and shared locking for read-heavy workloads**

   A mutex gives exclusive access. A shared mutex allows concurrent readers and excludes them during an update. A condition variable lets a thread wait for a predicate, and an atomic operation can publish one independent value. Separate atomic fields do not automatically make a coherent snapshot.  
   **Book background** — *A Tour of C++* · §18.3 · Sharing Data  
   **Also** — [C++ · shared_mutex](https://en.cppreference.com/w/cpp/thread/shared_mutex.html) · [pthread_rwlock_rdlock(3p)](https://man7.org/linux/man-pages/man3/pthread_rwlock_rdlock.3p.html)

**Scope** — One table and one lock. Run a correctness check before timing. Do not hold the lock over file I/O. Keep the simpler version if the measurements are inconclusive.

[Project 09](#09%20%C2%B7%20Parallel%20file%20search%20engine%20in%20C%2B%2B) · [All projects](#Projects)

---

<a id="build-search-pass-events-between-two-threads-without-a-mutex" data-legacy="8f"></a>

### 09g · Implement a single-producer, single-consumer ring with atomics · Optional

**Platform** — macOS or Linux · C17 with POSIX threads and C++20

#### Description

Send numbered events through a fixed ring with one writer and one reader. Give each thread its own index and use atomic operations to tell the other thread when a slot is safe to read or reuse. Start with integer slots and C11 atomic indexes in the C program from 09d. Transfer the same ownership rules to the C++ queue from 09c. Keep the programs separate.

#### Expected behavior

Pause the reader long enough to fill the ring. After it resumes, the received numbers should still be consecutive. Repeat with a two-slot ring and pause the writer between storing an item and publishing it. The reader must see only complete, published items.

#### Concepts to learn

1. **Single-writer ownership of ring indices**

   Giving each index a single writer simplifies reasoning about which slots each thread may access.  
   **Book background** — *C++ Concurrency in Action* · §7.2.6  
   **Also** — [Linux — Circular buffers](https://docs.kernel.org/core-api/circular-buffers.html)

2. **Acquire and release memory ordering**

   A release operation publishes earlier writes. A matching acquire that observes the release lets the reader see those writes. Here the item must be ready before the reader treats the slot as occupied.  
   **Book** — *C++ Concurrency in Action* · §§5.3.2–5.3.3  
   **Also** — [std::memory_order](https://en.cppreference.com/w/cpp/atomic/memory_order)

3. **Atomic indices and lock freedom**

   Atomic access to a counter does not by itself establish safe payload access or guarantee lock-free execution on every target.  
   **Book** — *C++ Concurrency in Action* · §5.2.1 · §7.1.2  
   **Also** — [std::atomic](https://en.cppreference.com/w/cpp/atomic/atomic)

4. **Cache line contention between producer and consumer**

   Frequently written indices placed together can move one cache line between cores even when the threads own different fields.  
   **Book** — *C++ Concurrency in Action* · §8.2.3  
   **Also** — [C++ interference sizes](https://en.cppreference.com/w/cpp/thread/hardware_destructive_interference_size.html)

5. **Slot reuse and reader-to-writer synchronization**

   The reader must finish copying a value before it releases that slot. The writer must observe this release with an acquire load before overwriting the value. This establishes a happens-before relation, which orders the read before the next write even though the slot data is non-atomic. A relaxed counter alone cannot publish that data. Compare the C and C++ operations at each handoff.  
   **Books** — [*Beej’s Guide to C* · §40.4](https://beej.us/guide/bgc/html/split/chapter-atomics.html#acquire-and-release) · [*Beej’s Guide to C* · §§40.13.2–40.13.3](https://beej.us/guide/bgc/html/split/chapter-atomics.html#acquire)  
   **Also** — [C memory order](https://en.cppreference.com/w/c/atomic/memory_order.html), [C11 draft · §§5.1.2.4, 7.17.3](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf)

**Scope** — Exactly one writer and one reader. Reserve one slot to distinguish full from empty. A two-slot ring therefore holds one event. Never overwrite unread slots. Check repeated wraparound.

[Project 09](#09%20%C2%B7%20Parallel%20file%20search%20engine%20in%20C%2B%2B) · [All projects](#Projects)

---

<a id="build-search-find-near-matches-with-edit-distance" data-legacy="8g"></a>

### 09h · Find approximate word matches with edit distance · Optional

**Platform** — macOS or Linux · C++20

#### Description

Build `near` to search a file for words within a given edit distance of a query. The distance is the fewest single-byte insertions, deletions and substitutions needed to turn one word into the other. Use a table of prefix distances and report the distance with each match.

#### Expected behavior

Searching for `cat` with limit 1 in `cat cart cut dog` returns `cat 0`, `cart 1` and `cut 1`. Comparing an empty word with `cat` costs 3. With limit 0, check against exact word matching.

#### Concepts to learn

1. **Edit distance with dynamic programming**

   Solve overlapping subproblems once. Define what each cell means for two prefixes, including the empty ones. Identify which earlier cells a match, replacement, insertion or deletion needs. For word lengths m and n, count the cells and the memory per worker.  
   **Book** — [*Algorithms (Erickson)* · Ch. 3 · Edit Distance](https://jeffe.cs.illinois.edu/teaching/algorithms/book/03-dynprog.pdf)  
   **Also** — [SQLite · configurable edit distance](https://www.sqlite.org/spellfix1.html)

**Scope** — One thread and ASCII words of at most 64 bytes. Keep the whole table first. Compare a two-row version if the search workers need less scratch space.

[Project 09](#09%20%C2%B7%20Parallel%20file%20search%20engine%20in%20C%2B%2B) · [All projects](#Projects)

---

<a id="build-search-compare-multi-producer-queues" data-legacy="8h"></a>

### 09i · Compare mutex and lock-free multi-producer queues · Optional

**Platform** — macOS or Linux · C++20 and Boost.Lockfree

#### Description

Reuse the bounded queue test from 09e. Send numbered work IDs through two producers and two consumers. Compare the mutex queue with a fixed-capacity Boost.Lockfree queue. Collect results separately per consumer and check the combined IDs after joining the threads.

#### Expected behavior

Two producers each submit 1,000 distinct IDs. Both runs deliver all 2,000 exactly once, including with a capacity of eight. A consumer that temporarily sees an empty queue must still receive later work.

#### Concepts to learn

1. **Multi-producer, multi-consumer queue correctness**

   In 09g each index has one writer. Here competing threads must agree on who owns a slot. Compare bounded push failure with waiting for space and distinguish temporary emptiness from shutdown.  
   **Book** — *C++ Concurrency in Action* · §7.2.6  
   **Also** — [Boost.Lockfree · queues](https://www.boost.org/doc/libs/latest/doc/html/lockfree.html)

2. **Blocking and lock-free progress guarantees**

   A lock-free operation allows the system as a whole to make progress under contention. An individual thread can still retry many times. Check whether the underlying atomic operations are lock-free and where allocation could block.  
   **Book** — *C++ Concurrency in Action* · §7.1.2  
   **Also** — [Boost.Lockfree · progress and allocation](https://www.boost.org/doc/libs/latest/doc/html/lockfree.html)

**Scope** — Use integer IDs and the library implementation. Join producers before signaling end of input. Drain all accepted work before destroying either queue. Report retry counts and the library’s lock-free status on this target.

[Project 09](#09%20%C2%B7%20Parallel%20file%20search%20engine%20in%20C%2B%2B) · [All projects](#Projects)

---

<a id="build-search-final" data-legacy="8final"></a>

### 09 final · Search files in parallel with a worker pool and bounded queues

**Platform** — macOS or Linux · C++20

#### Description

Build `pfind needle file...`. Reuse the owners from 08 or the file class from 09b. Queue owned results so the reporter never reads an expired view. Put filenames into a bounded queue. A fixed group of workers searches files and sends matches to one reporting thread. Print the path, line number and total count. Report failed opens separately.

Try 09h as an alternate matcher on short words. For the optional queue comparison in 09i, exchange work indexes into a stable list of filenames.

Publish a consistent summary of counts at shutdown. Run the same files with one, two and four workers. Check that the matches agree regardless of output order. Repeat each run and report elapsed time and input bytes searched per second.

#### Expected behavior

If `a.txt` contains two matches and `b.txt` cannot be opened, print both matches, an error for `b.txt` and a total of 2. Doubling the worker count must preserve that result. A speedup is optional.

#### Concepts to learn

1. **Queued job ownership and cancellation**

   A queued file or path must remain valid until its worker finishes, including during early cancellation.  
   **Books** — *C++ Concurrency in Action* · §2.2 · *A Tour of C++* · §6.2, p. 74  
   **Also** — [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines), [std::optional](https://en.cppreference.com/w/cpp/utility/optional)

2. **Shared work queues and per-worker result queues**

   A shared work queue has several readers. A separate results channel per worker gives each ring exactly one writer and reader.  
   **Book** — *C++ Concurrency in Action* · §4.1.2 · §6.2.2  
   **Also** — [condition_variable::wait](https://en.cppreference.com/w/cpp/thread/condition_variable/wait), [Linux — Circular buffers](https://docs.kernel.org/core-api/circular-buffers.html)

3. **Publishing search results and atomic counts**

   Publishing a match with a path and line number requires stronger reasoning than incrementing a scalar counter.  
   **Book** — *C++ Concurrency in Action* · §5.2.5 · §5.3.6  
   **Also** — [C++ fetch_add](https://en.cppreference.com/w/cpp/atomic/atomic/fetch_add.html), [std::memory_order](https://en.cppreference.com/w/cpp/atomic/memory_order)

4. **Queue draining and thread shutdown order**

   A reporter that stops draining too soon can leave a worker blocked and the main thread waiting forever.  
   **Book** — *C++ Concurrency in Action* · §2.1.2 · §4.1.1  
   **Also** — [std::jthread](https://en.cppreference.com/w/cpp/thread/jthread), [OSTEP — Common concurrency problems](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-bugs.pdf)

5. **Elapsed time and search throughput**

   Measure the interval from the first queued file through the last reported result with a steady clock. Divide the bytes searched by that interval to get throughput. A worker waiting on an empty queue is blocked. A runnable worker is ready but may still be waiting for a CPU. Keep the output destination fixed and consider which stage limits the rate.\
   **Book** — *Systems Performance* · §12.3.5, p. 662 · §12.3.9, p. 665\
   **Also** — [C++ steady_clock](https://en.cppreference.com/w/cpp/chrono/steady_clock.html), [Benchmark guide](https://github.com/google/benchmark/blob/main/docs/user_guide.md)

**Scope** — Use literal text and regular files. Start with a protected results queue from 09e. To use 09g instead, give each worker its own ring and the reporter sole responsibility for reading those rings. The memory limit must hold even when reporting is slow.

[Project 09](#09%20%C2%B7%20Parallel%20file%20search%20engine%20in%20C%2B%2B) · [All projects](#Projects)

---

<a id="project-scheduler" data-legacy="10"></a>

## 10 · CPU scheduling policy simulator

**Path** — OS and Kernels / Systems Performance

**Builds on** — [09](#09%20%C2%B7%20Parallel%20file%20search%20engine%20in%20C%2B%2B)

Build a simulator that decides which waiting task gets the processor next. Compare the effects of shorter turns, changing priorities and tasks waiting on locks.

**First pass** — Use round robin and one priority policy. Defer measurements and inversion until you need them.

- [10a · Simulate first-come, first-served and round-robin scheduling](#10a%20%C2%B7%20Simulate%20first-come%2C%20first-served%20and%20round-robin%20scheduling)
- [10b · Simulate multilevel feedback queue scheduling](#10b%20%C2%B7%20Simulate%20multilevel%20feedback%20queue%20scheduling)
- [10c · Measure Linux scheduler wakeup latency under CPU contention](#10c%20%C2%B7%20Measure%20Linux%20scheduler%20wakeup%20latency%20under%20CPU%20contention)
- [10d · Simulate priority inversion and priority inheritance](#10d%20%C2%B7%20Simulate%20priority%20inversion%20and%20priority%20inheritance)
- **[10 final · Compare round-robin and feedback queue scheduling on task traces](#10%20final%20%C2%B7%20Compare%20round-robin%20and%20feedback%20queue%20scheduling%20on%20task%20traces)**

**Read and investigate** — Follow one runnable task through [Linux · scheduler core](https://github.com/torvalds/linux/blob/master/kernel/sched/core.c). Compare a wakeup with the later decision to run. Use the trace again in 11d and 13c.

[Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions)

---

<a id="build-scheduler-give-each-task-a-turn" data-legacy="10a"></a>

### 10a · Simulate first-come, first-served and round-robin scheduling

**Platform** — macOS or Linux · C++20

#### Description

Read each task’s arrival time and how much processor time it needs, called its CPU burst. First let tasks run in arrival order until finished. Then use round robin, giving each task a fixed turn before moving it to the back of the queue.

Implement the event heap as an array with insertion and removal of the earliest event. Break equal-time ties by insertion order. After every operation, compare the next event with a linear scan of a small reference list.

#### Expected behavior

A needs three ticks and B needs two. If both arrive together and A goes first, one-tick turns produce `A B A B A`.

#### Concepts to learn

1. **Ready, running and sleeping task states**

   A ready task could run if given a CPU. A running task currently has one. A sleeping task needs an event before it can compete. The scheduler chooses among the ready tasks.  
   **Books** — [*xv6* · §8.1, p. 75](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=75) · [*OSTEP* · §7.8](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched.pdf#page=9)  
   **Also** — [sched(7)](https://man7.org/linux/man-pages/man7/sched.7.html)

2. **Task arrivals and CPU burst traces**

   Replay a fixed workload under both policies so the scheduling rule is the only variable.  
   **Book** — [*OSTEP* · §§7.1–7.3](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched.pdf#page=1)  
   **Also** — [OSTEP simulators](https://github.com/remzi-arpacidusseau/ostep-homework)

3. **Time quanta, response time and turnaround time**

   A quantum is the longest turn a task may take. Response time runs from arrival until the task first runs. Turnaround time runs from arrival until it finishes. A job arriving at tick 2, starting at 5 and finishing at 9 has response 3 and turnaround 7.  
   **Book** — [*OSTEP* · §7.2](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched.pdf#page=2) · [§§7.6–7.7](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched.pdf#page=6)  
   **Also** — [OSTEP · cpu-sched](https://github.com/remzi-arpacidusseau/ostep-homework)

4. **Ready queues and future event queues**

   A priority queue orders future arrivals and wakeups. A separate ready queue holds jobs that could run now.  
   **Book** — [*Open Data Structures* · §10.1](https://opendatastructures.org/ods-cpp/10_Heaps.html)  
   **Also** — [std::priority_queue](https://en.cppreference.com/w/cpp/container/priority_queue)

5. **Min-heaps for event scheduling**

   A min-heap keeps each parent’s deadline no later than either child’s. The root therefore holds the earliest event even though the whole array is not sorted. This heap is a data structure, unrelated to the heap used for memory allocation.  
   **Book** — [*Open Data Structures* · §10.1](https://opendatastructures.org/ods-cpp/10_Heaps.html)  
   **Also** — [Linux · min-heap operations](https://docs.kernel.org/core-api/min_heap.html)

**Scope** — One CPU. Decide how to break ties. Add a min-heap, a structure that makes the earliest future event easy to retrieve.

[Project 10](#10%20%C2%B7%20CPU%20scheduling%20policy%20simulator) · [All projects](#Projects)

---

<a id="build-scheduler-adjust-priorities-as-jobs-run" data-legacy="10b"></a>

### 10b · Simulate multilevel feedback queue scheduling

**Platform** — macOS or Linux · C++20

#### Description

Simulate one task that computes continuously and one that often waits for input. Move tasks between priority queues as they use processor time. Periodically raise waiting tasks so they still make progress.

#### Expected behavior

Suppose the top queue allows two ticks. A job that uses both ticks moves down. A job that sleeps after one tick can still have a tick left. A periodic boost returns both to the top.

#### Concepts to learn

1. **Priority boosts and starvation prevention**

   CPU usage can lower a job's priority. A periodic boost bounds how long an older job can remain neglected under suitable workloads.  
   **Book** — [*OSTEP* · §§8.1–8.4](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched-mlfq.pdf#page=2)  
   **Also** — [OSTEP · cpu-sched-mlfq](https://github.com/remzi-arpacidusseau/ostep-homework)

2. **Virtual runtime in Linux CFS**

   Linux’s Completely Fair Scheduler (CFS) tracked time adjusted by a task’s weight. Equal elapsed time can charge different amounts of virtual runtime to differently weighted tasks.  
   **Book** — *Linux Kernel Development* · Ch. 4, pp. 48–52 · CFS  
   **Also** — [Linux — CFS design](https://docs.kernel.org/scheduler/sched-design-CFS.html)

3. **Eligibility and virtual deadlines in EEVDF**

   Earliest Eligible Virtual Deadline First (EEVDF) asks which tasks are owed processor time and chooses the earliest virtual deadline among them. The deadline orders tasks without promising a completion time.  
   **Book background** — *Linux Kernel Development* · Ch. 4, pp. 48–52 · CFS  
   **Also** — [EEVDF](https://docs.kernel.org/scheduler/sched-eevdf.html), [Linux — CFS design](https://docs.kernel.org/scheduler/sched-design-CFS.html)

**Scope** — Two levels and a fixed boost interval. Implement only the feedback queues. Use the Linux policies below as background for explaining your results.

[Project 10](#10%20%C2%B7%20CPU%20scheduling%20policy%20simulator) · [All projects](#Projects)

---

<a id="build-scheduler-measure-the-delay-after-a-wakeup" data-legacy="10c"></a>

### 10c · Measure Linux scheduler wakeup latency under CPU contention

**Platform** — Linux · C++20

#### Description

Make a task wake at regular intervals while another competes for processor time. Measure how late the task actually runs. Compare letting Linux pick a CPU with restricting the task to one CPU.

Run two CPU-bound workers on one allowed CPU for a fixed interval. Record each worker’s policy, nice value, CPU time and iteration count. Repeat with one worker started at a less favorable nice value. Restore the original setup by ending the experiment. Keep both workers in the same scheduling group.

#### Expected behavior

A task due at 100 ms that first runs at 103 ms is 3 ms late. A scheduler trace can separate the delay before wakeup from time spent waiting to run.

#### Concepts to learn

1. **CPU affinity and task migration**

   Affinity restricts where a task may run. It cannot reserve a guest CPU or force the host to schedule it.  
   **Books** — *The Linux Programming Interface* · §35.4, p. 748 · *Systems Performance* · §6.5.10, p. 253  
   **Also** — [sched_setaffinity(2)](https://man7.org/linux/man-pages/man2/sched_setaffinity.2.html)

2. **Voluntary and involuntary context switches**

   Blocking can produce a voluntary switch. Losing the CPU while runnable can produce an involuntary switch.  
   **Book** — *The Linux Programming Interface* · §36.1, p. 753  
   **Also** — [getrusage(2)](https://man7.org/linux/man-pages/man2/getrusage.2.html)

3. **Wakeup-to-execution latency**

   Compare a wakeup with the later switch onto a CPU where tracing is supported. An application timer also includes other delays.  
   **Book** — *Systems Performance* · §6.6.16, p. 279  
   **Also** — [perf-sched(1)](https://man7.org/linux/man-pages/man1/perf-sched.1.html)

4. **CPU weights and Linux scheduling classes**

   A runnable task can be waiting in a run queue. For fair scheduling, EEVDF further checks which runnable tasks are owed service. Nice changes relative weight for ordinary fair scheduling. Compare this with fixed real-time priority in `SCHED_FIFO` and `SCHED_RR`. Round robin gives equal-priority peers turns. `SCHED_DEADLINE` uses runtime, deadline and period parameters. A fair scheduler’s virtual deadline is a different concept. Keep real-time comparisons on paper.  
   **Book** — *The Linux Programming Interface* · §§35.1–35.2  
   **Also** — [sched(7)](https://man7.org/linux/man-pages/man7/sched.7.html), [Linux · EEVDF](https://docs.kernel.org/scheduler/sched-eevdf.html), [Linux · deadline scheduling](https://docs.kernel.org/scheduler/sched-deadline.html)

**Scope** — Use CPUs allowed by the guest. Record the intended time and actual time even when tracing is unavailable.

[Project 10](#10%20%C2%B7%20CPU%20scheduling%20policy%20simulator) · [All projects](#Projects)

---

<a id="build-scheduler-demonstrate-priority-inversion" data-legacy="10d"></a>

### 10d · Simulate priority inversion and priority inheritance

**Platform** — macOS or Linux · C++20

#### Description

Model a low-priority task holding a lock needed by a high-priority task. Let a medium-priority task compete for time. Repeat with priority inheritance, where the lock holder temporarily runs at the waiting task’s priority.

Print each task’s base and effective priority on lock acquisition, blocking, unlock and wakeup. Verify that the owner loses the inherited boost when the only waiter is released. Compare with the periodic priority boost in 10b.

#### Expected behavior

Without inheritance the medium task can delay the lock release. With inheritance the low-priority owner gets a chance to release it first.

#### Concepts to learn

1. **Priority inheritance for lock owners**

   A blocked high-priority task can lend its priority to the owner of the lock it needs.  
   **Book** — *Operating System Concepts* · §6.8.2 · priority inversion  
   **Also** — [RT mutexes](https://docs.kernel.org/locking/rt-mutex-design.html), [sched(7)](https://man7.org/linux/man-pages/man7/sched.7.html)

2. **Preemption and spinlocks**

   A spinlock normally makes a waiter keep checking until a lock becomes available. Preemption means the scheduler can interrupt a running task to run another. Linux’s real-time configuration, PREEMPT_RT, changes how several locks behave.  
   **Book background** — *Linux Kernel Development* · Ch. 10, pp. 183–187 & 197 · Ch. 4, pp. 62–63  
   **Also** — [Linux — Lock types](https://docs.kernel.org/locking/locktypes.html)

3. **Preemption boundaries and scheduling latency**

   Trace when a higher-priority runnable task may replace the current one and what can delay that switch.  
   **Books** — *Linux Kernel Development* · Ch. 4, pp. 62–63 · [*OSTEP* · §6.3](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-mechanisms.pdf#page=7)  
   **Also** — [Linux — Real-time preemption](https://docs.kernel.org/core-api/real-time/index.html)

4. **Lock ownership and priority inheritance support**

   Priority inheritance depends on a known owner that can run to release the resource. Trace a Linux real-time mutex and its waiters. A counting semaphore has no unique owner to boost. Setting a nicer CPU weight does not resolve a lock dependency.  
   **Book** — *Operating System Concepts* · §6.8.2  
   **Also** — [Linux · RT mutex design](https://docs.kernel.org/locking/rt-mutex-design.html), [Linux · lock types](https://docs.kernel.org/locking/locktypes.html)

**Scope** — One simulated CPU and one lock. Keep the operating system configuration unchanged.

[Project 10](#10%20%C2%B7%20CPU%20scheduling%20policy%20simulator) · [All projects](#Projects)

---

<a id="build-scheduler-final" data-legacy="10final"></a>

### 10 final · Compare round-robin and feedback queue scheduling on task traces

**Platform** — Linux · C++20

#### Description

Build `schedsim`. Feed the same tasks, sleeps and wakeups to round robin and your priority queues. Print who ran at each tick, how long each job waited and when it finished. Finish once round robin and one two-level priority policy produce repeatable results. For the kernel path add the lock case from 10d and compare one delay with 10c.

#### Expected behavior

A task wakes while another is running. Show whether it takes over immediately, called preemption, or waits for the current turn to end.

#### Concepts to learn

1. **Simultaneous events and tie-breaking rules**

   A wakeup, a quantum expiry and a new arrival can coincide. The tie rule changes the timeline and its metrics.  
   **Books** — [*Open Data Structures* · §10.1](https://opendatastructures.org/ods-cpp/10_Heaps.html) · [*OSTEP* · §7.8](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched.pdf#page=9)  
   **Also** — [std::priority_queue](https://en.cppreference.com/w/cpp/container/priority_queue)

2. **Optional · effective and inherited priority**

   Distinguish a queue level earned by CPU usage from a temporary priority inherited through a contested lock.  
   **Book** — *Operating System Concepts* · §6.8.2 · priority inversion  
   **Also** — [OSTEP — Multi-level feedback queue](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched-mlfq.pdf), [RT mutexes](https://docs.kernel.org/locking/rt-mutex-design.html), [OSTEP · cpu-sched-mlfq](https://github.com/remzi-arpacidusseau/ostep-homework)

3. **Wakeup latency and preemption**

   Becoming runnable does not mean a task immediately executes. Measure the interval between these events.  
   **Book** — *Linux Kernel Development* · Ch. 4, p. 58 · wait queues · Ch. 4, pp. 62–63  
   **Also** — [Linux — Real-time preemption](https://docs.kernel.org/core-api/real-time/index.html), [perf-sched(1)](https://man7.org/linux/man-pages/man1/perf-sched.1.html), [sched(7)](https://man7.org/linux/man-pages/man7/sched.7.html)

4. **Simulator assumptions and Linux scheduling policy**

   Compare the model’s priority queues with Linux eligibility and virtual deadlines when interpreting differences.  
   **Book background** — *Linux Kernel Development* · Ch. 4, pp. 48–52 · CFS  
   **Also** — [EEVDF](https://docs.kernel.org/scheduler/sched-eevdf.html)

5. **Linux scheduler wakeup and context switch paths**

   Locate the wakeup path and the point where the Linux scheduler actually switches tasks. Follow a scheduling class operation from its declaration to a concrete implementation in your source tree. Compare the class table with the replacement policy interface in 06e. They need not be the same event.  
   **Book background** — *Linux Kernel Development* · Ch. 4, p. 58 · wait queues · Ch. 4, pp. 62–63  
   **Also** — [Linux — Scheduler source](https://github.com/torvalds/linux/blob/master/kernel/sched/core.c) · [Linux · kernel/sched/sched.h](https://raw.githubusercontent.com/torvalds/linux/master/kernel/sched/sched.h) · [Linux · kernel/sched/fair.c](https://raw.githubusercontent.com/torvalds/linux/master/kernel/sched/fair.c)

**Scope** — One CPU and a reproducible input file. Use one contested lock for the extension. Explain where the model differs from Linux.

[Project 10](#10%20%C2%B7%20CPU%20scheduling%20policy%20simulator) · [All projects](#Projects)

---

<a id="project-xv6" data-legacy="18"></a>

## 11 · Process monitoring and scheduling in xv6

**Path** — OS and Kernels

**Environment** — QEMU · RISC-V  
**Builds on** — [04](#04%20%C2%B7%20Unix%20shell%20with%20pipelines%20and%20job%20control) · [06](#06%20%C2%B7%20Virtual%20memory%20and%20page%20replacement%20simulator) · [10](#10%20%C2%B7%20CPU%20scheduling%20policy%20simulator)

xv6 is a small teaching operating system. Change its kernel to report when processes are ready to run, actually running or asleep waiting for an event.

**First pass** — Make one real system call and trace a context switch before attempting a Linux driver.

- [11a · Trace xv6 boot and shell startup in QEMU](#11a%20%C2%B7%20Trace%20xv6%20boot%20and%20shell%20startup%20in%20QEMU)
- [11b · Add a per-process system call counter to xv6](#11b%20%C2%B7%20Add%20a%20per-process%20system%20call%20counter%20to%20xv6)
- [11c · Map a read-only process ID page into xv6 user space](#11c%20%C2%B7%20Map%20a%20read-only%20process%20ID%20page%20into%20xv6%20user%20space)
- [11d · Implement weighted CPU scheduling in xv6](#11d%20%C2%B7%20Implement%20weighted%20CPU%20scheduling%20in%20xv6)
- [11e · Trace pipe blocking and wakeups in xv6](#11e%20%C2%B7%20Trace%20pipe%20blocking%20and%20wakeups%20in%20xv6)
- [11f · Inspect Linux namespaces and cgroup resource limits · Optional](#11f%20%C2%B7%20Inspect%20Linux%20namespaces%20and%20cgroup%20resource%20limits%20%C2%B7%20Optional)
- **[11 final · Monitor process dispatches and sleeps under two xv6 schedulers](#11%20final%20%C2%B7%20Monitor%20process%20dispatches%20and%20sleeps%20under%20two%20xv6%20schedulers)**

**Read and investigate** — Stop at a context switch in the [xv6 scheduler](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/proc.c). Use the process state and saved registers to explain why a pipe reader is asleep. Compare the scheduling decision with 10a before changing policy.

[Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions)

---

<a id="build-xv6-follow-xv6-from-boot-to-the-shell" data-legacy="18a"></a>

### 11a · Trace xv6 boot and shell startup in QEMU

**Platform** — Linux VM running QEMU RISC-V · xv6 C and assembly

#### Description

Build and start xv6 in QEMU, a program that simulates a computer. Add a few messages showing when the processor starts, when the first user process is created and when the shell becomes usable.

#### Expected behavior

The console shows a processor starting, the first process being prepared and finally a shell prompt.

#### Concepts to learn

1. **RISC-V machine emulation with QEMU**

   QEMU supplies a virtual processor and devices. The guest kernel sees those devices. The compiler targeting RISC-V produces the instructions for the guest even on a different host processor.  
   **Book background** — [*xv6* · §2.2, p. 22](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=22) · [§2.6, p. 28](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=28)  
   **Also** — [MIT · xv6 source and build notes](https://github.com/mit-pdos/xv6-riscv)

2. **Kernel initialization and the first user process**

   Separate the first kernel execution from the creation of a user process and the later launch of the shell.  
   **Book** — [*xv6* · §2.6, p. 28](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=28)  
   **Also** — [MIT 6.1810 — Operating System Engineering](https://pdos.csail.mit.edu/6.1810/)

3. **User and kernel privilege transitions**

   A register holds a small piece of processor state. The stack pointer identifies the current stack position, and the program counter identifies the instruction being executed. Follow the initial stack setup and the switch into supervisor mode, where the kernel can manage memory and handle traps. These registers belong to RISC-V, even on an ARM host.  
   **Book** — [*xv6* · §2.2, p. 22](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=22) · [§4.1, p. 44](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=44)  
   **Also** — [xv6 — start.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/start.c)

4. **Memory, trap and scheduler initialization order**

   Initialization order matters because scheduling a process requires the memory, trap and process subsystems to be ready.  
   **Book** — [*xv6* · §2.6, p. 28](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=28) · [§8.5, p. 79](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=79)  
   **Also** — [xv6 · main.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/main.c)

**Scope** — Use the RISC-V edition with one virtual CPU. Keep an unchanged copy for comparison.

[Project 11](#11%20%C2%B7%20Process%20monitoring%20and%20scheduling%20in%20xv6) · [All projects](#Projects)

---

<a id="build-xv6-add-a-system-call-that-counts-calls" data-legacy="18b"></a>

### 11b · Add a per-process system call counter to xv6

**Platform** — Linux VM running QEMU RISC-V · xv6 C and assembly

#### Description

Let an xv6 program ask the kernel how many system calls it has made. Add a small user program that prints the count, makes another call and checks the count again. Compare a parent with its child after `fork`. Trace the new number from the user stub to the array of function pointers. Confirm that an unused number follows the kernel’s unknown-call path.

#### Expected behavior

Exclude the query itself. Two queries around a single `getpid` call should differ by one. In a separate run compare the parent’s count with the child’s first reading after `fork`.

#### Concepts to learn

1. **User-space system call stubs in xv6**

   A stub is a small function that places the call number and arguments where the kernel expects them. In xv6, the public function declaration, generated assembly and kernel dispatcher must all agree on the call.  
   **Book** — [*xv6* · §4.3, p. 47](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=47)  
   **Also** — [xv6 — usys.pl](https://github.com/mit-pdos/xv6-riscv/blob/riscv/user/usys.pl)

2. **Trap entry and return**

   A trap saves user execution state, transfers control to the kernel and eventually resumes the caller.  
   **Book** — [*xv6* · §§4.1–4.2, p. 44](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=44)  
   **Also** — [xv6 · trap.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/trap.c)

3. **System call arguments and dispatch**

   The dispatch table connects an incoming number to the implementation. Each designated array initializer names a system call number and supplies a handler of the common type. Check the index and whether the slot contains a function before calling it. Return values pass back through saved register state.  
   **Books** — [*Beej’s Guide to C* · §6.3](https://beej.us/guide/bgc/html/split/arrays.html#array-initializers) · [*Beej’s Guide to C* · §23.7](https://beej.us/guide/bgc/html/split/pointers-iii-pointers-to-pointers-and-more.html#pointers-to-functions) · [*xv6* · §§4.3–4.4, p. 47](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=47)  
   **Also** — [xv6 · syscall.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/syscall.c)

4. **Counter initialization and process lifetime**

   Initialize the counter on process allocation and account for reused process slots as well as fork.  
   **Book** — [*xv6* · §2.5, p. 26](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=26) · [§9.4, p. 85](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=85)  
   **Also** — [xv6 · proc.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/proc.c)

**Scope** — One integer per process. Initialize each new child’s counter to zero. Take measurements before printing them, since printing can make additional system calls.

[Project 11](#11%20%C2%B7%20Process%20monitoring%20and%20scheduling%20in%20xv6) · [All projects](#Projects)

---

<a id="build-xv6-share-a-read-only-process-identifier" data-legacy="18c"></a>

### 11c · Map a read-only process ID page into xv6 user space

**Platform** — Linux VM running QEMU RISC-V · xv6 C and assembly

#### Description

Map a page into each process so the process can read its own identifier (PID) without calling the kernel. Compare it with `getpid`. Try writing to the page in a disposable child process.

#### Expected behavior

The page and `getpid` agree for the child. A write should trigger a protection fault without ending the parent.

#### Concepts to learn

1. **User page mappings and read-only permissions**

   Page-table flags determine whether user code can read, write or execute through a mapping.  
   **Book** — [*xv6* · §§3.1–3.3, p. 31](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=31)  
   **Also** — [xv6 · vm.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/vm.c)

2. **Page allocation and cleanup across `fork`**

   A private page needs a defined owner across allocation, child creation, exec, exit and failed setup.  
   **Book** — [*xv6* · §§3.4–3.6, p. 37](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=37) · [§5.3, p. 53](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=53)  
   **Also** — [xv6 · proc.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/proc.c)

3. **Cached address translation invalidation**

   Changing a page-table entry does not necessarily remove a translation cached on a CPU. Study where xv6 synchronizes address-space changes.  
   **Books** — [*xv6* · §3.2, p. 34](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=34) · [*OSTEP* · §19.5](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-tlbs.pdf#page=9)  
   **Also** — [xv6 · riscv.h](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/riscv.h)

4. **Page protection faults**

   A prohibited write traps into the kernel. Observe the outcome in a disposable child process.  
   **Book** — [*xv6* · §§5.1–5.2, p. 51](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=51) · [§5.3, p. 53](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=53)  
   **Also** — [xv6 · trap.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/trap.c)

**Scope** — One immutable value per page. Release the page on process exit and handle creation failures.

[Project 11](#11%20%C2%B7%20Process%20monitoring%20and%20scheduling%20in%20xv6) · [All projects](#Projects)

---

<a id="build-xv6-give-processes-different-shares-of-cpu-time" data-legacy="18d"></a>

### 11d · Implement weighted CPU scheduling in xv6

**Platform** — Linux VM running QEMU RISC-V · xv6 C and assembly

#### Description

Change the xv6 scheduler so two compute tasks receive different shares according to assigned weights. Measure useful work and how often each task is chosen, called its dispatch count. Compare with unchanged xv6.

#### Expected behavior

With weights 1 and 2, the second continuously ready task should receive about twice the CPU time over a long run. Count work separately from dispatches.

#### Concepts to learn

1. **Runnable states and scheduler locks**

   The scheduler must coordinate process state and locking so a process cannot run on two CPUs at once.  
   **Book** — [*xv6* · §8.4, p. 77](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=77) · [§9.5, p. 86](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=86)  
   **Also** — [xv6 · proc.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/proc.c)

2. **Register saves and context switches**

   A kernel context switch saves the registers needed to resume execution. This differs from preserving a user trap frame.  
   **Book** — [*xv6* · §§8.2–8.3, p. 75](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=75)  
   **Also** — [xv6 · swtch.S](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/swtch.S)

3. **Timer interrupts and preemption**

   Follow the transition from a timer interrupt to yielding execution and returning to a runnable state.  
   **Book** — [*xv6* · §6.4, p. 59](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=59) · [§4.5, p. 48](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=48)  
   **Also** — [xv6 · trap.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/trap.c)

4. **CPU share and dispatch count measurements**

   Dispatch counts can favor jobs that quickly block. Compare completed work and response delay too.  
   **Book** — [*OSTEP* · §7.2](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched.pdf#page=2) · [§7.6](https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-sched.pdf#page=6)  
   **Also** — [sched(7)](https://man7.org/linux/man-pages/man7/sched.7.html)

**Scope** — One virtual CPU and fixed weights. Keep the original scheduler available.

[Project 11](#11%20%C2%B7%20Process%20monitoring%20and%20scheduling%20in%20xv6) · [All projects](#Projects)

---

<a id="build-xv6-observe-a-process-blocking-on-a-pipe" data-legacy="18e"></a>

### 11e · Trace pipe blocking and wakeups in xv6

**Platform** — Linux VM running QEMU RISC-V · xv6 C and assembly

#### Description

Run a writer and a deliberately slow reader inside xv6. Record the points where a task waits and where another task wakes it. Then let the reader exit early.

#### Expected behavior

A full pipe puts the writer to sleep. A read creates space and wakes it. Closing the last reader changes what happens to the next write.

#### Concepts to learn

1. **Blocking pipe reads and writes**

   Buffer capacity, remaining endpoint references and available bytes determine whether an operation waits, succeeds or fails.  
   **Book** — [*xv6* · §9.3, p. 84](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=84)  
   **Also** — [xv6 · pipe.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/pipe.c)

2. **Sleep and wakeup ordering**

   Observe how xv6 transfers lock protection while marking a process asleep. This closes the interval in which a wakeup could be lost.  
   **Book** — [*xv6* · §9.2, p. 83](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=83)  
   **Also** — [xv6 · proc.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/proc.c)

3. **Pipe endpoint ownership and closure**

   File references can outlive one descriptor. The last close must update pipe state and wake affected peers.  
   **Book** — [*xv6* · §§1.2–1.3, p. 13](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=13) · [§9.3, p. 84](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=84)  
   **Also** — [xv6 — file.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/file.c)

**Scope** — Start with ordinary xv6 pipes. Write more than the pipe can hold.

[Project 11](#11%20%C2%B7%20Process%20monitoring%20and%20scheduling%20in%20xv6) · [All projects](#Projects)

---

<a id="build-xv6-observe-process-isolation-and-resource-limits"></a>

### 11f · Inspect Linux namespaces and cgroup resource limits · Optional

**Platform** — Linux guest · C17 and cgroup v2

#### Description

Write a small reporter for your own process. Print its PID, effective user, namespace identifiers from `/proc/self/ns` and cgroup membership. Compare two runs of a bounded worker, first in a normal guest session and then in a preconfigured isolated environment with a private PID namespace and a CPU quota.

#### Expected behavior

The host view and worker view identify the same worker with different PID namespace contexts. Match its group to a CPU limit and compare accounting before and after a fixed amount of work. Report unavailable controllers or permissions explicitly.

#### Concepts to learn

1. **PID and mount namespaces**

   A namespace gives members their own view of a resource. Compare PID and mount namespaces with the credentials controlling permitted actions. A container still uses the running kernel. Relate that distinction to process creation in xv6.  
   **Book background** — *The Linux Programming Interface* · §9.08 · Displaying Process Credentials  
   **Also** — [namespaces(7)](https://man7.org/linux/man-pages/man7/namespaces.7.html) · [credentials(7)](https://man7.org/linux/man-pages/man7/credentials.7.html)

2. **Cgroup v2 CPU quotas and throttling**

   Control groups account for and limit resources. Locate the relevant cgroup v2 mount, read the applicable CPU quota and period, then compare usage and throttling counters. Ancestor limits can also apply.  
   **Book background** — *CS:APP* · §8.2 · Processes  
   **Also** — [Linux · cgroup v2](https://docs.kernel.org/admin-guide/cgroup-v2.html) · [cgroups(7)](https://man7.org/linux/man-pages/man7/cgroups.7.html)

3. **Linux capabilities and seccomp filters**

   Separate the work requiring setup privileges from the long-lived worker. Identify a file descriptor the worker should never inherit. Linux capabilities split some privileges into individual rights. A seccomp filter restricts system calls and is only one part of isolation.  
   **Book background** — *The Linux Programming Interface* · Ch. 39 · Capabilities  
   **Also** — [capabilities(7)](https://man7.org/linux/man-pages/man7/capabilities.7.html) · [seccomp(2)](https://man7.org/linux/man-pages/man2/seccomp.2.html)

**Scope** — Use a test VM and an existing unprivileged container runtime or instructor-provided guest. Inspect only your workers. No privileged container, runtime implementation or changes to the host. If isolation is unavailable, compare saved reports from two environments.

[Project 11](#11%20%C2%B7%20Process%20monitoring%20and%20scheduling%20in%20xv6) · [All projects](#Projects)

---

<a id="build-xv6-final" data-legacy="18final"></a>

### 11 final · Monitor process dispatches and sleeps under two xv6 schedulers

**Platform** — Linux VM running QEMU RISC-V · xv6 C and assembly

#### Description

Build `pwatch`. Start a compute task and a pipe reader. Have each send its PID, dispatch count and sleep count to a collector. Show how the statistics change under the original and weighted schedulers.

Compare one field in your xv6 report with its Linux equivalent. If you ran the isolation experiment, state whose PID namespace supplied each Linux identifier.

#### Expected behavior

A reader that starts before any data is available records a sleep. A task that stays ready can be dispatched many times without sleeping for input.

#### Concepts to learn

1. **Per-process counter lifetime**

   Initialize data before a process becomes runnable and define what a child inherits. A reused process slot must start with fresh counters.  
   **Book** — [*xv6* · §2.5, p. 26](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=26) · [§9.4, p. 85](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=85)  
   **Also** — [xv6 · main.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/main.c), [xv6 · proc.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/proc.c)

2. **Kernel interfaces for process statistics**

   An immutable identity and a changing set of counters need different consistency guarantees. Return a coherent sample to userspace.  
   **Book** — [*xv6* · §4.4, p. 48](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=48) · [§9.5, p. 86](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=86)  
   **Also** — [xv6 · vm.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/vm.c), [xv6 · syscall.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/syscall.c)

3. **Scheduler state transitions**

   Count a dispatch at the transition to running. Count a sleep where the task blocks, independently of how many wakeups arrive.  
   **Book** — [*xv6* · §8.4, p. 77](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=77) · [§9.2, p. 83](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=83)  
   **Also** — [xv6 · proc.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/proc.c)

4. **Collector shutdown and end of input**

   A collector needs a defined final writer and balanced closes to terminate at EOF. Count the monitoring work separately from the workload where practical.  
   **Book** — [*xv6* · §1.3, p. 16](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=16) · [§9.3, p. 84](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=84)  
   **Also** — [xv6 · pipe.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/pipe.c), [xv6 — file.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/file.c)

**Scope** — One virtual CPU, two measured tasks and a collector. Use the page from 11c for identity and extend the call from 11b for changing counters. Keep the reporting channel separate from the workload pipe.

[Project 11](#11%20%C2%B7%20Process%20monitoring%20and%20scheduling%20in%20xv6) · [All projects](#Projects)

---

<a id="project-tcp" data-legacy="12"></a>

## 12 · Multi-client TCP echo server with message framing

**Path** — Foundation

**Environment** — Linux · C17

**Builds on** — [02](#02%20%C2%B7%20C%20library%20for%20byte%20buffers%20and%20text%20parsing) · [07](#07%20%C2%B7%20Local%20publish-subscribe%20message%20broker)

Move from the local sockets in 07c to a TCP connection on the same computer. Build a server that listens for connections and a client that initiates one. First send a greeting, then handle multiple clients without letting a slow one block the others.

**First pass** — Reuse the buffer from 02 and the queue limits from 07. Practice backpressure by pausing reads when replies pile up. Save partial transfer tests for future servers.

- [12a · Connect a TCP client and server over loopback](#12a%20%C2%B7%20Connect%20a%20TCP%20client%20and%20server%20over%20loopback)
- [12b · Implement a single-client TCP echo server](#12b%20%C2%B7%20Implement%20a%20single-client%20TCP%20echo%20server)
- [12c · Encode length-prefixed messages in network byte order](#12c%20%C2%B7%20Encode%20length-prefixed%20messages%20in%20network%20byte%20order)
- [12d · Decode partial and consecutive length-prefixed frames](#12d%20%C2%B7%20Decode%20partial%20and%20consecutive%20length-prefixed%20frames)
- [12e · Upload a file over TCP and receive a reply after half-close](#12e%20%C2%B7%20Upload%20a%20file%20over%20TCP%20and%20receive%20a%20reply%20after%20half-close)
- [12f · Implement a nonblocking TCP relay with `poll` and backpressure](#12f%20%C2%B7%20Implement%20a%20nonblocking%20TCP%20relay%20with%20poll%20and%20backpressure)
- **[12 final · Multiplex framed TCP echo clients with `poll`](#12%20final%20%C2%B7%20Multiplex%20framed%20TCP%20echo%20clients%20with%20poll)**

**Read and investigate** — Follow a partial read in [Redis · networking.c](https://github.com/redis/redis/blob/unstable/src/networking.c). Split a header at every byte boundary. Compare the resulting message sequence with one complete write and save the smallest failing split.

[Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions)

---

<a id="build-tcp-send-a-greeting-over-tcp" data-legacy="12a"></a>

### 12a · Connect a TCP client and server over loopback

**Platform** — Linux · C17

#### Description

Write `hello-server` and `hello-client` using the Transmission Control Protocol (TCP). Use the loopback address, which sends traffic back to this computer. The server waits for one connection, sends a fixed greeting and closes it. The client prints everything it receives.

#### Expected behavior

In one terminal start `./hello-server 9000`. In another run `./hello-client 127.0.0.1 9000`. The second terminal prints `hello` and both programs exit.

#### Concepts to learn

1. **IP addresses, ports and loopback**

   An IP address identifies a network destination. A TCP port identifies a service at that address. The loopback address keeps the connection local, so both programs can run on the same computer.  
   **Books** — *The Linux Programming Interface* · §§58.4–58.6, p. 1184 · *Computer Networking* · §3.2  
   **Also** — [ip(7)](https://man7.org/linux/man-pages/man7/ip.7.html)

2. **TCP stream sockets**

   TCP provides an ordered stream of bytes between two endpoints. A socket gives your program a file descriptor through which it can talk to its endpoint.  
   **Books** — *The Linux Programming Interface* · §56.2, p. 1153 · *Computer Networking* · §2.7.2  
   **Also** — [socket(2)](https://man7.org/linux/man-pages/man2/socket.2.html)

3. **Listening, accepting and connecting**

   The server binds an address and listens. A client connects to that address. Accepting creates a new descriptor for the conversation and leaves the original listening socket available.  
   **Book** — *The Linux Programming Interface* · §56.3, p. 1153 · §§56.5.1–56.5.3, p. 1156  
   **Also** — [Beej · socket calls](https://beej.us/guide/bgnet/html/split/system-calls-or-bust.html)

4. **Stream transmission and shutdown**

   A send reports how many bytes were accepted. A receive can deliver only part of the greeting. For a nonempty receive request, zero marks an orderly end after all pending bytes arrive.  
   **Book** — *The Linux Programming Interface* · §§56.5.4–56.5.5, p. 1159 · §61.1, p. 1254  
   **Also** — [recv(2)](https://man7.org/linux/man-pages/man2/recv.2.html)

**Scope** — One IPv4 loopback connection. The server waits for a connection and sends a greeting. The client reads until the server closes the connection. Use blocking calls, which can wait for an operation to finish.

[Project 12](#12%20%C2%B7%20Multi-client%20TCP%20echo%20server%20with%20message%20framing) · [All projects](#Projects)

---

<a id="build-tcp-echo-bytes-back-to-one-client" data-legacy="12b"></a>

### 12b · Implement a single-client TCP echo server

**Platform** — Linux · C17

#### Description

Build an echo server that returns every byte it receives. Its companion client sends a small input and reads back exactly that many bytes. Compare the original and returned data. The server can accept another client after the first finishes.

#### Expected behavior

Send `red` and `blue` in two writes. The returned bytes spell `redblue` regardless of how many reads deliver them.

#### Concepts to learn

1. **Partial socket reads and writes**

   The number sent or received in one call depends on buffer space and timing. Keep a running count of progress so the first unsent byte becomes the start of the next attempt.  
   **Book** — *The Linux Programming Interface* · §61.1, p. 1254  
   **Also** — [send(2)](https://man7.org/linux/man-pages/man2/send.2.html)

2. **TCP byte streams and message boundaries**

   TCP preserves byte order but two writes can arrive in one read or many. A short read alone cannot tell the receiver that a complete application message has arrived.  
   **Books** — *Computer Networking* · §3.5.1 · *The Linux Programming Interface* · §56.5.4, p. 1159  
   **Also** — [tcp(7)](https://man7.org/linux/man-pages/man7/tcp.7.html)

3. **Connection lifetime and disconnects**

   Closing an accepted socket ends that conversation. Keeping the listening socket open lets another client connect without the server starting over.  
   **Book** — *The Linux Programming Interface* · §56.5.2, p. 1157 · §56.5.5, p. 1159  
   **Also** — [accept(2)](https://man7.org/linux/man-pages/man2/accept.2.html)

**Scope** — One connected client at a time. Use short inputs and a small receive buffer. No message boundaries yet.

[Project 12](#12%20%C2%B7%20Multi-client%20TCP%20echo%20server%20with%20message%20framing) · [All projects](#Projects)

---

<a id="build-tcp-add-a-length-to-each-message" data-legacy="12c"></a>

### 12c · Encode length-prefixed messages in network byte order

**Platform** — Linux · C17

#### Description

TCP sends a continuous sequence of bytes. To mark where a message ends, build an encoder that writes a four-byte length followed by that many data bytes. This complete unit is called a frame. Encode a payload of 256 bytes and confirm the header is `00 00 01 00`. Keep both this test and the empty frame as fixed examples for the decoder.

#### Expected behavior

The two letters `Hi` become `00 00 00 02 48 69` in hexadecimal. The length excludes its own four bytes.

#### Concepts to learn

1. **Network byte order and integer serialization**

   Write a multi-byte integer with its most significant byte first. That convention lets the sender and receiver agree on the value even if their processors store integers differently.  
   **Book** — *The Linux Programming Interface* · §59.2, p. 1198  
   **Also** — [byteorder(3)](https://man7.org/linux/man-pages/man3/byteorder.3.html)

2. **Structure padding and wire format**

   Compiler-inserted padding can put fields at different offsets. Specify each field independently of a C struct. Serialization converts values into an agreed sequence of bytes. Write exactly four octets for the length. A packed struct is compiler-specific and can still leave byte order and alignment problems.  
   **Books** — *The Linux Programming Interface* · §59.3, p. 1199 · *CS:APP* · §3.9.1, p. 265  
   **Also** — [C object model](https://en.cppreference.com/w/c/language/object.html)

3. **Length prefixes for TCP byte streams**

   TCP preserves byte order but does not preserve application writes. The length field defines where the receiver can end a message.  
   **Books** — *The Linux Programming Interface* · §56.5.4, p. 1159 · *Computer Networking* · §3.5.1  
   **Also** — [RFC 9293 §3.7](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.7), [send(2)](https://man7.org/linux/man-pages/man2/send.2.html)

**Scope** — A file or standard input, no sockets. Accept lengths from 0 through 65,536 and put the most significant byte first.

[Project 12](#12%20%C2%B7%20Multi-client%20TCP%20echo%20server%20with%20message%20framing) · [All projects](#Projects)

---

<a id="build-tcp-read-messages-that-arrive-in-pieces" data-legacy="12d"></a>

### 12d · Decode partial and consecutive length-prefixed frames

**Platform** — Linux · C17

#### Description

Write a decoder that accepts a few bytes at a time and emits each complete frame. Keep partial headers and unfinished messages between calls. Report input ending in the middle of a frame. Apply the 65,536-byte limit from 12c. After validating the length, store each message in one allocation containing a length and a trailing byte array. Transfer each complete message to a callback that stores it for later use. Keep the first message alive while decoding the next. Print both payloads in order and release them.

#### Expected behavior

Feed `00 00`, then `00 02 48`, then `69`. Only the third piece completes `Hi`.

#### Concepts to learn

1. **Partial headers and frame boundaries**

   Track how many header and payload bytes remain independently of each input slice.  
   **Book** — *The Linux Programming Interface* · §61.1, p. 1254 · §59.3, p. 1199  
   **Also** — [Beej — Network programming, chapter 7](https://beej.us/guide/bgnet/html/split/slightly-advanced-techniques.html), [Kerrisk · read_line_buf.c](https://man7.org/tlpi/code/online/dist/sockets/read_line_buf.c.html), [RFC 9293 §3.7](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.7)

2. **Frame length validation and arithmetic overflow**

   Validate the declared length and any extra storage before combining it with offsets and buffer capacity.  
   **Book** — *CS:APP* · §2.3.1, p. 84 · §2.3.4, p. 96  
   **Also** — [GCC builtins](https://gcc.gnu.org/onlinedocs/gcc/Integer-Overflow-Builtins.html)

3. **Payload buffer ownership**

   The decoder owns an incomplete frame. On completion the callback takes ownership, even for a zero-length message. Release partial storage on a truncated input or error. Free each delivered frame only after the last consumer has finished.  
   **Book** — *C Interfaces and Implementations* · §2.4, p. 24  
   **Also** — [C object model](https://en.cppreference.com/w/c/language/object.html)

4. **Malformed inputs and parser fuzzing**

   Fuzzing means feeding a parser many generated or changed inputs and checking that it handles them safely. Try it on the small in-memory decoder and save a short input that demonstrates any failure.  
   **Book** — [*The Fuzzing Book* · Fuzzing → A Simple Fuzzer](https://www.fuzzingbook.org/html/Fuzzer.html)  
   **Also** — [libFuzzer](https://llvm.org/docs/LibFuzzer.html)

5. **Flexible array members for variable-size payloads**

   A flexible array member is an unsized array at the end of a struct with earlier named fields. `sizeof` covers the fixed part including any padding. Check for overflow before adding the payload length. Copying the struct by assignment does not copy a variable-length payload. Test the empty case without accessing the trailing array.  
   **Book** — [*Beej’s Guide to C* · §20.4](https://beej.us/guide/bgc/html/split/structs-ii-more-fun-with-structs.html#flexible-array-members)  
   **Also** — [C11 draft · §6.7.2.1 ¶18](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf), [Structs and flexible arrays](https://en.cppreference.com/w/c/language/struct.html)

6. **Unaligned header reads and safe integer decoding**

   Start a frame one byte into a larger test buffer. A four-byte header may begin at an address unsuitable for an integer. Assemble the value from unsigned bytes or copy it to an aligned `uint32_t` and convert from network order. A cast to an integer pointer can violate alignment and effective type rules.  
   **Book** — *Modern C* · §§12.5–12.7  
   **Also** — [Linux · unaligned access](https://docs.kernel.org/core-api/unaligned-memory-access.html), [byteorder(3)](https://man7.org/linux/man-pages/man3/byteorder.3.html)

**Scope** — Use fixed examples in memory. Also try two frames in one call and a length larger than the limit.

[Project 12](#12%20%C2%B7%20Multi-client%20TCP%20echo%20server%20with%20message%20framing) · [All projects](#Projects)

---

<a id="build-tcp-transfer-a-file-and-receive-a-receipt" data-legacy="12e"></a>

### 12e · Upload a file over TCP and receive a reply after half-close

**Platform** — Linux · C17

#### Description

Write a sender that accepts a hostname and uploads a file to a local receiver. Finish sending while keeping the connection open for a receipt. Capture one transfer to compare program writes with the packets TCP sends.

#### Expected behavior

The sender uploads 700 bytes and closes only its sending side. The receiver reports `received 700` over the same connection.

#### Concepts to learn

1. **Hostname resolution with `getaddrinfo`**

   `getaddrinfo` converts a host and service name into possible socket addresses. More than one may be available. A local name can have both an IPv4 and an IPv6 result.  
   **Book** — *The Linux Programming Interface* · §59.10.1, p. 1213  
   **Also** — [getaddrinfo(3)](https://man7.org/linux/man-pages/man3/getaddrinfo.3.html)

2. **Short socket writes and retry offsets**

   A positive result reports bytes accepted locally. The unwritten suffix still belongs to the caller.  
   **Book** — *The Linux Programming Interface* · §61.1, p. 1254  
   **Also** — [send(2)](https://man7.org/linux/man-pages/man2/send.2.html)

3. **Stream EOF and error detection**

   A zero return from a nonempty stream read indicates orderly end of input. It is different from temporarily unavailable data.  
   **Book** — *The Linux Programming Interface* · §56.5.5, p. 1159 · §61.6.5, p. 1272  
   **Also** — [recv(2)](https://man7.org/linux/man-pages/man2/recv.2.html)

4. **TCP half-close for request and reply**

   Closing only the writing direction allows replies to continue arriving on the same connection.  
   **Book** — *The Linux Programming Interface* · §61.2, p. 1256 · §61.6.6, p. 1273  
   **Also** — [shutdown(2)](https://man7.org/linux/man-pages/man2/shutdown.2.html)

5. **Listening and accepted socket lifetimes**

   The listening socket accepts new connections. Each accepted socket has its own stream and can finish independently.  
   **Book** — *The Linux Programming Interface* · §§56.5.1–56.5.5, p. 1156  
   **Also** — [Beej — Client and server basics](https://beej.us/guide/bgnet/html/split/client-server-background.html)

6. **TCP segments and application I/O boundaries**

   Use one Wireshark capture to relate stream positions to application reads and writes. A TCP segment need not correspond to one call.  
   **Books** — *Computer Networking* · §3.5.2 · *The Linux Programming Interface* · §61.8, p. 1276  
   **Also** — [Wireshark Guide](https://www.wireshark.org/docs/wsug_html_chunked/), [RFC 9293 §3.7](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.7)

**Scope** — One file per connection. Start on IPv4 loopback. Try IPv6 loopback if available. A packet trace is optional.

[Project 12](#12%20%C2%B7%20Multi-client%20TCP%20echo%20server%20with%20message%20framing) · [All projects](#Projects)

---

<a id="build-tcp-keep-several-connections-moving" data-legacy="12f"></a>

### 12f · Implement a nonblocking TCP relay with `poll` and backpressure

**Platform** — Linux · C17

#### Description

Build a relay that forwards bytes from several senders to a slow reader. Use `poll` to see which sockets can make progress. Limit queued bytes and pause incoming reads when the reader falls behind. This is backpressure.

#### Expected behavior

Pause reading at 64 KiB queued and resume below 32 KiB. If a connection stops making progress for too long, close it.

#### Concepts to learn

1. **Accept loops and socket flags**

   Check how nonblocking mode is set on accepted sockets. A listener's status flags need not carry over.  
   **Book** — *The Linux Programming Interface* · §56.5.2, p. 1157 · §61.11, p. 1281  
   **Also** — [accept(2)](https://man7.org/linux/man-pages/man2/accept.2.html)

2. **I/O readiness and `poll` timeouts**

   Readiness means an operation may make progress now. A hangup can arrive together with the last readable bytes. Process those bytes before treating the connection as finished.  
   **Book** — *The Linux Programming Interface* · §§63.2.2–63.2.3, p. 1337  
   **Also** — [poll(2)](https://man7.org/linux/man-pages/man2/poll.2.html), [Kerrisk · poll_pipes.c](https://man7.org/tlpi/code/online/dist/altio/poll_pipes.c.html)

3. **Nonblocking socket operations**

   Readiness can change before an operation runs. A would-block result returns control to the loop.  
   **Book** — *The Linux Programming Interface* · §5.9, p. 103 · §5.3, p. 93  
   **Also** — [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)

4. **Output buffering and partial write offsets**

   When a socket accepts only the beginning of a reply, save the rest and its position. Ask for a writable notification only while there is something to send. Otherwise the loop can wake continuously and waste processor time.  
   **Book** — *The Linux Programming Interface* · §61.1, p. 1254 · §63.2.3, p. 1341  
   **Also** — [send(2)](https://man7.org/linux/man-pages/man2/send.2.html)

5. **Socket buffers and TCP flow control**

   A full TCP receive window limits peer transmission. It cannot bound a separate application queue that keeps accepting data.  
   **Books** — *Computer Networking* · §3.5.5 · *Systems Performance* · §10.3.6, p. 507  
   **Also** — [tcp(7)](https://man7.org/linux/man-pages/man7/tcp.7.html)

6. **Idle connection deadlines**

   An absolute deadline lets the loop recompute its remaining wait after a signal or unrelated event.  
   **Book** — *The Linux Programming Interface* · §23.5.1, p. 491 · §63.2.2, p. 1337  
   **Also** — [clock_gettime(2)](https://man7.org/linux/man-pages/man2/clock_gettime.2.html)

**Scope** — One thread. Use nonblocking sockets so an unavailable operation returns control to the program. Relay raw bytes.

[Project 12](#12%20%C2%B7%20Multi-client%20TCP%20echo%20server%20with%20message%20framing) · [All projects](#Projects)

---

<a id="build-tcp-final" data-legacy="12final"></a>

### 12 final · Multiplex framed TCP echo clients with `poll`

**Platform** — Linux · C17

#### Description

Extract the buffer and decoder as reusable components. Build a server that reads and echoes complete frames on several connections. Track partially received messages and unsent replies separately for each client. Test with a fast sender, a sender splitting a header across writes and a client that stops reading. Give the decoder callback the connection as its context. Transfer each complete frame to that connection’s output queue. Reclaim it after the last byte is sent or the connection is discarded.

Swap saved traces with another implementation or check out a previous revision. Reproduce a partial-write regression from a fixed input, isolate the failing boundary and prepare a small diff with one new regression test. If no defect reproduces, document the invariant and add the missing test.

#### Expected behavior

While one client stalls, another still receives its `Hi` frame. When a sender closes its sending side, finish replies already accepted.

#### Concepts to learn

1. **Per-connection frame decoder state**

   Each client has independent partial headers and bodies. A readable event may yield several messages or less than one header.  
   **Book** — *The Linux Programming Interface* · §61.1, p. 1254 · §59.3, p. 1199  
   **Also** — [RFC 9293 §3.7](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.7), [Beej — Network programming, chapter 7](https://beej.us/guide/bgnet/html/split/slightly-advanced-techniques.html)

2. **Partial writes and output queue progress**

   Track the unsent suffix of each response and monitor write readiness only while data remains.  
   **Book** — *The Linux Programming Interface* · §61.1, p. 1254 · §63.2.3, p. 1341  
   **Also** — [send(2)](https://man7.org/linux/man-pages/man2/send.2.html), [poll(2)](https://man7.org/linux/man-pages/man2/poll.2.html)

3. **Client fairness and backpressure**

   Bound individual queues and total buffered data. A deadline protects capacity when a peer makes no progress.  
   **Books** — *Computer Networking* · §3.5.5 · [*Site Reliability Engineering* · Ch. 22 · Queue Management](https://sre.google/sre-book/addressing-cascading-failures/)  
   **Also** — [tcp(7)](https://man7.org/linux/man-pages/man7/tcp.7.html), [clock_gettime(2)](https://man7.org/linux/man-pages/man2/clock_gettime.2.html)

4. **Connection shutdown and pending output**

   An inbound EOF can coexist with outbound work. Compare stream bytes and queued responses before releasing the connection.  
   **Book** — *The Linux Programming Interface* · §§61.6.5–61.6.7, p. 1272  
   **Also** — [shutdown(2)](https://man7.org/linux/man-pages/man2/shutdown.2.html), [Wireshark Guide](https://www.wireshark.org/docs/wsug_html_chunked/)

**Scope** — Loopback, one thread, `poll` and fixed queue limits. Include a test client and treat message contents as arbitrary bytes.

[Project 12](#12%20%C2%B7%20Multi-client%20TCP%20echo%20server%20with%20message%20framing) · [All projects](#Projects)

---

<a id="project-monitor" data-legacy="20"></a>

## 13 · Linux process, TCP and scheduler monitor

**Path** — Networking / Systems Performance

**Environment** — Linux  
**Builds on** — [09](#09%20%C2%B7%20Parallel%20file%20search%20engine%20in%20C%2B%2B) · [12](#12%20%C2%B7%20Multi-client%20TCP%20echo%20server%20with%20message%20framing)

Build a display for one network service. Compare a program that chooses to stop reading with a program that is ready but waiting for processor time.

**First pass** — A runnable thread is ready to execute but may be waiting for a CPU. Measure that wait with the TCP service and a saved trace if needed. Use 13d and 13e for networking or kernel work.

- [13a · Sample Linux process CPU, memory and context switches](#13a%20%C2%B7%20Sample%20Linux%20process%20CPU%2C%20memory%20and%20context%20switches)
- [13b · Measure TCP socket queues under receiver load](#13b%20%C2%B7%20Measure%20TCP%20socket%20queues%20under%20receiver%20load)
- [13c · Trace scheduler wakeups and build a latency histogram](#13c%20%C2%B7%20Trace%20scheduler%20wakeups%20and%20build%20a%20latency%20histogram)
- [13d · Simulate network receive interrupts and NAPI polling · Optional](#13d%20%C2%B7%20Simulate%20network%20receive%20interrupts%20and%20NAPI%20polling%20%C2%B7%20Optional)
- [13e · Trace Linux network interrupts, softirqs and NAPI · Optional](#13e%20%C2%B7%20Trace%20Linux%20network%20interrupts%2C%20softirqs%20and%20NAPI%20%C2%B7%20Optional)
- [13f · Compare insertion sort, merge sort and quicksort on scheduler traces](#13f%20%C2%B7%20Compare%20insertion%20sort%2C%20merge%20sort%20and%20quicksort%20on%20scheduler%20traces)
- **[13 final · Correlate process samples, TCP queues and scheduler latency](#13%20final%20%C2%B7%20Correlate%20process%20samples%2C%20TCP%20queues%20and%20scheduler%20latency)**

**Read and investigate** — Use the stalled connection from 12 or N03. Compare a CPU profile with a scheduler trace. Estimate how much delay a CPU-only profile misses. Provide the raw counts alongside a flame graph if you use one.

[Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions)

---

<a id="build-monitor-measure-one-process-over-time" data-legacy="20a"></a>

### 13a · Sample Linux process CPU, memory and context switches

**Platform** — Linux · C++20 and Linux tracing

#### Description

Read the CPU time, memory use and context-switch counters for a process twice. A context switch occurs when the processor changes which task is running. Display changes between samples and handle the process exiting.

#### Expected behavior

An increase of 50 ms of CPU time over 200 ms represents one quarter of one CPU during the interval.

#### Concepts to learn

1. **Process identity and PID reuse**

   A recycled PID can refer to a new process. Compare start times and handle command names containing spaces.  
   **Books** — *The Linux Programming Interface* · §6.2, p. 114 · *Systems Performance* · §4.3.1, p. 140  
   **Also** — [proc_pid_stat(5)](https://man7.org/linux/man-pages/man5/proc_pid_stat.5.html)

2. **CPU tick conversion and resident memory accounting**

   Distinguish resident memory from virtual size and convert tick counters using the system's clock tick rate.  
   **Books** — *The Linux Programming Interface* · §36.1, p. 753 · *Systems Performance* · §6.6.7, p. 262  
   **Also** — [proc_pid_status(5)](https://man7.org/linux/man-pages/man5/proc_pid_status.5.html), [sysconf(3)](https://man7.org/linux/man-pages/man3/sysconf.3.html)

3. **Sampling intervals and counter deltas**

   Subtract cumulative values across actual elapsed time. State whether CPU percentage is per logical CPU or for the whole guest.  
   **Books** — *The Linux Programming Interface* · §23.5.1, p. 491 · *Systems Performance* · §2.5.11, p. 54  
   **Also** — [clock_gettime(2)](https://man7.org/linux/man-pages/man2/clock_gettime.2.html)

4. **Optional · NUMA placement and CPU locality**

   Non-uniform memory access means a CPU can reach some memory faster than other memory. On a multi-node system compare the process’s memory placement with its CPU affinity. A single-node guest cannot establish a remote-memory cost.  
   **Book background** — *Systems Performance* · Ch. 7 · Memory  
   **Also** — [numa(7)](https://man7.org/linux/man-pages/man7/numa.7.html), [Linux · NUMA memory policy](https://docs.kernel.org/admin-guide/mm/numa_memory_policy.html)

**Scope** — One process identified by PID and start time. Use a steady clock and text output.

[Project 13](#13%20%C2%B7%20Linux%20process%2C%20TCP%20and%20scheduler%20monitor) · [All projects](#Projects)

---

<a id="build-monitor-watch-data-waiting-in-a-socket" data-legacy="20b"></a>

### 13b · Measure TCP socket queues under receiver load

**Platform** — Linux · C++20 and Linux tracing

#### Description

Sample the amount of data waiting to be sent or read on one established TCP connection. Compare a receiver that sleeps with one competing for CPU time. Observe where bytes accumulate first.

#### Expected behavior

Stop the receiver from reading for a moment. Look for unread bytes on its side and see whether the sender also begins queuing data.

#### Concepts to learn

1. **TCP send and receive queue depths**

   Interpret send and receive queues according to socket state. Kernel-owned bytes and application-owned bytes require different counters.  
   **Book** — *Systems Performance* · §10.6.1, p. 534 · §10.3.6, p. 507  
   **Also** — [ss(8)](https://man7.org/linux/man-pages/man8/ss.8.html)

2. **CPU affinity and socket queue depth**

   Affinity limits where a worker can execute. Compare placement changes with queue depth before blaming the transport.  
   **Book** — *Systems Performance* · §6.5.10, p. 253  
   **Also** — [sched_setaffinity(2)](https://man7.org/linux/man-pages/man2/sched_setaffinity.2.html)

3. **TCP receive processing and buffering**

   Follow the Linux socket layer to TCP receive. A sleeping application may have bytes already waiting in a socket queue.  
   **Book** — *Systems Performance* · §10.4.3, p. 517  
   **Also** — [Linux · socket.c](https://github.com/torvalds/linux/blob/master/net/socket.c), [Linux · tcp.c](https://github.com/torvalds/linux/blob/master/net/ipv4/tcp.c)

**Scope** — One known local connection. Show application queues separately from kernel socket queues.

[Project 13](#13%20%C2%B7%20Linux%20process%2C%20TCP%20and%20scheduler%20monitor) · [All projects](#Projects)

---

<a id="build-monitor-measure-time-from-wakeup-to-execution" data-legacy="20c"></a>

### 13c · Trace scheduler wakeups and build a latency histogram

**Platform** — Linux · C++20 and Linux tracing

#### Description

Collect events recording when a thread becomes ready and when it actually runs. Pair them by thread identifier. Group delays into ranges and count events you could not pair.

#### Expected behavior

A wakeup at 11 ms followed by execution at 14 ms gives a 3 ms wait. A wakeup with no recorded start remains unmatched.

#### Concepts to learn

1. **Scheduler events and execution traces**

   A trace is a time-ordered record of selected events. A tracepoint is a named place in the kernel that can record one event. Comparing wakeup and switch events reveals time spent ready but waiting.  
   **Book** — *Systems Performance* · §4.3.5, p. 146 · §14.5, p. 717  
   **Also** — [Linux · event tracing](https://docs.kernel.org/trace/events.html)

2. **Tracepoint selection and filtering**

   Discover the actual event fields exposed by the guest before filtering by thread and event type.  
   **Book** — *Systems Performance* · §14.5, p. 717 · §4.3.5, p. 146  
   **Also** — [Event tracing](https://docs.kernel.org/trace/events.html)

3. **Trace clocks and buffer limits**

   Choose comparable timestamps and detect lost records before interpreting a gap as latency.  
   **Book** — *Systems Performance* · §14.4.3, p. 716  
   **Also** — [Linux — ftrace](https://docs.kernel.org/trace/ftrace.html)

4. **Latency histograms and bucket sizes**

   A histogram counts observations in ranges. For delays of 1, 2 and 8 milliseconds, the range below 5 ms gets two observations and the next range gets one. Count events missing their partner separately.  
   **Book** — *Systems Performance* · §14.10, p. 727 · §15.2, p. 761  
   **Also** — [bpftrace docs](https://bpftrace.org/docs/), [Linux — ftrace](https://docs.kernel.org/trace/ftrace.html)

5. **Cross-CPU event ordering**

   Sort a saved two-CPU trace by timestamp. Retain original per-CPU order on ties. Compare a full comparison sort with merging two already ordered streams. Flag cross-CPU ties whose order the clock cannot resolve.  
   **Book** — [*Open Data Structures* · §11.1](https://opendatastructures.org/ods-cpp/11_Sorting_Algorithms.html)  
   **Also** — [Stable sorting](https://en.cppreference.com/w/cpp/algorithm/stable_sort.html)

6. **Optional · event tracing with eBPF**

   Compare a saved scheduler trace with a short bpftrace count of the same event on a test guest. An eBPF program can aggregate observations in the kernel. Match scope and time window, and account for missing events before comparing totals. A saved trace is sufficient.  
   **Book background** — *Systems Performance* · Ch. 6 · CPUs  
   **Also** — [Linux · BPF documentation](https://docs.kernel.org/bpf/) · [bpftrace documentation](https://bpftrace.org/docs/)

**Scope** — Use a short local trace. A saved event file works if live tracing is unavailable.

[Project 13](#13%20%C2%B7%20Linux%20process%2C%20TCP%20and%20scheduler%20monitor) · [All projects](#Projects)

---

<a id="build-monitor-simulate-a-network-card-receiving-a-burst" data-legacy="20d"></a>

### 13d · Simulate network receive interrupts and NAPI polling · Optional

**Platform** — Linux · C++20 and Linux tracing

#### Description

Model a network interface card (NIC) receiving packets into a ring of records that identify buffers. Simulate the driver checking for work with a fixed packet limit per pass. Count notifications, checks and packets left over. Track which side owns each buffer. Flag an attempted reuse before the simulated device hands it back.

Compare a notification for every arrival with one notification followed by budgeted polls. Run with ten arrivals before the first poll, eight available descriptors and a budget of four. Track attempted arrivals, accepted packets, drops and buffer returns separately.

#### Expected behavior

A burst of ten packets with room for all ten and a budget of four needs three passes. Six remain after the first pass.

With eight empty slots and no draining during arrival, eight packets fit and two are dropped. Two full batches process eight packets. If the model needs an empty check to confirm completion, count that poll separately.

#### Concepts to learn

1. **Network interrupts and NAPI polling**

   An interrupt alerts a processor to an event. Linux’s NAPI mechanism lets a network driver switch to checking for a batch of packets. A budget limits how much it processes in one pass.  
   **Book** — [*Kernel Module Guide* · §28.3](https://sysprog21.github.io/lkmpg/)  
   **Also** — [Linux — NAPI](https://docs.kernel.org/networking/napi.html)

2. **Direct memory access (DMA)**

   Direct memory access (DMA) lets a device transfer data to or from memory. The device may use different addresses from the CPU. Track when each side can read, change or reuse a buffer.  
   **Books** — [*Linux Device Drivers* · §15.4.1](https://lwn.net/images/pdf/LDD3/ch15.pdf) · [*OSTEP* · §36.5](https://pages.cs.wisc.edu/~remzi/OSTEP/file-devices.pdf#page=6)  
   **Also** — [DMA guide](https://docs.kernel.org/core-api/dma-api-howto.html)

3. **Receive buffer replenishment in a virtual network driver**

   Follow a buffer through the guest driver and locate where replenishment occurs after delivery.  
   **Book background** — *Systems Performance* · §§10.4.2–10.4.3, p. 515  
   **Also** — [Linux — virtio_net.c](https://github.com/torvalds/linux/blob/master/drivers/net/virtio_net.c)

4. **Interrupt handlers and deferred processing**

   Trace the handoff from interrupt notification to NAPI processing. Distinguish hard interrupt context, softirq processing and work that may sleep.  
   **Books** — [*Kernel Module Guide* · §23.1](https://sysprog21.github.io/lkmpg/) · *Systems Performance* · §6.6.18, p. 281  
   **Also** — [Linux — Generic interrupt handling](https://docs.kernel.org/core-api/genericirq.html), [Linux — NAPI](https://docs.kernel.org/networking/napi.html)

5. **Optional · device memory ordering and I/O accessors**

   Coherent DMA memory still requires ordering between a descriptor’s contents and the flag handing it to a device. Look for the driver’s DMA ordering rules and the accessors used for memory-mapped I/O, where an address selects a device register. A raw `volatile` pointer cannot supply those guarantees. Keep hardware accesses out of the simulator.  
   **Book background** — [*Linux Device Drivers* · §15.4.1](https://lwn.net/images/pdf/LDD3/ch15.pdf)  
   **Also** — [Linux · DMA ordering](https://docs.kernel.org/core-api/dma-api-howto.html), [Linux · device I/O](https://docs.kernel.org/driver-api/device-io.html), [Linux · memory barriers](https://docs.kernel.org/core-api/wrappers/memory-barriers.html)

6. **Optional · PCIe and DMA address translation**

   Trace one descriptor from a PCI Express network device to a driver buffer. An IOMMU can translate a device-visible address separately from CPU virtual addresses. Record where mapping, completion and release occur. Keep the hardware comparison separate from the virtual NIC simulation.  
   **Book background** — [*Linux Device Drivers* · §§12.1, 15.4.3–15.4.4](https://lwn.net/images/pdf/LDD3/ch15.pdf)  
   **Also** — [LDD3 · PCI](https://lwn.net/images/pdf/LDD3/ch12.pdf), [Linux · PCI drivers](https://docs.kernel.org/PCI/pci.html), [Linux · DMA](https://docs.kernel.org/core-api/dma-api-howto.html)

7. **DMA buffer ownership and handoff**

   Distinguish the CPU virtual pointer from the DMA address given to the device. Describe a coherent descriptor ring and a streaming receive buffer separately. For reused streaming mappings, follow the API’s synchronization rules at each change of owner. Order the descriptor fields before handing ownership to the device. Coherence alone cannot enforce that ordering.  
   **Book** — [*Linux Device Drivers* · §§15.4.3–15.4.4](https://lwn.net/images/pdf/LDD3/ch15.pdf)  
   **Also** — [Linux · DMA API guide](https://docs.kernel.org/core-api/dma-api-howto.html), [Linux · DMA API](https://docs.kernel.org/core-api/dma-api.html)

**Scope** — A bounded simulated ring. Treat the result as a model, separate from observations on the local loopback interface.

[Project 13](#13%20%C2%B7%20Linux%20process%2C%20TCP%20and%20scheduler%20monitor) · [All projects](#Projects)

---

<a id="build-monitor-follow-an-interrupt-burst-through-linux" data-legacy="20e"></a>

### 13e · Trace Linux network interrupts, softirqs and NAPI · Optional

**Platform** — Linux guest · C++20 · saved events or tracefs

#### Description

Build `irqview`. Summarize a short trace by CPU, interrupt number and softirq vector. Pair handler entry and exit timestamps and count network polls. Run the fixture below first. Then compare an idle interval with a short, bounded transfer to a guest over its virtual network interface when tracing is available.

#### Expected behavior

Each row gives microseconds, CPU, event and its arguments. For a poll the last two numbers are work reported and budget.

```text
10 0 irq_entry 42
12 0 irq_exit 42
15 0 softirq_entry NET_RX
16 0 napi_poll 4 4
19 0 napi_poll 2 4
21 0 softirq_exit NET_RX
```

Report one IRQ handler interval of 2 µs, one softirq interval of 6 µs, two polls and six units of reported receive work. Remove the last exit and report an incomplete interval.

#### Concepts to learn

1. **Hardware interrupt delivery and IRQ tracing**

   An interrupt controller routes a request to a CPU. Architecture entry code reaches Linux IRQ handling, which invokes registered handlers. Masking, acknowledgment and end-of-interrupt depend on the controller and trigger type. Compare per-CPU deltas in `/proc/interrupts` with `irq_handler_entry` and `irq_handler_exit`. Shared lines can invoke several handlers.  
   **Book** — *Linux Kernel Development* · Ch. 7, pp. 113–127  
   **Also** — [Linux · generic IRQ handling](https://docs.kernel.org/core-api/genericirq.html), [Linux · event tracing](https://docs.kernel.org/trace/events.html), [proc_interrupts(5)](https://man7.org/linux/man-pages/man5/proc_interrupts.5.html)

2. **Softirq execution and NAPI polling**

   Trace `softirq_raise`, `softirq_entry`, `softirq_exit` and `napi_poll` where available. In a common receive path the driver suppresses further notifications while polling. Backlog can span several polls. Softirqs may run on interrupt return or later in `ksoftirqd`. Threaded NAPI and real-time kernels can change the context. An IRQ count cannot recover a packet count.  
   **Book** — *Linux Kernel Development* · Ch. 8, pp. 136–141, 146  
   **Also** — [Linux · NAPI](https://docs.kernel.org/networking/napi.html), [Linux · softirq execution](https://github.com/torvalds/linux/blob/master/kernel/softirq.c), [Linux · NAPI tracepoint](https://github.com/torvalds/linux/blob/master/include/trace/events/napi.h)

3. **CPU saturation and deferred network work**

   Use a per-CPU stack for nested events. Report elapsed intervals separately from exclusive execution time. Do not sum nested durations as independent CPU time. Compare poll work with its budget, queue growth, drop counters and the scheduler delay from 13c. Full polls alone cannot establish that packets were lost.  
   **Book** — *Linux Kernel Development* · Ch. 7, p. 126  
   **Also** — [Linux · event tracing](https://docs.kernel.org/trace/events.html), [Linux · NAPI](https://docs.kernel.org/networking/napi.html), [Linux · network interface statistics](https://docs.kernel.org/networking/statistics.html)

**Scope** — A saved fixture is enough. For live work, use one guest and translate the native trace fields to the fixture format. Treat adjacency as timing evidence only. It does not prove that a particular IRQ caused a particular poll. Check `available_events` and each event’s format on the target. Keep missing counters unknown. Loopback alone does not exercise a hardware NIC interrupt path.

[Project 13](#13%20%C2%B7%20Linux%20process%2C%20TCP%20and%20scheduler%20monitor) · [All projects](#Projects)

---

<a id="build-monitor-order-scheduler-traces-three-ways" data-legacy="20f"></a>

### 13f · Compare insertion sort, merge sort and quicksort on scheduler traces

**Platform** — Linux · C++20

#### Description

Build `traceorder` for the saved records from 13c. Keep an input sequence number on each record. Implement insertion sort, merge sort and quicksort on separate copies, ordering by timestamp. Print comparison counts and check which results keep tied records in their original order.

#### Expected behavior

For times 4A, 2B, 4C, 1D a stable result is 1D, 2B, 4A, 4C. Compare with a stable library sort. Repeat on sorted, reversed and all-equal input. Every output must preserve the original records.

#### Concepts to learn

1. **Insertion sort and input order**

   Insertion sort adds one record to an ordered prefix. Compare the shifts on sorted input with reversed input. Explain how the choice of comparison changes stability on ties.  
   **Book** — *Algorithms (Sedgewick and Wayne)* · §2.1  
   **Also** — [Princeton · insertion sort implementation](https://algs4.cs.princeton.edu/code/)

2. **Merge sort and auxiliary storage**

   Combine ordered runs with the merge operation from 13c. Track the work per level and account for the auxiliary array. Prefer the earlier run when timestamps tie.  
   **Book** — [*Open Data Structures* · §11.1](https://opendatastructures.org/ods-cpp/11_Sorting_Algorithms.html)  
   **Also** — [Princeton · mergesort](https://algs4.cs.princeton.edu/20sorting/)

3. **Quicksort and partitioning**

   A pivot divides the input into groups. Check that the unresolved ranges shrink even when all values are equal. Compare balanced partitions with repeatedly choosing an extreme value. Record recursion depth as well as comparisons.  
   **Book** — *Algorithms (Sedgewick and Wayne)* · §2.3  
   **Also** — [Open Data Structures · comparison sorts](https://opendatastructures.org/ods-cpp/11_Sorting_Algorithms.html)

**Scope** — Small saved arrays only. Measure comparisons and extra storage. Use the original sequence as a secondary key when reproducing a deterministic trace. Equal timestamps alone cannot prove causality.

[Project 13](#13%20%C2%B7%20Linux%20process%2C%20TCP%20and%20scheduler%20monitor) · [All projects](#Projects)

---

<a id="build-monitor-final" data-legacy="20final"></a>

### 13 final · Correlate process samples, TCP queues and scheduler latency

**Platform** — Linux · C++20 and Linux tracing

#### Description

Build `syswatch PID`. Combine process samples, socket queues and a live or recorded distribution of scheduler delays. Compare a sleeping receiver with one waiting for processor time. For the optional networking extension, add a replay mode for the simulated bursts from 13d so you can compare the shape of a burst with the measurements. Include the 13e summary beside the simulated counts when available. Mark simulated and measured intervals separately.

Use 13f to prepare a saved two-CPU trace. Verify that both the ordered trace and a stable merge give the same paired-event counts.

#### Expected behavior

In a captured interval with unread bytes and long wake-to-run delays, show both signals with their timestamps. Mark missing measurements explicitly.

#### Concepts to learn

1. **Process CPU usage and system resource pressure**

   A task's CPU percentage and host-wide resource pressure answer different questions. Use pressure data where the guest exposes it.  
   **Book** — *Systems Performance* · §4.3.1, p. 140 · §2.5.9, p. 47  
   **Also** — [Linux — procfs](https://docs.kernel.org/filesystems/proc.html), [Linux — Pressure stall information](https://docs.kernel.org/accounting/psi.html)

2. **Timestamp correlation across data sources**

   Join only observations with compatible timestamps and thread identities. Mark missing or dropped events explicitly.  
   **Book** — *Systems Performance* · §14.4.3, p. 716 · §2.10.4, p. 83  
   **Also** — [Event tracing](https://docs.kernel.org/trace/events.html), [Linux — ftrace](https://docs.kernel.org/trace/ftrace.html)

3. **Application and kernel queueing delays**

   Separate application state from TCP queueing and possible batching below the socket layer.  
   **Book** — *Systems Performance* · §10.3.6, p. 507 · §10.6.1, p. 534  
   **Also** — [ss(8)](https://man7.org/linux/man-pages/man8/ss.8.html), [Linux — NAPI](https://docs.kernel.org/networking/napi.html)

4. **CPU profiling and off-CPU tracing**

   Use one targeted perf sample or an off-CPU trace to investigate a surprising observation. The monitor itself should work with ordinary procfs counters.  
   **Book** — *Systems Performance* · §§5.4.1–5.4.2, p. 187  
   **Also** — [Brendan Gregg — perf examples](https://www.brendangregg.com/perf.html), [Brendan Gregg — Off-CPU analysis](https://www.brendangregg.com/FlameGraphs/offcpuflamegraphs.html)

**Scope** — One Linux guest. If you add replay, label its data as simulated. Show missing data explicitly. Aggregate samples cannot establish exact delays for individual requests.

[Project 13](#13%20%C2%B7%20Linux%20process%2C%20TCP%20and%20scheduler%20monitor) · [All projects](#Projects)

---

<a id="project-udp" data-legacy="13"></a>

## N01 · Reliable file transfer over UDP

**Path** — Networking

**Builds on** — [12](#12%20%C2%B7%20Multi-client%20TCP%20echo%20server%20with%20message%20framing)

The User Datagram Protocol (UDP) sends individual messages called datagrams. They can go missing, arrive twice or arrive out of order. Build a file sender and receiver that recover from those events in a private test setup.

**First pass** — Stop at bounded reliable transfer over loopback. Leave full congestion control to an established stack.

- [N01a · Implement a UDP datagram echo service](#N01a%20%C2%B7%20Implement%20a%20UDP%20datagram%20echo%20service)
- [N01b · Encode DNS address queries and parse UDP replies](#N01b%20%C2%B7%20Encode%20DNS%20address%20queries%20and%20parse%20UDP%20replies)
- [N01c · Simulate UDP loss, delay and reordering with a relay](#N01c%20%C2%B7%20Simulate%20UDP%20loss%2C%20delay%20and%20reordering%20with%20a%20relay)
- [N01d · Implement stop-and-wait retransmission with acknowledgements](#N01d%20%C2%B7%20Implement%20stop-and-wait%20retransmission%20with%20acknowledgements)
- [N01e · Simulate a sliding window with selective retransmission](#N01e%20%C2%B7%20Simulate%20a%20sliding%20window%20with%20selective%20retransmission)
- **[N01 final · Transfer files over UDP with a sliding window and retransmissions](#N01%20final%20%C2%B7%20Transfer%20files%20over%20UDP%20with%20a%20sliding%20window%20and%20retransmissions)**

**Read and investigate** — Use a local capture to distinguish a repeated packet from repeated delivery to the application. Follow a duplicate acknowledgment through your sender and check that it cannot reopen a completed transfer.

[Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions)

---

<a id="build-udp-echo-individual-datagrams" data-legacy="13a"></a>

### N01a · Implement a UDP datagram echo service

**Platform** — Linux · C17

#### Description

Write two programs that exchange UDP messages and print the sender’s address and port. Try an empty datagram and a message larger than the receiving array.

#### Expected behavior

Sending `red` then `blue` gives two messages. An empty message is still a message.

#### Concepts to learn

1. **TCP streams and UDP datagrams**

   UDP keeps the boundaries of each message. The protocol itself does not retry lost packets, reorder them or remove duplicate deliveries. The application chooses which guarantees it needs.  
   **Book** — *Computer Networking* · §3.3 · §2.7.1  
   **Also** — [udp(7)](https://man7.org/linux/man-pages/man7/udp.7.html)

2. **Datagram boundaries and truncation**

   A datagram is one message. A short receive buffer can discard part of a message rather than leaving the suffix for the next read.  
   **Book** — *The Linux Programming Interface* · §56.6, p. 1159  
   **Also** — [udp(7)](https://man7.org/linux/man-pages/man7/udp.7.html)

3. **Peer identification by address and port**

   Use the address returned with a datagram to identify its source. A zero-length message is valid.  
   **Books** — *The Linux Programming Interface* · §59.7, p. 1207 · *Computer Networking* · §3.2  
   **Also** — [recv(2)](https://man7.org/linux/man-pages/man2/recv.2.html), [send(2)](https://man7.org/linux/man-pages/man2/send.2.html), [Kerrisk · i6d_ucase_sv.c](https://man7.org/tlpi/code/online/dist/sockets/i6d_ucase_sv.c.html)

4. **Datagram size and path MTU**

   The maximum transmission unit (MTU) limits how much fits in one packet over a link. Network and transport headers consume space too. Large datagrams may require fragmentation or fail to travel.  
   **Books** — *Computer Networking* · §3.3.1 · *Systems Performance* · §10.3.4, p. 504  
   **Also** — [RFC 8085 — UDP usage guidelines §3.2](https://www.rfc-editor.org/rfc/rfc8085.html#section-3.2)

**Scope** — Use loopback and a 1 KiB payload limit. Give receives a timeout.

[Project N01](#N01%20%C2%B7%20Reliable%20file%20transfer%20over%20UDP) · [All projects](#Projects)

---

<a id="build-udp-ask-a-dns-server-for-an-address" data-legacy="13b"></a>

### N01b · Encode DNS address queries and parse UDP replies

**Platform** — Linux · C17

#### Description

Make a small Domain Name System (DNS) client. Form one question asking for an address. Use a saved response first, then try a local test resolver if available. Print the addresses only if the response belongs to this request. You will use the same matching idea to ignore replies from old transfers. Parse a saved reply starting at both an aligned address and a one-byte offset. A compressed name must stop within a fixed traversal budget even if an offset points back to itself.

#### Expected behavior

In a prepared reply for `demo.test`, print `192.0.2.10`. Ignore a response carrying another request’s number.

#### Concepts to learn

1. **UDP length validation and ports**

   Check the UDP length against the enclosing payload before interpreting a DNS header.  
   **Book** — *Computer Networking* · §3.3.1  
   **Also** — [RFC 768](https://www.rfc-editor.org/rfc/rfc768.html)

2. **DNS labels and name compression**

   Label lengths delimit components. Compression pointers reference positions relative to the DNS message, so traversal must stay bounded.  
   **Book** — *Computer Networking* · §2.4.3  
   **Also** — [RFC 1035 §4.1.4](https://www.rfc-editor.org/rfc/rfc1035.html)

3. **DNS framing over UDP and TCP**

   DNS over TCP uses its own length prefix. Keep that framing separate from the DNS message decoder.  
   **Book background** — *The Linux Programming Interface* · §56.5.4, p. 1159 · §56.6, p. 1159  
   **Also** — [RFC 7766 — DNS over TCP](https://www.rfc-editor.org/rfc/rfc7766.html), [RFC 9293 §3.7](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.7)

4. **DNS transaction IDs and response matching**

   Decode network-order fields and check the question and response flags before accepting an answer. Ignore unrelated datagrams.  
   **Book** — *Computer Networking* · §2.4.3  
   **Also** — [RFC 1035 §4.1.1](https://www.rfc-editor.org/rfc/rfc1035.html)

**Scope** — One address question at a time. Check the sender when running live. In both versions check the identifier and question, bound name expansion and report truncation.

[Project N01](#N01%20%C2%B7%20Reliable%20file%20transfer%20over%20UDP) · [All projects](#Projects)

---

<a id="build-udp-simulate-loss-delay-and-reordering" data-legacy="13c"></a>

### N01c · Simulate UDP loss, delay and reordering with a relay

**Platform** — Linux · C17

#### Description

Put a relay between two local programs. Give the relay a repeatable sequence of instructions for delaying, dropping or copying specific datagrams. Run the same sequence twice and print what reached the receiver.

#### Expected behavior

Drop 2, hold 3 until after 4 and duplicate 5. Sending `1 2 3 4 5` delivers `1 4 3 5 5`.

#### Concepts to learn

1. **Network namespaces and virtual links**

   Separate namespaces have their own interfaces and routes. The paired interfaces carry frames between the two endpoints.  
   **Book background** — *Systems Performance* · §11.3.1, p. 607  
   **Also** — [Linux — Network namespaces](https://man7.org/linux/man-pages/man7/network_namespaces.7.html), [veth(4)](https://man7.org/linux/man-pages/man4/veth.4.html)

2. **Packet routing and interface selection**

   A route tells the operating system which network interface to send a packet through. For the optional two-namespace run, give each end of the virtual cable an address and check the route that reaches its partner.  
   **Books** — *Computer Networking* · §4.1.1 · *Systems Performance* · §10.6.2, p. 536  
   **Also** — [ip-netns(8)](https://man7.org/linux/man-pages/man8/ip-netns.8.html), [ip-route(8)](https://man7.org/linux/man-pages/man8/ip-route.8.html)

3. **Packet scheduling with monotonic deadlines**

   A monotonic deadline and a priority queue allow later datagrams to overtake delayed ones without pausing the entire relay.  
   **Books** — [*Open Data Structures* · §10.1](https://opendatastructures.org/ods-cpp/10_Heaps.html) · *The Linux Programming Interface* · §23.5.1, p. 491  
   **Also** — [clock_gettime(2)](https://man7.org/linux/man-pages/man2/clock_gettime.2.html), [std::priority_queue](https://en.cppreference.com/w/cpp/container/priority_queue)

**Scope** — Start on loopback with a bounded delay queue. Optionally use Linux network namespaces, isolated network configurations connected by a virtual cable.

[Project N01](#N01%20%C2%B7%20Reliable%20file%20transfer%20over%20UDP) · [All projects](#Projects)

---

<a id="build-udp-send-one-message-and-wait-for-confirmation" data-legacy="13d"></a>

### N01d · Implement stop-and-wait retransmission with acknowledgements

**Platform** — Linux · C17

#### Description

Number each message and require a matching acknowledgement, a reply that confirms receipt. Resend if it takes too long. Recognize duplicates so the receiver can acknowledge them again without delivering them twice.

#### Expected behavior

Lose only the reply to message 7. The sender tries 7 again, the receiver prints it once and both sides move on.

#### Concepts to learn

1. **Sequence numbers and acknowledgements**

   A response identifies the record that arrived. A duplicate must not cause duplicate delivery to the application.  
   **Book** — *Computer Networking* · §3.4.1  
   **Also** — [RFC 1350 — TFTP acknowledgements §5](https://www.rfc-editor.org/rfc/rfc1350.html#section-5)

2. **Retransmission timers**

   A delayed reply can be ambiguous after a retry. Back off on repeated timeouts.  
   **Book** — *Computer Networking* · §3.5.3  
   **Also** — [RFC 6298 §2](https://www.rfc-editor.org/rfc/rfc6298.html#section-2), [RFC 8085 — UDP usage guidelines](https://www.rfc-editor.org/rfc/rfc8085.html)

3. **Retry limits and send rate control**

   Even a retry loop can overload a receiver. Bound attempts and reduce offered work when the path stops making progress.  
   **Book** — *Computer Networking* · §3.6.1 · §3.7.1  
   **Also** — [RFC 8085 — UDP usage guidelines §3.1](https://www.rfc-editor.org/rfc/rfc8085.html#section-3.1)

**Scope** — One unconfirmed message, a session identifier and a retry limit.

[Project N01](#N01%20%C2%B7%20Reliable%20file%20transfer%20over%20UDP) · [All projects](#Projects)

---

<a id="build-udp-keep-several-messages-in-flight" data-legacy="13e"></a>

### N01e · Simulate a sliding window with selective retransmission

**Platform** — Linux · C17

#### Description

Build a small simulator for a sliding window, the range of message numbers a sender may have in progress. Read a sequence of acknowledgements and timeouts. Print which messages the sender can send next and which need another attempt.

#### Expected behavior

A window of three starts with 1, 2 and 3. Confirming 1 lets the sender transmit 4. Confirming 3 while 2 is missing does not open a slot for 5. When 2 times out, resend only 2.

#### Concepts to learn

1. **Sliding windows and outstanding messages**

   With a window of width three beginning at 2, only 2, 3 and 4 are allowed. Mark confirmed messages and move the left edge past consecutive confirmations. Never skip an unconfirmed gap.  
   **Book** — *Computer Networking* · §3.4.2  
   **Also** — [RFC 7440 — Windowed TFTP §3](https://www.rfc-editor.org/rfc/rfc7440.html#section-3)

2. **Selective repeat and out-of-order delivery**

   Track a timeout for each unconfirmed message. If one goes missing, resend just that message. The receiver can hold later data until the gap is filled. UDP itself provides none of this bookkeeping.  
   **Book** — *Computer Networking* · §3.4.4  
   **Also** — [UDP reliability guidance · RFC 8085 §3.3](https://www.rfc-editor.org/rfc/rfc8085.html#section-3.3), [TCP timer comparison · RFC 6298 §2](https://www.rfc-editor.org/rfc/rfc6298.html#section-2)

**Scope** — Use message numbers in memory, no sockets or file data. Each acknowledgement covers one message. Hold the left edge at the oldest missing number.

[Project N01](#N01%20%C2%B7%20Reliable%20file%20transfer%20over%20UDP) · [All projects](#Projects)

---

<a id="build-udp-final" data-legacy="13final"></a>

### N01 final · Transfer files over UDP with a sliding window and retransmissions

**Platform** — Linux · C17

#### Description

Build `usend` and `urecv`. Send a file in numbered UDP chunks through the relay. Check the peer and transfer identifier as in the DNS exercise. Use the retry behavior from N01d and the sliding window from N01e. Reassemble the file in order and compare it byte for byte with the original.

#### Expected behavior

Drop chunk 2 and the final acknowledgement once each. Let a delayed reply from a previous transfer arrive as well. Ignore that reply. Both programs should finish and `cmp` should find identical files.

#### Concepts to learn

1. **Sender and receiver window state**

   The sender tracks unconfirmed chunks. The receiver can acknowledge later chunks immediately and hold them until the next missing chunk arrives. Bound the amount of buffered data on both ends.  
   **Book** — *Computer Networking* · §§3.4.2–3.4.4  
   **Also** — [RFC 7440 — Windowed TFTP §3](https://www.rfc-editor.org/rfc/rfc7440.html#section-3)

2. **Transfer completion and final acknowledgements**

   Define the final record for empty files and exact multiples of the chunk size. The receiver must be able to re-acknowledge the last packet.  
   **Book background** — *Computer Networking* · §3.4.1  
   **Also** — [RFC 1350 — TFTP acknowledgements](https://www.rfc-editor.org/rfc/rfc1350.html)

3. **Packet fields and wire encoding**

   Separate session identity, sequence number, payload length and type. Reject malformed or out-of-window input before allocating storage.  
   **Books** — *The Linux Programming Interface* · §§59.2–59.3, p. 1198 · *Computer Networking* · §3.3.1  
   **Also** — [byteorder(3)](https://man7.org/linux/man-pages/man3/byteorder.3.html), [RFC 8085 — UDP usage guidelines §3.2](https://www.rfc-editor.org/rfc/rfc8085.html#section-3.2)

4. **Loss detection and retransmission**

   Balance waiting, retransmitting and abandoning a stalled transfer. Extra retries should never create unbounded outstanding data.  
   **Book** — *Computer Networking* · §3.4.4 · §3.5.3  
   **Also** — [RFC 6298 §5](https://www.rfc-editor.org/rfc/rfc6298.html#section-5), [RFC 8085 — UDP usage guidelines §3.3](https://www.rfc-editor.org/rfc/rfc8085.html#section-3.3)

**Scope** — One local transfer at a time. Limit the window, sending rate and number of retries. Handle the final acknowledgement explicitly.

[Project N01](#N01%20%C2%B7%20Reliable%20file%20transfer%20over%20UDP) · [All projects](#Projects)

---

<a id="project-packets" data-legacy="14"></a>

## N02 · Offline packet capture and flow analyzer

**Path** — Networking

**Builds on** — [08](#08%20%C2%B7%20C%2B%2B%20resource%20management%20and%20binary%20record%20library) · [12](#12%20%C2%B7%20Multi-client%20TCP%20echo%20server%20with%20message%20framing) · [N01](#N01%20%C2%B7%20Reliable%20file%20transfer%20over%20UDP)

Read saved network traffic and reconstruct how a machine found an address and opened a TCP connection. Use your own small examples so you know what the capture should contain.

**First pass** — Reuse a capture from N01. Keep one link type and IPv4. Try the topology exercises once you can decode the capture.

- [N02a · Decode Ethernet and ARP records from a packet capture](#N02a%20%C2%B7%20Decode%20Ethernet%20and%20ARP%20records%20from%20a%20packet%20capture)
- [N02b · Validate IPv4 headers and select routes by longest prefix](#N02b%20%C2%B7%20Validate%20IPv4%20headers%20and%20select%20routes%20by%20longest%20prefix)
- [N02c · Group TCP and UDP packets into flows](#N02c%20%C2%B7%20Group%20TCP%20and%20UDP%20packets%20into%20flows)
- [N02d · Reconstruct TCP byte ranges and retransmissions](#N02d%20%C2%B7%20Reconstruct%20TCP%20byte%20ranges%20and%20retransmissions)
- [N02e · Find reachable hosts and shortest paths with DFS and BFS](#N02e%20%C2%B7%20Find%20reachable%20hosts%20and%20shortest%20paths%20with%20DFS%20and%20BFS)
- [N02f · Compute least-cost routes with Dijkstra’s algorithm](#N02f%20%C2%B7%20Compute%20least-cost%20routes%20with%20Dijkstra%E2%80%99s%20algorithm)
- [N02g · Track host connectivity with union-find · Optional](#N02g%20%C2%B7%20Track%20host%20connectivity%20with%20union-find%20%C2%B7%20Optional)
- **[N02 final · Reconstruct network flows and protocol timelines from packet captures](#N02%20final%20%C2%B7%20Reconstruct%20network%20flows%20and%20protocol%20timelines%20from%20packet%20captures)**

**Read and investigate** — Replay a saved capture with [Wireshark’s display filters](https://www.wireshark.org/docs/wsug_html_chunked/ChWorkDisplayFilterSection.html). Investigate the first discrepancy with your timeline. Label missing evidence separately from packet loss.

[Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions)

---

<a id="build-packets-match-address-requests-and-replies" data-legacy="14a"></a>

### N02a · Decode Ethernet and ARP records from a packet capture

**Platform** — macOS or Linux · C++20

#### Description

Read a classic `pcap` file, which stores captured packets and their times. Print Address Resolution Protocol (ARP) requests and replies that connect an IPv4 address with a local Ethernet hardware address.

#### Expected behavior

Match a request asking who owns `192.0.2.7` with the response naming its hardware address.

#### Concepts to learn

1. **Protocol layers and encapsulated headers**

   An Ethernet frame can carry an IP packet, which can carry a TCP segment. Each layer adds its own header. The type and length fields tell a decoder where the next layer begins and ends.  
   **Book** — *Computer Networking* · §1.5.2 · §6.4.2  
   **Also** — [Wireshark guide](https://www.wireshark.org/docs/wsug_html_chunked/)

2. **Binary packet record layout**

   The file header establishes byte order. Each record distinguishes captured bytes from original packet size, and only captured bytes are available to parse.  
   **Books** — *CS:APP* · §2.1.3, p. 42 · *The Linux Programming Interface* · §59.3, p. 1199  
   **Also** — [pcap format](https://www.ietf.org/archive/id/draft-ietf-opsawg-pcap-05.html)

3. **Packet capture formats and link types**

   The capture interface determines the link-layer format. A loopback trace may not begin with an Ethernet header.  
   **Book background** — *Systems Performance* · §§10.6.13–10.6.14, p. 558  
   **Also** — [Wireshark Guide](https://www.wireshark.org/docs/wsug_html_chunked/)

4. **ARP address resolution**

   Address lengths and the operation field determine how the hardware and protocol address pairs should be interpreted.  
   **Book** — *Computer Networking* · §6.4.1  
   **Also** — [RFC 826](https://www.rfc-editor.org/rfc/rfc826.html)

5. **Bounded byte slices for packet parsing**

   Restrict each decoder to its own input range so a truncated field cannot consume bytes from the next record.  
   **Book** — *A Tour of C++* · §15.3, p. 201  
   **Also** — [std::span](https://en.cppreference.com/w/cpp/container/span)

**Scope** — Ethernet II only. Report incomplete records and reject unsupported formats.

[Project N02](#N02%20%C2%B7%20Offline%20packet%20capture%20and%20flow%20analyzer) · [All projects](#Projects)

---

<a id="build-packets-choose-an-ipv4-route" data-legacy="14b"></a>

### N02b · Validate IPv4 headers and select routes by longest prefix

**Platform** — macOS or Linux · C++20

#### Description

Read an IPv4 header and a table of routes. Check the header’s checksum, a number used to detect corruption. Find the most specific network containing the destination and print where to send the packet next.

#### Expected behavior

For `192.0.2.7`, a matching `192.0.2.0/24` route wins over the default `0.0.0.0/0`. The number after the slash counts matching leading bits.

#### Concepts to learn

1. **IPv4 header fields, fragmentation and prefixes**

   The header length is measured in words. Validate it against the declared total length and captured bytes before accessing payload data.  
   **Book** — *Computer Networking* · §§4.3.1–4.3.2  
   **Also** — [RFC 791 §3.1](https://www.rfc-editor.org/rfc/rfc791.html#section-3.1)

2. **IPv4 header checksum validation**

   Add the header’s 16-bit words, wrapping any carry bit back into the low end of the sum. This is one’s-complement addition. Include the options and checksum field when verifying a received header.  
   **Book** — *Computer Networking* · §3.3.2  
   **Also** — [RFC 1071](https://www.rfc-editor.org/rfc/rfc1071.html)

3. **Longest-prefix route matching**

   Multiple routes can match one address. Select the most specific prefix and handle a default route explicitly.  
   **Book** — *Computer Networking* · §4.2.1  
   **Also** — [RFC 1812 §5.2.4.3](https://www.rfc-editor.org/rfc/rfc1812#section-5.2.4.3)

4. **Local delivery and next-hop selection**

   An off-subnet destination usually requires resolving the next hop's hardware address rather than the remote host's address.  
   **Book** — *Computer Networking* · §6.4.1 · §4.3.2  
   **Also** — [RFC 826](https://www.rfc-editor.org/rfc/rfc826.html)

5. **Binary prefix tries for routing**

   Represent successive prefix bits as left and right branches. Retain the last matching route while descending and compare the result with your linear search.  
   **Book** — [*Open Data Structures* · §13.1](https://opendatastructures.org/newhtml/ods/latex/integers.html)  
   **Also** — [Open Data Structures — Binary trees](https://opendatastructures.org/ods-cpp/6_Binary_Trees.html)

**Scope** — Compare routes in a simple loop before trying a binary tree. Identify fragments but leave them separate.

[Project N02](#N02%20%C2%B7%20Offline%20packet%20capture%20and%20flow%20analyzer) · [All projects](#Projects)

---

<a id="build-packets-separate-tcp-and-udp-conversations" data-legacy="14c"></a>

### N02c · Group TCP and UDP packets into flows

**Platform** — macOS or Linux · C++20

#### Description

Given the bytes inside an IPv4 packet, its protocol number and both addresses, print the source and destination ports and the range containing application data. Group packets from the same conversation while recording their direction. Select the TCP or UDP decoder from the protocol number. Preserve unknown protocol numbers as an explicit result and skip port decoding for them.

#### Expected behavior

A request from port 51000 to port 80 and its reply from 80 to 51000 belong to one TCP conversation with opposite directions.

#### Concepts to learn

1. **UDP length and payload validation**

   The UDP length includes its header. Compare the declared length with the bytes captured before slicing out the payload.  
   **Book** — *Computer Networking* · §3.3.1  
   **Also** — [RFC 768](https://www.rfc-editor.org/rfc/rfc768.html)

2. **TCP data offset and header length**

   The header can include options. Use the data offset to locate the sequence payload and account for control flags.  
   **Book** — *Computer Networking* · §3.5.2  
   **Also** — [RFC 9293 §3.1](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.1)

3. **Flow keys and endpoint direction**

   Use the protocol and both address-port pairs to index a conversation. Preserve the packet direction even when using one key for both sides.  
   **Books** — *Computer Networking* · §3.2 · *A Tour of C++* · §12.6, p. 165  
   **Also** — [Open Data Structures — Hash tables](https://opendatastructures.org/ods-cpp/5_Hash_Tables.html), [std::span](https://en.cppreference.com/w/cpp/container/span)

**Scope** — Use complete, unfragmented IPv4 packets. Reject incomplete headers and unsupported protocols.

[Project N02](#N02%20%C2%B7%20Offline%20packet%20capture%20and%20flow%20analyzer) · [All projects](#Projects)

---

<a id="build-packets-draw-a-tcp-byte-timeline" data-legacy="14d"></a>

### N02d · Reconstruct TCP byte ranges and retransmissions

**Platform** — macOS or Linux · C++20

#### Description

Read a list of TCP sequence numbers, directions, flags and data lengths. Show which bytes are new, which overlap earlier data and which appear to be missing from the capture.

#### Expected behavior

A range covering bytes 100–109 followed by 105–114 overlaps by five bytes. Only 110–114 are new.

#### Concepts to learn

1. **TCP sequence numbers and byte ranges**

   TCP assigns sequence numbers to byte positions. The start (SYN) and finish (FIN) flags each use one position even when they carry no data. Track each direction separately. After the largest 32-bit number the sequence wraps to zero.  
   **Book** — *Computer Networking* · §3.5.2 · §3.5.4  
   **Also** — [RFC 9293 §3.4](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.4), [Wireshark Guide](https://www.wireshark.org/docs/wsug_html_chunked/)

2. **Duplicate acknowledgements and retransmissions**

   An acknowledgement (ACK) reports progress to the sender. A timeout or repeated ACKs can cause a sender to try again. A missing range in your capture could also mean that the recorder missed a packet.  
   **Book** — *Computer Networking* · §3.7.1 · §3.5.4  
   **Also** — [RFC 5681 §3](https://www.rfc-editor.org/rfc/rfc5681.html#section-3)

3. **Round-trip time estimation**

   Round-trip time (RTT) measures the interval from sending data to receiving an acknowledgement (ACK). Retransmission can make it unclear which send the acknowledgement covers.  
   **Book** — *Computer Networking* · §3.5.3  
   **Also** — [RFC 6298 §2](https://www.rfc-editor.org/rfc/rfc6298.html#section-2)

**Scope** — One connection with separate numbering in each direction. Specify what happens when the sequence number wraps.

[Project N02](#N02%20%C2%B7%20Offline%20packet%20capture%20and%20flow%20analyzer) · [All projects](#Projects)

---

<a id="build-packets-trace-reachability-and-minimum-hops" data-legacy="14e"></a>

### N02e · Find reachable hosts and shortest paths with DFS and BFS

**Platform** — macOS or Linux · C++20

#### Description

Build `hops` for a small undirected network described by host names and links. Store a list of neighbors for each host. From one host, list everyone reachable using depth-first search (DFS). Use breadth-first search (BFS) to print a minimum-hop path to a chosen destination.

#### Expected behavior

For links A–B, B–C, C–A and C–D, the path from A to D is A–C–D. An isolated host E is unreachable. Both searches visit the same four hosts from A.

#### Concepts to learn

1. **Adjacency lists and depth-first search**

   A vertex represents a host and an edge a link. Store each undirected link at both endpoints. A stack lets DFS follow a branch before returning to earlier choices. Mark discovered hosts so a cycle terminates.  
   **Book** — [*Open Data Structures* · §§12.2–12.3](https://opendatastructures.org/ods-cpp/12_Graphs.html)  
   **Also** — [Princeton · undirected graphs](https://algs4.cs.princeton.edu/41graph/)

2. **Breadth-first search and predecessor paths**

   A FIFO queue visits vertices in layers of increasing hop count. Save the first predecessor of each discovered vertex to reconstruct one path. With V hosts and E links, scanning all adjacency lists takes O(V + E) time.  
   **Book** — *Algorithms (Sedgewick and Wayne)* · §4.1  
   **Also** — [Open Data Structures · graph traversal](https://opendatastructures.org/ods-cpp/12_Graphs.html)

**Scope** — Create a small topology with a cycle and an isolated host. Visit each host once per search. Count neighbor inspections. Keep the graph separate from the captured packets.

[Project N02](#N02%20%C2%B7%20Offline%20packet%20capture%20and%20flow%20analyzer) · [All projects](#Projects)

---

<a id="build-packets-choose-a-least-cost-route" data-legacy="14f"></a>

### N02f · Compute least-cost routes with Dijkstra’s algorithm

**Platform** — macOS or Linux · C++20

#### Description

Extend `hops` with nonnegative integer link delays. Use Dijkstra’s algorithm to report total delay, the path and the first hop. Compare the answer with the unweighted path from N02e.

#### Expected behavior

A direct link from A to C costs 9. A–B costs 2 and B–C costs 3. BFS chooses one hop. The least-cost path takes two hops through B and costs 5. An isolated host still has no route.

#### Concepts to learn

1. **Dijkstra’s algorithm for nonnegative edge weights**

   Relaxing an edge means replacing a tentative distance when a cheaper path is found. A min-heap orders pending distances. Explain why the smallest current entry can be settled with nonnegative weights and why an older, larger entry for that host can be skipped.  
   **Book** — *Algorithms (Sedgewick and Wayne)* · §4.4  
   **Also** — [Princeton · DijkstraSP reference implementation](https://algs4.cs.princeton.edu/code/)

**Scope** — Use a fixed topology, reject negative weights, and check sums for overflow. Allow zero delay. The destination host is already known. The prefix lookup in N02b solves a separate problem.

[Project N02](#N02%20%C2%B7%20Offline%20packet%20capture%20and%20flow%20analyzer) · [All projects](#Projects)

---

<a id="build-packets-track-connected-host-groups" data-legacy="14g"></a>

### N02g · Track host connectivity with union-find · Optional

**Platform** — macOS or Linux · C++20

#### Description

Build `groups` to answer whether two hosts belong to the same connected component as links arrive. Start with separate hosts. After each link, print the component count and compare connectivity with a fresh traversal from N02e.

#### Expected behavior

Start with A, B, C and D. Links A–B and C–D leave two groups. B–C merges them. A duplicate A–B leaves one group.

#### Concepts to learn

1. **Disjoint sets and union-find operations**

   Each set has a representative. A find operation follows parent links to it and a union joins distinct roots. Compare parent hops before and after weighting by size and shortening paths during find.  
   **Book** — *Algorithms (Sedgewick and Wayne)* · §1.5  
   **Also** — [Princeton · weighted quick-union implementations](https://algs4.cs.princeton.edu/code/)

**Scope** — Undirected links and a fixed set of hosts. Support additions only. Connectivity does not establish a packet path or direction.

[Project N02](#N02%20%C2%B7%20Offline%20packet%20capture%20and%20flow%20analyzer) · [All projects](#Projects)

---

<a id="build-packets-final" data-legacy="14final"></a>

### N02 final · Reconstruct network flows and protocol timelines from packet captures

**Platform** — macOS or Linux · C++20

#### Description

Build `flowview capture.pcap`. Combine the decoders to show address resolution, a DNS question, the opening TCP exchange and data ranges in time order. Add an optional route table to explain the next hop. Clearly mark gaps in the evidence.

With a separate topology file, compare the observed endpoints with the reachable hosts and candidate paths from N02e and N02f. Label model predictions separately from captured facts. Optionally compare N02g’s component count.

#### Expected behavior

A saved exchange shows a name lookup, then the TCP opening messages `SYN`, `SYN-ACK` and `ACK`, then 80 distinct data bytes even if 20 appear twice.

#### Concepts to learn

1. **Nested protocol lengths and bounds checks**

   The record length bounds the Ethernet frame, which bounds the IP packet. Each decoder must narrow the range available to the next.  
   **Books** — *Computer Networking* · §1.5.2 · *A Tour of C++* · §15.3, p. 201  
   **Also** — [pcap format](https://www.ietf.org/archive/id/draft-ietf-opsawg-pcap-05.html), [std::span](https://en.cppreference.com/w/cpp/container/span)

2. **Ethernet addresses, IP destinations and gateways**

   Relate a remote destination to the local gateway without assuming its IP and Ethernet addresses belong to the same host.  
   **Book** — *Computer Networking* · §6.4.1 · §4.2.1  
   **Also** — [RFC 1812 §5.2.4.3](https://www.rfc-editor.org/rfc/rfc1812#section-5.2.4.3), [RFC 826](https://www.rfc-editor.org/rfc/rfc826.html)

3. **DNS and connection event correlation**

   Use a controlled fixture and explicit endpoints when associating a DNS question with a later connection. Mark ambiguous matches.  
   **Book** — *Computer Networking* · §6.7  
   **Also** — [RFC 1035 §4.1.1](https://www.rfc-editor.org/rfc/rfc1035.html), [Beej network concepts](https://beej.us/guide/bgnet0/html/split/)

4. **TCP stream reconstruction and deduplication**

   Keep direction-specific sequence intervals so a duplicate segment cannot become a duplicate application request.  
   **Book** — *Computer Networking* · §3.5.2 · §3.5.4  
   **Also** — [RFC 9293 §3.4](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.4), [Wireshark Guide](https://www.wireshark.org/docs/wsug_html_chunked/)

5. **DNS question decoding**

   Decode the first question in a known UDP payload. The DNS client from the transport section provides a source of fixtures.  
   **Book** — *Computer Networking* · §2.4.3  
   **Also** — [RFC 1035 §4.1.2](https://www.rfc-editor.org/rfc/rfc1035.html)

6. **Packet timestamps and protocol latency**

   Put records on a shared time axis before measuring the gap from name lookup to connection establishment and the first payload.  
   **Book** — *Systems Performance* · §2.10.4, p. 83  
   **Also** — [clock_gettime(2)](https://man7.org/linux/man-pages/man2/clock_gettime.2.html)

**Scope** — Use one known Ethernet exchange. Start with a saved capture. Reuse the DNS question format from N01b and supply the route table from N02b to explain the next hop. Leave live capture, fragmented packets and encrypted content out.

[Project N02](#N02%20%C2%B7%20Offline%20packet%20capture%20and%20flow%20analyzer) · [All projects](#Projects)

---

<a id="project-http" data-legacy="15"></a>

## N03 · Event-driven HTTP/1.1 file server

**Path** — Networking

**Environment** — Linux · epoll  
**Builds on** — [09](#09%20%C2%B7%20Parallel%20file%20search%20engine%20in%20C%2B%2B) · [12](#12%20%C2%B7%20Multi-client%20TCP%20echo%20server%20with%20message%20framing)

Build a small web server. One thread watches many connections for work it can do now. Other threads prepare file responses so a slow operation need not stop every client.

**First pass** — Build the Linux server first. The macOS backend is a later extension.

- [N03a · Parse incremental HTTP/1.1 requests](#N03a%20%C2%B7%20Parse%20incremental%20HTTP%2F1.1%20requests)
- [N03b · Generate HTTP responses for file requests](#N03b%20%C2%B7%20Generate%20HTTP%20responses%20for%20file%20requests)
- [N03c · Compare level-triggered and edge-triggered `epoll`](#N03c%20%C2%B7%20Compare%20level-triggered%20and%20edge-triggered%20epoll)
- [N03d · Schedule connection deadlines with a min-heap and `timerfd`](#N03d%20%C2%B7%20Schedule%20connection%20deadlines%20with%20a%20min-heap%20and%20timerfd)
- [N03e · Deliver worker results to an event loop with `eventfd`](#N03e%20%C2%B7%20Deliver%20worker%20results%20to%20an%20event%20loop%20with%20eventfd)
- [N03f · Verify an HTTPS server certificate and hostname · Optional](#N03f%20%C2%B7%20Verify%20an%20HTTPS%20server%20certificate%20and%20hostname%20%C2%B7%20Optional)
- **[N03 final · Serve HTTP files with an event loop and worker threads](#N03%20final%20%C2%B7%20Serve%20HTTP%20files%20with%20an%20event%20loop%20and%20worker%20threads)**

**Read and investigate** — Follow a readiness event in [nginx · epoll module](https://github.com/nginx/nginx/blob/master/src/event/modules/ngx_epoll_module.c). Compare queue depth, resident memory and tail latency before and after slowing one client. Save the workload with the fix.

[Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions)

---

<a id="build-http-read-http-requests-in-chunks" data-legacy="15a"></a>

### N03a · Parse incremental HTTP/1.1 requests

**Platform** — Linux · C++20

#### Description

Read HTTP/1.1 requests from standard input a few bytes at a time. Print the method, target, version and headers when one request is complete. Keep any bytes belonging to the next request.

#### Expected behavior

`GET / HTTP/1.1\r\nHost: demo.test\r\n\r\n` is one complete request. The first blank line ends the headers.

#### Concepts to learn

1. **HTTP request and response structure**

   An HTTP request starts with a method, a target and a version. Header lines describe the request. A response starts with a status, then headers and possibly a body. TCP can split any of these across reads.  
   **Books** — *Computer Networking* · §2.2.3 · *CS:APP* · §11.5.3, p. 950  
   **Also** — [HTTP/1.1 §2](https://www.rfc-editor.org/rfc/rfc9112.html#section-2)

2. **HTTP message framing**

   A blank line ends the header section. Input can contain a partial line or more than one request. Define limits for line length and total header bytes.  
   **Books** — *Computer Networking* · §2.2.3 · *The Linux Programming Interface* · §61.1, p. 1254  
   **Also** — [RFC 9112 — HTTP/1.1 framing §6.3](https://www.rfc-editor.org/rfc/rfc9112.html#section-6.3)

3. **GET and HEAD method semantics**

   GET selects a representation. HEAD returns the corresponding headers without the response body.  
   **Book** — *Computer Networking* · §2.2.3  
   **Also** — [RFC 9110 §9.3](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.3)

4. **Header field lifetime**

   Views point into parser-owned storage. Copy or transfer needed fields before recycling the read buffer.  
   **Book** — *A Tour of C++* · §10.3, p. 128  
   **Also** — [C++ — string_view](https://en.cppreference.com/w/cpp/string/basic_string_view.html)

5. **Malformed requests and parser limits**

   Vary split positions, incomplete endings and duplicate fields independently of the network.  
   **Book** — [*The Fuzzing Book* · Fuzzing → A Simple Fuzzer](https://www.fuzzingbook.org/html/Fuzzer.html)  
   **Also** — [libFuzzer](https://llvm.org/docs/LibFuzzer.html)

**Scope** — Support only bodyless GET and HEAD with one valid Host. Reject unsupported body framing, oversized headers and malformed requests.

[Project N03](#N03%20%C2%B7%20Event-driven%20HTTP%2F1.1%20file%20server) · [All projects](#Projects)

---

<a id="build-http-build-a-response-for-a-file" data-legacy="15b"></a>

### N03b · Generate HTTP responses for file requests

**Platform** — Linux · C++20

#### Description

Give a program a method and route. Look up the route in a fixed table and write an HTTP response to standard output. Return a missing-page response for unknown names.

Run as an ordinary user. Keep served data separate from the working directory and confirm a request outside the fixed route table cannot select an arbitrary file.

#### Expected behavior

If `/` maps to a file containing five bytes, GET includes those bytes. HEAD reports the same content length but sends no body.

#### Concepts to learn

1. **HTTP status codes and response framing**

   Choose a status, send a correct byte length and make HEAD consistent with GET. A binary file may contain zero bytes.  
   **Books** — *Computer Networking* · §2.2.3 · *CS:APP* · §11.5.3, p. 950  
   **Also** — [RFC 9112 — HTTP/1.1 framing §6.3](https://www.rfc-editor.org/rfc/rfc9112.html#section-6.3), [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html), [CS:APP · tiny.c](https://csapp.cs.cmu.edu/3e/ics3/code/netp/tiny/tiny.c)

2. **Route mapping and file identity**

   Use the opened file's metadata to obtain the size used in the response. Hold the same open file for the transfer.  
   **Book** — *The Linux Programming Interface* · §15.1, p. 279 · §14.4, p. 256  
   **Also** — [stat(2)](https://man7.org/linux/man-pages/man2/stat.2.html)

3. **Optional · kernel file transfer with `sendfile`**

   In the final server, `sendfile` can transfer file bytes directly to a socket without a loop copying them through an application buffer. It may transfer only part of a file per call.  
   **Book** — *The Linux Programming Interface* · §61.4, p. 1260  
   **Also** — [sendfile(2)](https://man7.org/linux/man-pages/man2/sendfile.2.html)

**Scope** — Serve explicitly listed files only. Use a few known content types. Keep sockets out of this step.

[Project N03](#N03%20%C2%B7%20Event-driven%20HTTP%2F1.1%20file%20server) · [All projects](#Projects)

---

<a id="build-http-watch-multiple-inputs-with-epoll" data-legacy="15c"></a>

### N03c · Compare level-triggered and edge-triggered `epoll`

**Platform** — Linux · C++20

#### Description

A pipe has a write descriptor and a read descriptor. Write bytes to one end and use Linux’s `epoll` interface to watch the read ends of several pipes for data. Compare repeated notifications while data remains with notifications when a pipe changes from empty to readable. Close and reopen inputs during a batch of events.

#### Expected behavior

Write ten bytes and read only two. Compare the next notification in level-triggered and edge-triggered modes with eight bytes still waiting.

#### Concepts to learn

1. **Level-triggered and edge-triggered readiness**

   Edge-triggered consumers must account for unread data when they stop before a would-block result.  
   **Book** — *The Linux Programming Interface* · §63.1.1, p. 1329 · §63.4.6, p. 1366  
   **Also** — [epoll(7)](https://man7.org/linux/man-pages/man7/epoll.7.html)

2. **Descriptor registration and interest masks**

   Map add, modify and delete operations to connection state and attach the identity needed during delivery.  
   **Book** — *The Linux Programming Interface* · §63.4.2, p. 1356  
   **Also** — [epoll_ctl(2)](https://man7.org/linux/man-pages/man2/epoll_ctl.2.html)

3. **Batched event delivery**

   Processing an early event may invalidate a connection named by a later event in the same batch.  
   **Book** — *The Linux Programming Interface* · §63.4.3, p. 1358  
   **Also** — [epoll_wait(2)](https://man7.org/linux/man-pages/man2/epoll_wait.2.html), [Kerrisk · epoll_input.c](https://man7.org/tlpi/code/online/dist/altio/epoll_input.c.html)

4. **Descriptor reuse and stale events**

   A descriptor number can be reassigned quickly. A delayed notification needs more identity than the integer alone.  
   **Book** — *The Linux Programming Interface* · §63.4.4, p. 1363 · §5.4, p. 94  
   **Also** — [close(2)](https://man7.org/linux/man-pages/man2/close.2.html), [Kerrisk · epoll_flags_fork.c](https://man7.org/tlpi/code/online/dist/altio/epoll_flags_fork.c.html)

5. **Optional · completion-based I/O with `io_uring`**

   An epoll event reports readiness. An io_uring completion reports the result of a submitted operation. Sketch when a read buffer can be reused in each design, including cancellation. Keep epoll for the server.  
   **Book background** — *The Linux Programming Interface* · Ch. 63 · Alternative I/O Models  
   **Also** — [io_uring(7)](https://man7.org/linux/man-pages/man7/io_uring.7.html)

**Scope** — Local nonblocking pipes and one thread. Compare with `poll` on the same inputs.

[Project N03](#N03%20%C2%B7%20Event-driven%20HTTP%2F1.1%20file%20server) · [All projects](#Projects)

---

<a id="build-http-schedule-connection-deadlines" data-legacy="15d"></a>

### N03d · Schedule connection deadlines with a min-heap and `timerfd`

**Platform** — Linux · C++20

#### Description

Build a timer service that accepts new deadlines, cancellations and extensions. Report due identifiers in a predictable order. Start with a simulated clock, then use `timerfd`, a Linux file descriptor that becomes readable when a timer expires.

#### Expected behavior

Schedule A for tick 5 and B for 7. Move A to 9. B now fires first.

#### Concepts to learn

1. **Min-heaps and priority queues**

   A priority queue exposes the next deadline efficiently. Lazy cancellation can leave stale entries that consume space.  
   **Book** — [*Open Data Structures* · §10.1](https://opendatastructures.org/ods-cpp/10_Heaps.html)  
   **Also** — [std::priority_queue](https://en.cppreference.com/w/cpp/container/priority_queue), [Linux · min-heap operations](https://docs.kernel.org/core-api/min_heap.html)

2. **Timer expiration with `timerfd`**

   Reading a timer descriptor yields an expiration count. The heap still determines which connection deadlines are due.  
   **Book** — *The Linux Programming Interface* · §23.7, p. 507  
   **Also** — [timerfd_create(2)](https://man7.org/linux/man-pages/man2/timerfd_create.2.html), [Kerrisk · demo_timerfd.c](https://man7.org/tlpi/code/online/dist/timers/demo_timerfd.c.html)

3. **Clock selection and deadline representation**

   Absolute monotonic deadlines prevent clock corrections and unrelated wakeups from extending an operation.  
   **Books** — *A Tour of C++* · §16.2, p. 214 · *The Linux Programming Interface* · §23.5.1, p. 491  
   **Also** — [C++ steady_clock](https://en.cppreference.com/w/cpp/chrono/steady_clock.html)

**Scope** — One timer descriptor and a min-heap for deadlines. No network connections.

[Project N03](#N03%20%C2%B7%20Event-driven%20HTTP%2F1.1%20file%20server) · [All projects](#Projects)

---

<a id="build-http-notify-the-main-thread-of-finished-work" data-legacy="15e"></a>

### N03e · Deliver worker results to an event loop with `eventfd`

**Platform** — Linux · C++20

#### Description

Give two workers numbered jobs. Store completed results in a protected queue. Signal the main loop through `eventfd`, a Linux counter that can wake a thread waiting for input. Deliver results in request order and ignore cancelled jobs. Simulate reusing a cancelled job number. Pair it with a generation that changes on reuse so a late completion cannot be mistaken for the new job.

#### Expected behavior

If job 2 finishes before job 1, hold its result. If job 1 is cancelled, job 2 can be reported.

#### Concepts to learn

1. **Event loop notifications with `eventfd`**

   A readable eventfd signals pending activity. Its counter does not carry completed payloads or connection identities.  
   **Book background** — *The Linux Programming Interface* · §63.2.3, p. 1341  
   **Also** — [eventfd(2)](https://man7.org/linux/man-pages/man2/eventfd.2.html), [epoll(7)](https://man7.org/linux/man-pages/man7/epoll.7.html)

2. **Mutexes and memory visibility**

   Synchronize access to the result queue so a consumer observes complete objects with valid lifetimes.  
   **Book** — *C++ Concurrency in Action* · §3.2.1 · §5.3.3  
   **Also** — [std::mutex](https://en.cppreference.com/w/cpp/thread/mutex)

3. **Bounded queues and backpressure**

   A saturated worker queue must not block the only thread able to drain socket output. Define what happens to new requests.  
   **Books** — [*Site Reliability Engineering* · Ch. 22 · Queue Management](https://sre.google/sre-book/addressing-cascading-failures/) · *C++ Concurrency in Action* · §4.1.2  
   **Also** — [condition_variable::wait](https://en.cppreference.com/w/cpp/thread/condition_variable/wait)

4. **Event notification and acquire-release synchronization**

   The event notification and the synchronization protecting memory serve different purposes. Understand the acquire and release relationship before replacing a lock.  
   **Book** — *C++ Concurrency in Action* · §5.3.3 · §5.3.6  
   **Also** — [std::memory_order](https://en.cppreference.com/w/cpp/atomic/memory_order), [Linux — Memory barriers](https://docs.kernel.org/core-api/wrappers/memory-barriers.html)

5. **Optional · shared ownership and late replies**

   Try a version with a `std::shared_ptr` owning the connection state and a `std::weak_ptr` in queued callbacks. A weak pointer observes an owner without prolonging its life. Attempt to acquire a live owner before delivery. Still check cancellation and protect mutable fields. Compare this with the generation approach.  
   **Book background** — *Effective Modern C++* · Items 19–20, 31  
   **Also** — [Weak ownership](https://en.cppreference.com/w/cpp/memory/weak_ptr.html)

**Scope** — Bound both queues. Simulate jobs without sockets and keep result data separate from notifications.

[Project N03](#N03%20%C2%B7%20Event-driven%20HTTP%2F1.1%20file%20server) · [All projects](#Projects)

---

<a id="build-http-check-an-https-connection"></a>

### N03f · Verify an HTTPS server certificate and hostname · Optional

**Platform** — Linux or macOS · C or C++ and OpenSSL 3

#### Description

Write a blocking HTTPS test client for a loopback TLS endpoint in front of your HTTP server. Use the library for TLS, a dedicated test trust store and a test certificate for a known local name. Send one request only after peer and name verification succeed.

#### Expected behavior

The trusted name returns the same response body as the local HTTP service. A different expected name and an untrusted issuer both stop the client before it sends the request. Report verification errors separately from HTTP status codes.

#### Concepts to learn

1. **TLS handshakes and HTTP transport**

   TLS authenticates the peer according to its configuration and protects bytes in transit. HTTP still owns message boundaries and status codes. Compare connection establishment, the TLS handshake and the first application byte. The book’s SSL discussion is historical background.  
   **Book background** — *Computer Networking* · §8.6 · Securing TCP Connections  
   **Also** — [OpenSSL · blocking TLS client](https://docs.openssl.org/3.5/man7/ossl-guide-tls-client-block/) · [RFC 8446 · TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446.html)

2. **Certificate trust and hostname validation**

   Check the certificate chain against trusted issuers and verify the expected DNS name. Server name indication helps a server choose a certificate. It does not perform the client’s identity check. Do not disable verification to make a test pass.  
   **Book background** — *Computer Networking* · §8.6  
   **Also** — [OpenSSL · expected host](https://docs.openssl.org/3.5/man3/SSL_set1_host/) · [OpenSSL · verification mode](https://docs.openssl.org/3.5/man3/SSL_CTX_set_verify/)

**Scope** — Use a local test endpoint with disposable credentials. Keep private keys out of source control. Handle partial I/O. Leave cryptographic primitives, public deployment and nonblocking TLS out of scope.

[Project N03](#N03%20%C2%B7%20Event-driven%20HTTP%2F1.1%20file%20server) · [All projects](#Projects)

---

<a id="build-http-final" data-legacy="15final"></a>

### N03 final · Serve HTTP files with an event loop and worker threads

**Platform** — Linux · C++20

#### Description

Build `tinyhttp`. Reuse the partial-write bookkeeping and queue limits from 12. Keep the HTTP parser separate from the length-prefixed decoder. Use the event loop for socket reads, writes and timeouts. Send file work to the workers. Let a client issue more requests on the same connection. If a client leaves, ensure its delayed result cannot reach the next user of that socket number.

If you built the HTTPS client, replay a request through a local TLS terminator and directly over loopback. Record where plaintext begins and which component checks the peer.

#### Expected behavior

A slow file request is pending when a second client asks for a missing page. The second client can receive `404` while the first waits.

#### Concepts to learn

1. **Persistent HTTP connections**

   Both sides need an unambiguous response boundary. A HEAD response carries no body even with a nonzero representation length.  
   **Book** — *Computer Networking* · §§2.2.2–2.2.3  
   **Also** — [RFC 9112 — HTTP/1.1 framing §9.3](https://www.rfc-editor.org/rfc/rfc9112.html#section-9.3), [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html)

2. **File job ownership and lifetime**

   A worker cannot retain a borrowed slice into a parser buffer that the event loop will reuse. Define who owns each request.  
   **Books** — *A Tour of C++* · §15.3, p. 201 · *C++ Concurrency in Action* · §2.2  
   **Also** — [std::span](https://en.cppreference.com/w/cpp/container/span), [C++ linkage](https://en.cppreference.com/w/cpp/language/language_linkage)

3. **Late results and connection identity**

   The operating system can reuse a descriptor number after a connection closes. Give each new connection its own identity. Return a worker’s result only if that identity still matches the live connection.  
   **Book** — *The Linux Programming Interface* · §63.4.4, p. 1363  
   **Also** — [epoll_ctl(2)](https://man7.org/linux/man-pages/man2/epoll_ctl.2.html), [epoll_wait(2)](https://man7.org/linux/man-pages/man2/epoll_wait.2.html)

4. **Ordered result delivery**

   An eventfd wakeup tells the loop to inspect completed work. The result queue carries the payloads and preserves ownership.  
   **Books** — *C++ Concurrency in Action* · §4.1.2 · *The Linux Programming Interface* · §63.4.3, p. 1358  
   **Also** — [eventfd(2)](https://man7.org/linux/man-pages/man2/eventfd.2.html), [std::mutex](https://en.cppreference.com/w/cpp/thread/mutex)

5. **Event loop timeout integration**

   A single next-expiration event can service many clients. Discard expired heap entries for cancelled requests.  
   **Books** — [*Open Data Structures* · §10.1](https://opendatastructures.org/ods-cpp/10_Heaps.html) · *The Linux Programming Interface* · §23.7, p. 507  
   **Also** — [std::priority_queue](https://en.cppreference.com/w/cpp/container/priority_queue), [timerfd_create(2)](https://man7.org/linux/man-pages/man2/timerfd_create.2.html)

6. **Slow clients and backpressure**

   Track the unsent headers and file extent separately. Limit memory and outstanding jobs when the socket cannot drain.  
   **Books** — *Computer Networking* · §3.5.5 · [*Site Reliability Engineering* · Ch. 22 · Queue Management](https://sre.google/sre-book/addressing-cascading-failures/)  
   **Also** — [tcp(7)](https://man7.org/linux/man-pages/man7/tcp.7.html), [send(2)](https://man7.org/linux/man-pages/man2/send.2.html)

7. **Optional · alternative event loop backends**

   After M01d, isolate registration, waiting and removal behind the event interface. Replace Linux timer and notification descriptors with macOS timer filters and a wakeup pipe. Replay one pipelined request and one disconnected client on both platforms. Keep the rest of the server unchanged.  
   **Book background** — *Advanced Mac OS X Programming* · Ch. 16  
   **Also** — [Apple · kqueue and kevent](https://developer.apple.com/library/archive/documentation/System/Conceptual/ManPages_iPhoneOS/man2/kqueue.2.html), [epoll(7)](https://man7.org/linux/man-pages/man7/epoll.7.html)

**Scope** — Loopback HTTP/1.1, GET and HEAD, a fixed route table and one active response per connection. Keep unread bytes for the next request. Close on ambiguous framing.

[Project N03](#N03%20%C2%B7%20Event-driven%20HTTP%2F1.1%20file%20server) · [All projects](#Projects)

---

<a id="project-pages" data-legacy="6"></a>

## K01 · Buddy and slab allocator simulator

**Path** — OS and Kernels

**Builds on** — [05](#05%20%C2%B7%20Memory%20allocator%20library%20in%20C) · [06](#06%20%C2%B7%20Virtual%20memory%20and%20page%20replacement%20simulator)

Model the other side of memory management. Start with a fixed supply of physical pages, give out groups of them and subdivide some groups into small reusable objects.

**First pass** — Use two object sizes. Track how many pages each object cache retains.

- [K01a · Track physical page allocation with a bitmap](#K01a%20%C2%B7%20Track%20physical%20page%20allocation%20with%20a%20bitmap)
- [K01b · Implement buddy allocation for contiguous pages](#K01b%20%C2%B7%20Implement%20buddy%20allocation%20for%20contiguous%20pages)
- [K01c · Implement a slab cache for fixed-size objects](#K01c%20%C2%B7%20Implement%20a%20slab%20cache%20for%20fixed-size%20objects)
- **[K01 final · Combine buddy page allocation with slab object caches](#K01%20final%20%C2%B7%20Combine%20buddy%20page%20allocation%20with%20slab%20object%20caches)**

**Read and investigate** — Start at a page request in [Linux · page_alloc.c](https://github.com/torvalds/linux/blob/master/mm/page_alloc.c). Find where an order is chosen or consumed. Identify one allocation decision your model deliberately omits.

[Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions)

---

<a id="build-pages-track-free-physical-pages" data-legacy="6a"></a>

### K01a · Track physical page allocation with a bitmap

**Platform** — macOS or Linux · C17

#### Description

Represent each frame by a number and mark a few as reserved. Accept requests to claim or return a frame and report the longest uninterrupted run of free frames.

#### Expected behavior

If frames 0 and 4 are reserved in a collection numbered 0–7, the largest free run has length 3.

#### Concepts to learn

1. **Physical page frames and reserved ranges**

   Frames describe physical storage. A reserved range creates a hole even if neighboring frame numbers exist.  
   **Book** — *Linux Kernel Development* · Ch. 12, pp. 231–237  
   **Also** — [Linux — Physical memory](https://docs.kernel.org/mm/physical_memory.html)

2. **Bitmap allocation of contiguous frames**

   A bit records availability. Range allocation needs contiguous free positions and must account for the bitmap’s last partial word.  
   **Book** — *C Interfaces and Implementations* · §13.2, p. 202  
   **Also** — [Linux — Bitmap operations](https://docs.kernel.org/core-api/kernel-api.html)

3. **Linux free areas and page orders**

   Locate where Linux tracks free areas by order. Contrast that organization with scanning a flat bitmap.  
   **Book** — [*Linux Virtual Memory* · §§6.1–6.3](https://www.kernel.org/doc/gorman/html/understand/understand009.html)  
   **Also** — [Linux — Page allocator source](https://github.com/torvalds/linux/blob/master/mm/page_alloc.c)

**Scope** — Use one bit per frame. Reject duplicate returns and attempts to release reserved frames.

[Project K01](#K01%20%C2%B7%20Buddy%20and%20slab%20allocator%20simulator) · [All projects](#Projects)

---

<a id="build-pages-split-and-merge-page-blocks" data-legacy="6b"></a>

### K01b · Implement buddy allocation for contiguous pages

**Platform** — macOS or Linux · C17

#### Description

Build a buddy allocator. Divide a large block into equal halves until one half is small enough for a request. Merge a free block only with its matching half, its buddy, when that half is also free.

#### Expected behavior

A request for three pages takes four. Freeing both halves of an eight-page block makes all eight available together.

#### Concepts to learn

1. **Power-of-two block orders**

   An order identifies a power of two. An order-0 block has one page, order 1 has two and order 2 has four. Splitting one order-2 block creates two order-1 buddies.  
   **Book** — [*Linux Virtual Memory* · §§6.1–6.3](https://www.kernel.org/doc/gorman/html/understand/understand009.html)  
   **Also** — [Ginger Bill — Buddy allocators](https://www.gingerbill.org/article/2021/12/02/memory-allocation-strategies-006/)

2. **Buddy lookup and block merging**

   A block has exactly one same-order sibling relative to its region base. Only two free buddies can merge.  
   **Book** — [*Linux Virtual Memory* · §§6.1–6.3](https://www.kernel.org/doc/gorman/html/understand/understand009.html)  
   **Also** — [Ginger Bill — Buddy allocators](https://www.gingerbill.org/article/2021/12/02/memory-allocation-strategies-006/), [Linux — Intrusive linked lists](https://docs.kernel.org/core-api/list.html)

3. **Page fragmentation and allocation failure**

   A request can fail even when enough pages are free in total. Measure the gap between requested and assigned pages.  
   **Books** — *CS:APP* · §9.9.4, p. 846 · [*OSTEP* · §17.4](https://pages.cs.wisc.edu/~remzi/OSTEP/vm-freespace.pdf#page=13)  
   **Also** — [Linux — Physical memory](https://docs.kernel.org/mm/physical_memory.html)

**Scope** — Begin with a power-of-two number of pages. Report free blocks grouped by size.

[Project K01](#K01%20%C2%B7%20Buddy%20and%20slab%20allocator%20simulator) · [All projects](#Projects)

---

<a id="build-pages-build-a-cache-of-equal-sized-objects" data-legacy="6c"></a>

### K01c · Implement a slab cache for fixed-size objects

**Platform** — macOS or Linux · C17

#### Description

Reuse the slot size and alignment rules from 05c. Divide pages into slots for records of one type. A page or group of pages used this way is called a slab. Report which slabs are empty, partially occupied or full as records come and go. Run the same sequence with two record layouts and show how padding changes the number of slots that fit.

#### Expected behavior

If each slab holds four objects, the fifth live object requires another slab. Releasing that object leaves one slab empty.

#### Concepts to learn

1. **Object reuse in slab caches**

   A cache groups objects of one layout so repeated requests can reuse existing storage.  
   **Book** — *Linux Kernel Development* · Ch. 12, pp. 245–249  
   **Also** — [Linux — Slab allocation](https://docs.kernel.org/mm/slab.html)

2. **Slot alignment and free-list links**

   Account for object alignment and room for a free-list link when a slot is unused.  
   **Book** — [*Linux Virtual Memory* · §8.2.3 · tracking free objects](https://www.kernel.org/doc/gorman/html/understand/understand011.html)  
   **Also** — [Ginger Bill — Pool allocators](https://www.gingerbill.org/article/2019/02/16/memory-allocation-strategies-004/), [C object model](https://en.cppreference.com/w/c/language/object.html)

3. **Slot reuse and empty slab reclamation**

   Releasing one object makes a slot available. Returning a backing page requires accounting for all its live objects.  
   **Book** — [*Linux Virtual Memory* · §§8.1.7–8.1.8](https://www.kernel.org/doc/gorman/html/understand/understand011.html)  
   **Also** — [Linux — Memory allocation guide](https://docs.kernel.org/core-api/memory-allocation.html)

4. **Type-checked helpers with `static inline`**

   Use a `static inline` function for a repeated slot calculation in a private header. Its parameters have types and each argument is evaluated once. A function-like macro substitutes argument text and can repeat a side effect. The compiler decides whether to inline a call.  
   **Books** — [*Beej’s Guide to C* · §19.5.1](https://beej.us/guide/bgc/html/split/the-c-preprocessor.html#macros-with-one-argument) · [*Beej’s Guide to C* · §41.1.1](https://beej.us/guide/bgc/html/split/function-specifiers-alignment-specifiersoperators.html#inline-for-speedmaybe)  
   **Also** — [GCC · repeated side effects](https://gcc.gnu.org/onlinedocs/cpp/Duplication-of-Side-Effects.html), [inline functions](https://en.cppreference.com/w/c/language/inline.html)

**Scope** — Use ordinary allocated memory to simulate several slabs. Respect each record’s alignment.

[Project K01](#K01%20%C2%B7%20Buddy%20and%20slab%20allocator%20simulator) · [All projects](#Projects)

---

<a id="build-pages-final" data-legacy="6final"></a>

### K01 final · Combine buddy page allocation with slab object caches

**Platform** — macOS or Linux · C17

#### Description

Build a memory manager that handles both page requests and object requests. Supply new slabs from the buddy allocator. Return empty slabs when a page request needs space. Print successful allocations, unused space from rounding and failed requests.

#### Expected behavior

After returning an empty slab to the page allocator, a request for one page succeeds without taking space from any live object.

#### Concepts to learn

1. **Page frame ownership**

   Each managed page must have exactly one owner at a time, including pages held in free lists and partial slabs.  
   **Book** — [*xv6* · §§3.4–3.5, p. 37](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=37)  
   **Also** — [Linux — Physical memory](https://docs.kernel.org/mm/physical_memory.html), [Linux — Page allocator source](https://github.com/torvalds/linux/blob/master/mm/page_alloc.c)

2. **Contiguous page allocation and release**

   Track the order of each granted run so release can restore the correct block and attempt merging.  
   **Book** — [*Linux Virtual Memory* · §§6.1–6.3](https://www.kernel.org/doc/gorman/html/understand/understand009.html)  
   **Also** — [Ginger Bill — Buddy allocators](https://www.gingerbill.org/article/2021/12/02/memory-allocation-strategies-006/)

3. **Slab retention and memory pressure**

   An empty cached page can satisfy a future object request or be returned to the page allocator to help a larger request.  
   **Book** — [*Linux Virtual Memory* · §§8.1.7–8.1.8](https://www.kernel.org/doc/gorman/html/understand/understand011.html)  
   **Also** — [Linux — Slab allocation](https://docs.kernel.org/mm/slab.html)

4. **Linux page allocation, `kmalloc` and `vmalloc`**

   Connect the model to kmalloc, vmalloc and page allocations. Separate physical contiguity from the question of whether an allocation may sleep.  
   **Books** — *Linux Kernel Development* · Ch. 12, pp. 238–244 · [*Linux Device Drivers* · §8.1.1](https://lwn.net/images/pdf/LDD3/ch08.pdf)  
   **Also** — [Linux — Memory allocation guide](https://docs.kernel.org/core-api/memory-allocation.html)

**Scope** — Simulate two object sizes and one physical region. Keep virtual address translation separate.

[Project K01](#K01%20%C2%B7%20Buddy%20and%20slab%20allocator%20simulator) · [All projects](#Projects)

---

<a id="project-filesystem" data-legacy="16"></a>

## S01 · Block-based filesystem in a disk image

**Path** — OS and Kernels / Distributed Systems (optional)

**Builds on** — [03](#03%20%C2%B7%20Least%20recently%20used%20%28LRU%29%20cache%20in%20C)

Treat a regular file as a miniature disk. Store names, contents and information about free space so that the files can be found after your program exits.

**First pass** — Reuse the slot bitmap from 03c to mark free blocks in one image file. A writable B-tree and crash recovery can wait.

- [S01a · Identify hard links by walking a directory tree](#S01a%20%C2%B7%20Identify%20hard%20links%20by%20walking%20a%20directory%20tree)
- [S01b · Compare buffered file copying with memory-mapped copying](#S01b%20%C2%B7%20Compare%20buffered%20file%20copying%20with%20memory-mapped%20copying)
- [S01c · Implement block I/O on a disk image](#S01c%20%C2%B7%20Implement%20block%20I%2FO%20on%20a%20disk%20image)
- [S01d · Map directory entries to inodes and data blocks](#S01d%20%C2%B7%20Map%20directory%20entries%20to%20inodes%20and%20data%20blocks)
- **[S01 final · Implement file storage and hard links in a disk image](#S01%20final%20%C2%B7%20Implement%20file%20storage%20and%20hard%20links%20in%20a%20disk%20image)**

**Read and investigate** — Find a page boundary in [SQLite’s file format](https://www.sqlite.org/fileformat.html). Truncate a disposable copy of your image by one block. Show which consistency check detects the missing data and keep the original intact.

[Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions)

---

<a id="build-filesystem-find-names-that-refer-to-the-same-file" data-legacy="16a"></a>

### S01a · Identify hard links by walking a directory tree

**Platform** — Linux · C17

#### Description

Walk a directory tree. Print each entry’s type, size, link count and inode number. An inode stores information about a file separately from its name. A hard link gives the same file another name.

#### Expected behavior

Two names with the same device and inode identify one file. Removing one name leaves the other usable.

#### Concepts to learn

1. **File metadata, inode numbers and link counts**

   The name belongs to a directory entry. Multiple entries may resolve to the same inode, and a symlink has its own metadata.  
   **Book** — *The Linux Programming Interface* · §15.1, p. 279  
   **Also** — [stat(2)](https://man7.org/linux/man-pages/man2/stat.2.html), [Kerrisk · t_stat.c](https://man7.org/tlpi/code/online/dist/files/t_stat.c.html)

2. **Recursive directory traversal**

   Readdir can omit file type information. Handle dot entries and make symlink behavior explicit.  
   **Book** — *The Linux Programming Interface* · §§18.8–18.9, p. 352  
   **Also** — [readdir(3)](https://man7.org/linux/man-pages/man3/readdir.3.html), [Linux — Pathname lookup](https://docs.kernel.org/filesystems/path-lookup.html)

3. **Linux virtual filesystem (VFS) interfaces**

   Linux’s virtual filesystem (VFS) supplies common operations such as open and read. Different filesystems implement those operations using their own storage layouts.  
   **Books** — *The Linux Programming Interface* · §14.5, p. 259 · *Linux Kernel Development* · Ch. 13, pp. 275–278  
   **Also** — [Linux — Virtual filesystem](https://docs.kernel.org/filesystems/vfs.html)

**Scope** — Read a test tree you control. Skip following symbolic links, which point to paths.

[Project S01](#S01%20%C2%B7%20Block-based%20filesystem%20in%20a%20disk%20image) · [All projects](#Projects)

---

<a id="build-filesystem-copy-through-a-buffer-or-a-memory-mapping" data-legacy="16b"></a>

### S01b · Compare buffered file copying with memory-mapped copying

**Platform** — Linux · C17

#### Description

Copy a file in two ways. First use a temporary byte array and read/write calls. Then map the input into memory so the program can access file contents through addresses. Compare both outputs with the original.

#### Expected behavior

An empty file and a file one byte larger than a page must both copy exactly.

#### Concepts to learn

1. **Partial file reads and writes**

   A successful read or write may move fewer bytes than requested. Update offsets only for bytes actually transferred.  
   **Books** — *The Linux Programming Interface* · §§4.4–4.5, p. 79 · *CS:APP* · §10.5.1, p. 897  
   **Also** — [read(2)](https://man7.org/linux/man-pages/man2/read.2.html), [write(2)](https://man7.org/linux/man-pages/man2/write.2.html), [Kerrisk · copy.c](https://man7.org/tlpi/code/online/dist/fileio/copy.c.html)

2. **File-backed memory mappings**

   File reads and mapped accesses can both use the page cache. Accessing an untouched mapped page can cause a fault.  
   **Book** — *The Linux Programming Interface* · §49.4, p. 1024 · §13.1, p. 233  
   **Also** — [mmap(2)](https://man7.org/linux/man-pages/man2/mmap.2.html), [Linux — Page cache](https://docs.kernel.org/mm/page_cache.html)

3. **Writeback and data persistence**

   Finishing a copy into memory does not define when durable storage has accepted the changes.  
   **Book** — *The Linux Programming Interface* · §13.3, p. 239 · §49.5, p. 1031  
   **Also** — [fsync(2)](https://man7.org/linux/man-pages/man2/fsync.2.html)

**Scope** — Use a new regular output file. Handle zero length without creating an empty mapping.

[Project S01](#S01%20%C2%B7%20Block-based%20filesystem%20in%20a%20disk%20image) · [All projects](#Projects)

---

<a id="build-filesystem-treat-an-image-as-numbered-blocks" data-legacy="16c"></a>

### S01c · Implement block I/O on a disk image

**Platform** — Linux · C17

#### Description

Create a regular file with a fixed number of equal-sized blocks. Read and replace a block by number. Reserve part of the file for a bitmap that says which blocks are in use. Use the same block interface for an in-memory array and a file. Apply an identical sequence of block writes to both and compare reads, including the last valid block and the first out-of-range block.

#### Expected behavior

With 512-byte blocks numbered from zero, block 3 starts at byte 1,536. Writing it must leave block 4 unchanged.

#### Concepts to learn

1. **Positioned reads and writes**

   Explicit byte offsets let two operations address different blocks without mutating a shared file position.  
   **Book** — *The Linux Programming Interface* · §5.6, p. 98  
   **Also** — [pread(2)](https://man7.org/linux/man-pages/man2/pread.2.html)

2. **Block offsets and arithmetic bounds**

   Validate both the block number and the multiplication that turns it into a byte position.  
   **Book** — *CS:APP* · §2.3.1, p. 84 · §2.3.4, p. 96  
   **Also** — [GCC builtins](https://gcc.gnu.org/onlinedocs/gcc/Integer-Overflow-Builtins.html)

3. **Free block tracking and allocation metadata**

   Reserve space for the filesystem's own structures. A free-space bitmap must never offer those blocks for user data.  
   **Books** — [*OSTEP* · §40.5](https://pages.cs.wisc.edu/~remzi/OSTEP/file-implementation.pdf#page=10) · [*xv6* · §10.7, p. 95](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=95)  
   **Also** — [Linux — Bitmap operations](https://docs.kernel.org/core-api/kernel-api.html), [xv6 · fs.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/fs.c)

4. **Block device abstraction and interchangeable backends**

   Pair read and write operations with either memory or a file descriptor as their context. Specify a common block size, valid range and failure result. The owner keeps each context alive through every call. The file implementation must account for short transfers before reporting a full block.  
   **Books** — [*Beej’s Guide to C* · §23.7](https://beej.us/guide/bgc/html/split/pointers-iii-pointers-to-pointers-and-more.html#pointers-to-functions) · *C Interfaces and Implementations* · §§2.1–2.4  
   **Also** — [pread(2) and pwrite(2)](https://man7.org/linux/man-pages/man2/pread.2.html)

**Scope** — One small image and one writer. Reject invalid block numbers. Keep real disks out of the experiment.

[Project S01](#S01%20%C2%B7%20Block-based%20filesystem%20in%20a%20disk%20image) · [All projects](#Projects)

---

<a id="build-filesystem-connect-filenames-to-stored-data" data-legacy="16d"></a>

### S01d · Map directory entries to inodes and data blocks

**Platform** — Linux · C17

#### Description

Build an in-memory directory mapping names to inode numbers. Each inode records which blocks hold its data. Support create, find, link and remove operations. Display which blocks are still in use.

#### Expected behavior

Create `a`, link it as `b` and remove `a`. The blocks remain allocated until `b` is also removed.

#### Concepts to learn

1. **Directory entries and inode lookup**

   Mapping names to inode numbers lets several names refer to one object. Keep name lookup separate from block lookup.  
   **Book** — [*OSTEP* · §40.4](https://pages.cs.wisc.edu/~remzi/OSTEP/file-implementation.pdf#page=8)  
   **Also** — [Linux · ext4 directory records](https://docs.kernel.org/filesystems/ext4/directory.html)

2. **Logical and physical block addressing**

   Translate the logical block inside a file to a data block. The last block can be only partially occupied.  
   **Book** — [*xv6* · §§10.8–10.9, p. 95](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=95)  
   **Also** — [xv6 · fs.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/fs.c)

3. **Hard link counts and block reclamation**

   Removing one name need not release the underlying object. Define when its data blocks can be returned to the free map.  
   **Book** — *The Linux Programming Interface* · §§18.1–18.2, p. 339  
   **Also** — [link(2)](https://man7.org/linux/man-pages/man2/link.2.html), [unlink(2)](https://man7.org/linux/man-pages/man2/unlink.2.html), [Kerrisk · t_unlink.c](https://man7.org/tlpi/code/online/dist/dirs_links/t_unlink.c.html)

4. **Optional · B-tree and B+ tree indexes**

   A B-tree groups many keys per node to reduce storage reads. A B+ tree keeps values at the leaves and uses upper keys to guide searches. Sketch a root and two leaves for a sorted directory. Compare the number of blocks examined for a lookup with a flat scan. Leave a writable tree for a storage specialization.  
   **Book background** — *Open Data Structures* · §14.2 · *DDIA* · Ch. 3 · B-Trees  
   **Also** — [SQLite · B-tree pages](https://www.sqlite.org/fileformat.html)

**Scope** — One directory and fixed-size arrays. Each inode stores block numbers directly. Ignore open files.

[Project S01](#S01%20%C2%B7%20Block-based%20filesystem%20in%20a%20disk%20image) · [All projects](#Projects)

---

<a id="build-filesystem-final" data-legacy="16final"></a>

### S01 final · Implement file storage and hard links in a disk image

**Platform** — Linux · C17

#### Description

Build `imgfs` with format, list, put, get, link and remove commands. Save the directory, inode table, free-space bitmap and data blocks in the image. Open it again for every command. Run the directory operations against the memory implementation first. For the persistent version encode each field with a fixed width and byte order and reject an unknown format version on reopen.

#### Expected behavior

Store a file as `a`. Add name `b`, remove `a`, exit and retrieve `b`. Its bytes should match the original.

#### Concepts to learn

1. **Superblock and on-disk layout**

   Record the block size, region offsets and format version in a superblock. Specify field widths without relying on C struct padding.  
   **Book** — [*OSTEP* · §§40.2–40.3](https://pages.cs.wisc.edu/~remzi/OSTEP/file-implementation.pdf#page=2)  
   **Also** — [SQLite file format](https://www.sqlite.org/fileformat.html)

2. **Inode and block allocation consistency**

   A live inode must reference only allocated data blocks. Reclaim blocks when the final name disappears in this closed-file model.  
   **Books** — [*xv6* · §10.7, p. 95](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=95) · [*OSTEP* · §40.5](https://pages.cs.wisc.edu/~remzi/OSTEP/file-implementation.pdf#page=10)  
   **Also** — [xv6 · fs.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/fs.c), [Linux — Bitmap operations](https://docs.kernel.org/core-api/kernel-api.html)

3. **Filename, hard link and unlink semantics**

   The directory owns names while inodes own metadata. A hard link should not silently duplicate the data.  
   **Books** — *The Linux Programming Interface* · §§18.1–18.4, p. 339 · [*OSTEP* · §40.4](https://pages.cs.wisc.edu/~remzi/OSTEP/file-implementation.pdf#page=8)  
   **Also** — [Linux — Virtual filesystem](https://docs.kernel.org/filesystems/vfs.html), [link(2)](https://man7.org/linux/man-pages/man2/link.2.html)

4. **Crash consistency during filesystem updates**

   Trace which blocks change during one create or unlink. Identify the interruption points where a future journal would need to protect the update.  
   **Books** — [*xv6* · §§10.4–10.6, p. 92](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=92) · [*OSTEP* · §42.1](https://pages.cs.wisc.edu/~remzi/OSTEP/file-journaling.pdf#page=2)  
   **Also** — [xv6 · log.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/log.c)

**Scope** — Use one fixed-size image and one flat directory. Compare the recovered file with the original using the two reading methods from S01b. Require consistency after a clean close. Mounting and crash recovery can wait.

[Project S01](#S01%20%C2%B7%20Block-based%20filesystem%20in%20a%20disk%20image) · [All projects](#Projects)

---

<a id="project-module" data-legacy="11"></a>

## K02 · Linux character device for system status snapshots

**Path** — OS and Kernels

**Environment** — Linux guest  
**Builds on** — [11](#11%20%C2%B7%20Process%20monitoring%20and%20scheduling%20in%20xv6) · [09](#09%20%C2%B7%20Parallel%20file%20search%20engine%20in%20C%2B%2B)

Make a file under `/dev` whose contents come from kernel code you write. An ordinary program can read it like a text file. Each time a program opens it, the device records a fresh snapshot. Start in a disposable Linux virtual machine.

**First pass** — Follow a device read through an operations table before adding multiple writers.

- [K02a · Build, load and unload a Linux kernel module](#K02a%20%C2%B7%20Build%2C%20load%20and%20unload%20a%20Linux%20kernel%20module)
- [K02b · Manage dynamically allocated records in a Linux kernel list](#K02b%20%C2%B7%20Manage%20dynamically%20allocated%20records%20in%20a%20Linux%20kernel%20list)
- [K02c · Implement a read-only Linux character device](#K02c%20%C2%B7%20Implement%20a%20read-only%20Linux%20character%20device)
- **[K02 final · Expose per-open status snapshots through a Linux device](#K02%20final%20%C2%B7%20Expose%20per-open%20status%20snapshots%20through%20a%20Linux%20device)**

**Read and investigate** — Follow [Linux · misc_open](https://github.com/torvalds/linux/blob/master/drivers/char/misc.c) to your installed operations table. Record when the meaning of `private_data` changes and check two independent opens.

[Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions)

---

<a id="build-module-load-and-unload-a-kernel-module" data-legacy="11a"></a>

### K02a · Build, load and unload a Linux kernel module

**Platform** — Disposable Linux VM · kernel C and userspace C

#### Description

A kernel module is code Linux can load while running. First build one that logs a count on load and a goodbye message on removal. Once that works, accept a starting count, reserve a small block of memory and release it on removal. Add an option that deliberately fails after the allocation. Compare the log after successful removal with the log after failed initialization. Both paths should release the allocation exactly once.

#### Expected behavior

Load with a starting value of 7. The log reports 7. A second run that deliberately fails after acquiring the resource must clean it up immediately.

#### Concepts to learn

1. **Kernel space and user space execution**

   An ordinary program requests services through system calls. A module runs inside the kernel itself, without the usual C library. A mistake can stop the whole guest, which is why this project uses a disposable virtual machine.  
   **Book** — [*Kernel Module Guide* · §5.1](https://sysprog21.github.io/lkmpg/) · [§5.3](https://sysprog21.github.io/lkmpg/)  
   **Also** — [Kernel module guide](https://sysprog21.github.io/lkmpg/)

2. **Kbuild and kernel module version compatibility**

   Kbuild is Linux’s build system. It supplies generated headers, settings and compiler options that match the running guest kernel. The host machine’s headers may describe a different kernel.  
   **Books** — [*Kernel Module Guide* · §4.7](https://sysprog21.github.io/lkmpg/) · [*Linux Device Drivers* · §2.4.1](https://lwn.net/images/pdf/LDD3/ch02.pdf)  
   **Also** — [Kbuild](https://docs.kernel.org/kbuild/modules.html)

3. **Kernel module signing**

   A successfully compiled module can still be rejected when the guest requires a trusted signature.  
   **Book** — [*Kernel Module Guide* · Ch. 33 · module signing](https://sysprog21.github.io/lkmpg/)  
   **Also** — [Module signing](https://docs.kernel.org/admin-guide/module-signing.html)

4. **Kernel logging and log levels**

   Log levels and a module prefix distinguish your lifecycle messages from unrelated kernel activity.  
   **Book** — [*Linux Device Drivers* · §4.2.1](https://lwn.net/images/pdf/LDD3/ch04.pdf)  
   **Also** — [printk](https://docs.kernel.org/core-api/printk-basics.html)

5. **Module initialization and error cleanup**

   Initialization can return an error to the loader. Release any resources already acquired before that return.  
   **Book** — [*Linux Device Drivers* · §§2.7.1–2.7.2](https://lwn.net/images/pdf/LDD3/ch02.pdf)  
   **Also** — [init_module(2)](https://man7.org/linux/man-pages/man2/init_module.2.html)

6. **Module unload and resource lifetime**

   An active reference can prevent normal removal. A successful exit path must release everything the module still owns.  
   **Books** — [*Kernel Module Guide* · §5.1](https://sysprog21.github.io/lkmpg/) · *Linux Kernel Development* · Ch. 17, pp. 353–354  
   **Also** — [delete_module(2)](https://man7.org/linux/man-pages/man2/delete_module.2.html)

7. **Kernel macros, attributes and conditional compilation**

   Follow `module_init` and `__init` in your build. A macro expands tokens before compilation. A compiler attribute can place code in a special section. Initialization memory may be reclaimed, so a later callback must never depend on it. Linux builds use GNU C extensions and kernel flags. Keep these annotations out of the portable library.  
   **Book background** — [*Linux Device Drivers* · §§2.7.1–2.7.2](https://lwn.net/images/pdf/LDD3/ch02.pdf)  
   **Also** — [Linux · language and extensions](https://docs.kernel.org/process/programming-language.html), [Linux · include/linux/init.h](https://raw.githubusercontent.com/torvalds/linux/master/include/linux/init.h), [Linux · include/linux/module.h](https://raw.githubusercontent.com/torvalds/linux/master/include/linux/module.h)

8. **Optional · variadic logging macros**

   A variadic macro accepts a varying number of arguments. Trace a `pr_info` call with a format string and a count through `pr_fmt` and `__VA_ARGS__`. Match the format to the actual type. Kernel format extensions differ from the C library’s `printf`.  
   **Books** — [*Beej’s Guide to C* · §19.5.3](https://beej.us/guide/bgc/html/split/the-c-preprocessor.html#macros-with-variable-arguments) · [*Linux Device Drivers* · §4.2.1](https://lwn.net/images/pdf/LDD3/ch04.pdf)  
   **Also** — [Linux · printk.h](https://github.com/torvalds/linux/blob/master/include/linux/printk.h), [Linux · format specifiers](https://docs.kernel.org/core-api/printk-formats.html), [GCC · variadic macros](https://gcc.gnu.org/onlinedocs/cpp/Variadic-Macros.html)

**Scope** — Use a disposable Linux guest with matching kernel headers and permission to load modules. Keep its signing policy. The deliberate error should reject the load cleanly.

[Project K02](#K02%20%C2%B7%20Linux%20character%20device%20for%20system%20status%20snapshots) · [All projects](#Projects)

---

<a id="build-module-keep-a-list-inside-the-kernel" data-legacy="11b"></a>

### K02b · Manage dynamically allocated records in a Linux kernel list

**Platform** — Disposable Linux VM · kernel C and userspace C

#### Description

Create a module that allocates named records, visits them in order and frees them on removal. Have it stop partway through setup on demand so that you can check the cleanup path. Place the list node after the name in the struct. Iterate with the kernel list helpers, print each enclosing record and verify the live count returns to zero on partial failure.

#### Expected behavior

Ask for four records and stop after two. Only the two created records should be released.

#### Concepts to learn

1. **Kernel allocation flags and sleep constraints**

   `kmalloc` supplies physically contiguous memory. `vmalloc` gives consecutive virtual addresses even when physical pages are scattered. `GFP_KERNEL` permits an allocation to sleep while waiting for memory. `GFP_ATOMIC` is for contexts that cannot sleep. Use ordinary load-time allocation here.  
   **Book** — [*Linux Device Drivers* · §8.1.1](https://lwn.net/images/pdf/LDD3/ch08.pdf) · [§5.5.2](https://lwn.net/images/pdf/LDD3/ch05.pdf)  
   **Also** — [Linux — Memory allocation guide](https://docs.kernel.org/core-api/memory-allocation.html)

2. **Intrusive Linux kernel lists**

   Embed a list node in each record. Here a node can be at a nonzero offset. Follow how the kernel recovers the record type and address. A removal-safe iterator preserves the next link during deletion by this loop. Concurrent changes still require synchronization. Safe removal during iteration demands a valid way to reach the next object.  
   **Book** — *Linux Kernel Development* · Ch. 6, pp. 85–96  
   **Also** — [Linux — Intrusive linked lists](https://docs.kernel.org/core-api/list.html)

3. **Partial initialization and cleanup paths**

   On a partially built list, exactly the successfully acquired records require cleanup. An initialization error must leave no published state.  
   **Book** — [*Linux Device Drivers* · §2.7.2](https://lwn.net/images/pdf/LDD3/ch02.pdf)  
   **Also** — [Linux — Coding style](https://docs.kernel.org/process/coding-style.html)

4. **Optional · GNU C statement expressions and `typeof`**

   In the matching `container_of` definition, locate the type check and the offset calculation. A GNU statement expression lets a block produce a value. `typeof` can refer to a member’s type without naming it explicitly. These constructs in the kernel macro go beyond the C17 dialect used earlier.  
   **Book background** — [*Beej’s Guide to C* · §§20.6–20.7](https://beej.us/guide/bgc/html/split/structs-ii-more-fun-with-structs.html#offsetof)  
   **Also** — [Linux · include/linux/container_of.h](https://raw.githubusercontent.com/torvalds/linux/master/include/linux/container_of.h), [GCC · statement expressions](https://gcc.gnu.org/onlinedocs/gcc/Statement-Exprs.html), [GCC · typeof](https://gcc.gnu.org/onlinedocs/gcc/Typeof.html)

**Scope** — A short private list. Allocate and free during module setup and teardown.

[Project K02](#K02%20%C2%B7%20Linux%20character%20device%20for%20system%20status%20snapshots) · [All projects](#Projects)

---

<a id="build-module-return-a-greeting-through-a-device-file" data-legacy="11c"></a>

### K02c · Implement a read-only Linux character device

**Platform** — Disposable Linux VM · kernel C and userspace C

#### Description

Register a read-only character device, a file whose reads are handled by the driver. Make `cat` print a greeting. Write a second program that reads only two bytes per call and reconstructs the same text. Find the declaration of `struct file_operations` in your kernel. Register a read callback and verify that two readers opening the device independently both start at the first byte.

Draw two paths through the device. Follow registration, publication and removal once per device. Follow open, read and release once per open file description. Mark where state lives and which operations can run concurrently.

#### Expected behavior

A device containing `hello` returns `he`, `ll`, `o`, then zero bytes to indicate the end.

#### Concepts to learn

1. **Miscellaneous device registration**

   Registration connects device identity to your file operations. Deregistration must respect the lifetime of the registered structure.  
   **Book background** — [*Kernel Module Guide* · §§6.3–6.4](https://sysprog21.github.io/lkmpg/)  
   **Also** — [Misc devices](https://docs.kernel.org/driver-api/misc_devices.html)

2. **Kernel-to-user data transfer**

   The read function copies at most the bytes requested, advances a position by the amount delivered and returns zero once the message is exhausted. Kernel helpers handle the crossing between address spaces.  
   **Books** — [*Linux Device Drivers* · §3.7](https://lwn.net/images/pdf/LDD3/ch03.pdf) · [*Kernel Module Guide* · Ch. 17 · user copies](https://sysprog21.github.io/lkmpg/)  
   **Also** — [Linux · libfs.c](https://github.com/torvalds/linux/blob/master/fs/libfs.c), [Kernel user copies](https://docs.kernel.org/kernel-hacking/hacking.html)

3. **Open file descriptions and read offsets**

   Independent opens can have different offsets while duplicated descriptors can share one.  
   **Books** — *The Linux Programming Interface* · §5.4, p. 94 · [*Linux Device Drivers* · §3.3.2](https://lwn.net/images/pdf/LDD3/ch03.pdf)  
   **Also** — [open(2)](https://man7.org/linux/man-pages/man2/open.2.html)

4. **Device and module lifetime**

   Distinguish keeping an object alive from protecting its mutable fields against concurrent access.  
   **Books** — [*Linux Device Drivers* · §14.1.1.3](https://lwn.net/images/pdf/LDD3/ch14.pdf) · *Linux Kernel Development* · Ch. 17, pp. 353–354  
   **Also** — [Linux — Reference counts](https://docs.kernel.org/core-api/kref.html), [Linux · refcount and atomic operations](https://docs.kernel.org/core-api/refcount-vs-atomic.html)

5. **VFS dispatch through file operation tables**

   The virtual filesystem (VFS) routes a read through an operation table. Use designated initializers, which name the fields being set, for `.owner` and `.read`. Match the callback signature in the target headers. Compare the shared table with the per-open context in `struct file`. Check the VFS rules for omitted methods.  
   **Books** — [*Linux Device Drivers* · §§3.3.1–3.3.2](https://lwn.net/images/pdf/LDD3/ch03.pdf) · [*Beej’s Guide to C* · §20.1](https://beej.us/guide/bgc/html/split/structs-ii-more-fun-with-structs.html#initializers-of-nested-structs-and-arrays)  
   **Also** — [Linux · VFS file operations](https://docs.kernel.org/filesystems/vfs.html), [Linux · include/linux/fs.h](https://raw.githubusercontent.com/torvalds/linux/master/include/linux/fs.h), [Designated initializers](https://en.cppreference.com/w/c/language/struct_initialization.html)

6. **Hardware driver initialization, interrupts and DMA**

   A bus matches a device to a driver. Probe initializes per-device state and acquires resources before exposing operations. On removal, stop new requests, quiesce the hardware and outstanding callbacks, then release resources when their users are gone. A module can serve several devices. This software-only misc device has no hardware probe, IRQ or DMA requirement.  
   **Book** — [*Linux Device Drivers* · §§12.1.4–12.1.6](https://lwn.net/images/pdf/LDD3/ch12.pdf)  
   **Also** — [Linux · driver binding](https://docs.kernel.org/driver-api/driver-model/binding.html), [Linux · managed resources](https://docs.kernel.org/driver-api/driver-model/devres.html)

**Scope** — Use Linux’s miscellaneous device interface. One constant message, no hardware.

[Project K02](#K02%20%C2%B7%20Linux%20character%20device%20for%20system%20status%20snapshots) · [All projects](#Projects)

---

<a id="build-module-final" data-legacy="11final"></a>

### K02 final · Expose per-open status snapshots through a Linux device

**Platform** — Disposable Linux VM · kernel C and userspace C

#### Description

Combine the record list and character device. Whenever a program opens the device, save a sequence number, timestamp and record count for that open file. Write a C program that alternates short reads from two opens and prints both complete reports. Tie the snapshot to `file->private_data` in `.open`, read it through `.read` and release it in `.release`. Duplicate one descriptor and show that its copies share progress. Closing the first copy must leave the other usable.

#### Expected behavior

Open A gets sequence 8 and B gets 9. Finishing A after opening B still returns the rest of snapshot 8.

#### Concepts to learn

1. **Snapshot consistency at open time**

   Save a sequence number, a timestamp and the record count together when opening the file. A monotonic clock measures elapsed time independently of changes to the calendar. Giving the sequence number an atomic increment alone cannot make the entire report consistent.  
   **Books** — *The Linux Programming Interface* · §23.5.1, p. 491 · [*Linux Device Drivers* · §5.7.2](https://lwn.net/images/pdf/LDD3/ch05.pdf)  
   **Also** — [Linux — Timekeeping](https://docs.kernel.org/core-api/timekeeping.html), [Linux — Atomic types](https://docs.kernel.org/core-api/wrappers/atomic_t.html)

2. **Device initialization and registration order**

   Make the interface visible only when its state is usable. Undo acquired resources if registration fails.  
   **Book** — [*Linux Device Drivers* · §2.7.3](https://lwn.net/images/pdf/LDD3/ch02.pdf)  
   **Also** — [Kbuild](https://docs.kernel.org/kbuild/modules.html), [init_module(2)](https://man7.org/linux/man-pages/man2/init_module.2.html)

3. **Per-open state and partial reads**

   Keep a snapshot valid across partial reads on one file description while a second open obtains a different record.  
   **Books** — [*Linux Device Drivers* · §§3.5.1–3.5.2](https://lwn.net/images/pdf/LDD3/ch03.pdf) · [*Kernel Module Guide* · §6.2](https://sysprog21.github.io/lkmpg/)  
   **Also** — [open(2)](https://man7.org/linux/man-pages/man2/open.2.html), [Linux · libfs.c](https://github.com/torvalds/linux/blob/master/fs/libfs.c)

4. **Module references and device teardown**

   An active operation needs live data and live module code. The module owner reference keeps the code available. The last reference to an open file description determines when its release callback runs. Keep one snapshot per description and unwind a failed open locally. Account for both before permitting ordinary removal.  
   **Books** — *Linux Kernel Development* · Ch. 17, pp. 353–354 · [*Linux Device Drivers* · §14.1.1.3](https://lwn.net/images/pdf/LDD3/ch14.pdf)  
   **Also** — [Linux — Reference counts](https://docs.kernel.org/core-api/kref.html), [delete_module(2)](https://man7.org/linux/man-pages/man2/delete_module.2.html)

**Scope** — Use a clock that moves forward independently of wall-clock adjustments. Protect concurrent opens. Close both files before normal removal.

[Project K02](#K02%20%C2%B7%20Linux%20character%20device%20for%20system%20status%20snapshots) · [All projects](#Projects)

---

<a id="project-driver" data-legacy="17"></a>

## K03 · Linux character driver with a shared byte queue

**Path** — OS and Kernels

**Environment** — Linux guest  
**Builds on** — [K02](#K02%20%C2%B7%20Linux%20character%20device%20for%20system%20status%20snapshots)

Write a character device that passes bytes from one program to another in first-in, first-out (FIFO) order. A reader can sleep while the queue is empty and wake when data arrives.

**First pass** — Keep the queue driver as a portfolio candidate. Explain waiting, lifetime and teardown.

- [K03a · Implement device reads and writes for a single message](#K03a%20%C2%B7%20Implement%20device%20reads%20and%20writes%20for%20a%20single%20message)
- [K03b · Implement blocking reads and polling with kernel wait queues](#K03b%20%C2%B7%20Implement%20blocking%20reads%20and%20polling%20with%20kernel%20wait%20queues)
- [K03c · Cancel delayed kernel work during module removal](#K03c%20%C2%B7%20Cancel%20delayed%20kernel%20work%20during%20module%20removal)
- **[K03 final · Integrate blocking I/O, polling and a kernel byte queue](#K03%20final%20%C2%B7%20Integrate%20blocking%20I%2FO%2C%20polling%20and%20a%20kernel%20byte%20queue)**

**Read and investigate** — Read the first relevant stack in a [Linux · KASAN report](https://docs.kernel.org/dev-tools/kasan.html) and identify the access, allocation and release sites. In a disposable guest compare those roles with your own teardown. Run the pending-work removal test with lockdep if available. Use [Linux · KCSAN](https://docs.kernel.org/dev-tools/kcsan.html) for suspected races.

[Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions)

---

<a id="build-driver-store-one-message-in-a-device" data-legacy="17a"></a>

### K03a · Implement device reads and writes for a single message

**Platform** — Disposable Linux VM · kernel C and userspace C

#### Description

Build a device that saves one fixed-size message on write and returns it to another program on read. Define what the reader will see if a write copies only part of the message from the calling program.

For each access to the saved message, identify its execution context, the protected state and whether the operation can sleep. Stage the user copy separately from publishing the record. Have two writers alternate distinct patterns while a reader checks for mixed records.

#### Expected behavior

After a successful write of `ready`, a different process reads `ready`. A failed replacement must leave a consistent record.

#### Concepts to learn

1. **Data transfer between user and kernel space**

   A pointer supplied by an ordinary program can become inaccessible during a copy. Linux helpers such as `copy_from_user` report how many bytes were left uncopied. A return value of zero from that helper means the entire copy succeeded.  
   **Books** — [*Kernel Module Guide* · Ch. 17 · user copies](https://sysprog21.github.io/lkmpg/) · [*Linux Device Drivers* · §3.7](https://lwn.net/images/pdf/LDD3/ch03.pdf)  
   **Also** — [Kernel user copies](https://docs.kernel.org/kernel-hacking/hacking.html)

2. **Sleeping locks and spinlocks**

   A copy that can sleep affects the choice of lock and how long the critical section can be held.  
   **Books** — [*Linux Device Drivers* · §5.5.2](https://lwn.net/images/pdf/LDD3/ch05.pdf) · *Linux Kernel Development* · Ch. 10, pp. 183–187 & 197  
   **Also** — [Linux — Lock types](https://docs.kernel.org/locking/locktypes.html)

3. **Byte counts for partial transfers**

   When a copy stops partway, report the bytes actually transferred or preserve the old record under an explicit all-or-nothing policy.  
   **Book** — [*Linux Device Drivers* · §3.7](https://lwn.net/images/pdf/LDD3/ch03.pdf)  
   **Also** — [read(2)](https://man7.org/linux/man-pages/man2/read.2.html), [write(2)](https://man7.org/linux/man-pages/man2/write.2.html)

4. **User pointers and partial copy failures**

   Trace a `__user` pointer from the write callback to `copy_from_user`. This Linux annotation helps tools distinguish user addresses from kernel addresses. Copy helpers can fault and return the number of bytes left uncopied. For an all-or-nothing update, stage the new record in temporary storage and publish it only after a complete copy.  
   **Book** — [*Linux Device Drivers* · §3.7](https://lwn.net/images/pdf/LDD3/ch03.pdf)  
   **Also** — [Linux · Sparse address checks](https://docs.kernel.org/dev-tools/sparse.html), [Linux · include/linux/uaccess.h](https://raw.githubusercontent.com/torvalds/linux/master/include/linux/uaccess.h)

5. **Lock selection by execution context**

   A mutex allows its waiter to sleep. On a conventional non-RT build a spinlock protects short sections that cannot sleep. An interrupt on the same CPU can deadlock if it attempts to reacquire a held lock. Examine the IRQ-saving variant for that case. Local interrupt masking alone cannot exclude other CPUs. Check the target’s PREEMPT_RT rules before applying this reasoning.  
   **Book** — *Linux Kernel Development* · Ch. 10, pp. 183–188  
   **Also** — [Linux · lock types](https://docs.kernel.org/locking/locktypes.html), [Linux · kernel locking](https://docs.kernel.org/kernel-hacking/locking.html)

**Scope** — A separate module in a disposable guest. No waiting for messages yet.

[Project K03](#K03%20%C2%B7%20Linux%20character%20driver%20with%20a%20shared%20byte%20queue) · [All projects](#Projects)

---

<a id="build-driver-wake-a-waiting-reader" data-legacy="17b"></a>

### K03b · Implement blocking reads and polling with kernel wait queues

**Platform** — Disposable Linux VM · kernel C and userspace C

#### Description

Build a device with a single pending event. A write signals the event. A reader waits for it, consumes it and clears the flag. Make the same readiness visible through `poll` and `epoll`. Use one lock to protect the event state observed by readers and the poll callback. Test a second reader arriving just as the first consumes the event.

#### Expected behavior

With no event, a blocking read waits. A nonblocking read reports `EAGAIN`. A write makes the device readable.

#### Concepts to learn

1. **Wait queues and wakeup conditions**

   A wait queue tracks tasks sleeping until some condition changes. After a wakeup the reader must check the condition again. Another task may have already consumed the event.  
   **Book** — [*Linux Device Drivers* · §§6.2.1–6.2.3](https://lwn.net/images/pdf/LDD3/ch06.pdf)  
   **Also** — [Driver API](https://docs.kernel.org/driver-api/basics.html)

2. **Signals and system call restart**

   A signal can interrupt a blocked syscall. The caller may observe an error, partial progress or a restarted call.  
   **Book** — *The Linux Programming Interface* · §21.5, p. 442  
   **Also** — [signal(7)](https://man7.org/linux/man-pages/man7/signal.7.html)

3. **Nonblocking device reads**

   An open file description carries status flags. The same device must serve blocking and nonblocking clients.  
   **Books** — [*Linux Device Drivers* · §6.2](https://lwn.net/images/pdf/LDD3/ch06.pdf) · *The Linux Programming Interface* · §5.9, p. 103  
   **Also** — [open(2)](https://man7.org/linux/man-pages/man2/open.2.html)

4. **Locking constraints around sleep**

   Release locks that prevent another thread from making progress before waiting, then revalidate protected state.  
   **Book** — [*Linux Device Drivers* · §5.5.2](https://lwn.net/images/pdf/LDD3/ch05.pdf)  
   **Also** — [Linux — Lock types](https://docs.kernel.org/locking/locktypes.html)

5. **Readiness flags and event masks**

   Readiness reflects what an operation could do at the instant state is inspected. It does not reserve data for a particular consumer.  
   **Book** — *The Linux Programming Interface* · §63.2.3, p. 1341  
   **Also** — [poll(2)](https://man7.org/linux/man-pages/man2/poll.2.html)

6. **Kernel `poll` callbacks and wait registration**

   Study where the Linux pipe implementation registers wait queues and samples state to avoid missing transitions.  
   **Book** — [*Linux Device Drivers* · §§6.3.1–6.3.2](https://lwn.net/images/pdf/LDD3/ch06.pdf)  
   **Also** — [Linux · pipe.c](https://github.com/torvalds/linux/blob/master/fs/pipe.c), [poll(2)](https://man7.org/linux/man-pages/man2/poll.2.html)

7. **Linux memory barriers and acquire-release ordering**

   A compiler barrier limits compiler reordering. A CPU memory barrier constrains the order in which memory operations become observable. Linux `READ_ONCE` and `WRITE_ONCE` constrain individual accesses but alone do not publish a payload. Compare `smp_store_release` and `smp_load_acquire` with 09g. Use the lock and wait queue protocol here. Recheck the condition after waking.  
   **Book background** — [*Beej’s Guide to C* · §40.4](https://beej.us/guide/bgc/html/split/chapter-atomics.html#acquire-and-release)  
   **Also** — [Linux · memory barriers](https://docs.kernel.org/core-api/wrappers/memory-barriers.html), [Linux · circular buffers](https://docs.kernel.org/core-api/circular-buffers.html)

**Scope** — One flag and a kernel list of waiting tasks, called a wait queue. Include a wait interrupted by a signal.

[Project K03](#K03%20%C2%B7%20Linux%20character%20driver%20with%20a%20shared%20byte%20queue) · [All projects](#Projects)

---

<a id="build-driver-stop-a-background-task-safely" data-legacy="17c"></a>

### K03c · Cancel delayed kernel work during module removal

**Platform** — Disposable Linux VM · kernel C and userspace C

#### Description

Write a module that schedules a counter update at regular intervals. Request normal removal while the next update is pending. Make sure no update can run against memory that has been released. Embed the delayed work in a dynamically allocated counter object. Use `kref`, Linux’s reference-counting helper, to track one reference for the owner and one for the scheduled work. Log the final release. Exercise both a cancelled update and an update that has already run.

For the same device, classify three possible follow-ups to an event. Acknowledge the source promptly, drain a bounded batch and perform a slow operation that can sleep. Identify who owns the state between stages and how removal waits for the last user.

#### Expected behavior

After count 3, stop the module before the next interval. A pending callback must either finish safely or be cancelled before removal completes. Each run should report exactly one final release and no later counter update.

#### Concepts to learn

1. **Workqueues and synchronous cancellation**

   Prevent requeueing before waiting for pending work to finish. Cancellation and flushing make different guarantees.  
   **Books** — [*Kernel Module Guide* · §22.2](https://sysprog21.github.io/lkmpg/) · [*Linux Device Drivers* · §7.6](https://lwn.net/images/pdf/LDD3/ch07.pdf)  
   **Also** — [Linux · workqueue](https://docs.kernel.org/core-api/workqueue.html)

2. **Reference counting and shared ownership**

   A reference keeps an object alive. Take it before handing work to another execution context. Keep the work reference across requeues. The last callback drops it when it stops, or the cancelling path drops it if it prevented that callback from running. After synchronous cancellation the owner drops its own reference. The `kref_put` that brings the count to zero invokes the release callback. Recover the enclosing object from its embedded reference counter and free it there. Protect mutable fields separately.  
   **Book** — [*Linux Device Drivers* · §14.1.1.3](https://lwn.net/images/pdf/LDD3/ch14.pdf)  
   **Also** — [Linux — Reference counts](https://docs.kernel.org/core-api/kref.html), [Linux · refcount and atomic operations](https://docs.kernel.org/core-api/refcount-vs-atomic.html)

3. **Deadlocks during workqueue teardown**

   Synchronous cancellation can block forever if the caller holds a lock required by the worker.  
   **Books** — [*Linux Device Drivers* · §5.6.2](https://lwn.net/images/pdf/LDD3/ch05.pdf) · *Linux Kernel Development* · Ch. 8, pp. 149–154  
   **Also** — [Linux — Lock types](https://docs.kernel.org/locking/locktypes.html)

4. **Optional · read-copy-update (RCU)**

   Read-copy-update (RCU) lets existing readers finish using an old version while new readers see a replacement. Wait for those earlier readers to finish before freeing the old object. That wait is a grace period.  
   **Book** — [*Linux Device Drivers* · §5.7.5](https://lwn.net/images/pdf/LDD3/ch05.pdf)  
   **Also** — [Linux RCU](https://docs.kernel.org/RCU/whatisRCU.html)

5. **Deferred work mechanisms and execution context**

   A primary hard interrupt handler must finish quickly. A threaded IRQ can move device-specific work that may sleep into a dedicated handler thread. A normal threaded workqueue suits independent sleepable work. A softirq or `WQ_BH` work item cannot sleep. Older drivers use tasklets. Read those for context and check current interfaces before choosing a mechanism. A delayed work item schedules a later attempt without guaranteeing its exact start time.  
   **Book** — *Linux Kernel Development* · Ch. 8, pp. 142–157  
   **Also** — [Linux · generic IRQ handling](https://docs.kernel.org/core-api/genericirq.html), [Linux · workqueues](https://docs.kernel.org/core-api/workqueue.html), [Linux · interrupt interfaces](https://github.com/torvalds/linux/blob/master/include/linux/interrupt.h)

**Scope** — One delayed work item and one counter. Read about ways to protect shared objects without implementing every strategy.

[Project K03](#K03%20%C2%B7%20Linux%20character%20driver%20with%20a%20shared%20byte%20queue) · [All projects](#Projects)

---

<a id="build-driver-final" data-legacy="17final"></a>

### K03 final · Integrate blocking I/O, polling and a kernel byte queue

**Platform** — Disposable Linux VM · kernel C and userspace C

#### Description

Combine the device, waiting logic and background worker. Have one program write bytes, another read them and a third watch readiness with `epoll`. Expose queue statistics separately. Support partial transfers, interrupted waits, nonblocking access and clean shutdown. Keep the queue, lock, wait queues and work item in one device struct. Pass the same object to the file operations and recover it from embedded work. Test orderly shutdown with work pending after closing the test descriptors.

#### Expected behavior

With four slots holding `abcd`, a fifth byte must wait for room. Reading `ab` permits writing `e`. The next three bytes are `cde`.

#### Concepts to learn

1. **Kernel FIFO byte and record semantics**

   The kernel FIFO helpers support different element and record layouts. Match the layout to the byte-stream API and account for multiple readers.  
   **Book** — *Linux Kernel Development* · Ch. 6, pp. 96–99  
   **Also** — [Linux kfifo](https://docs.kernel.org/core-api/kernel-api.html), [Linux — kfifo.h](https://github.com/torvalds/linux/blob/master/include/linux/kfifo.h)

2. **Queue updates after partial transfers**

   Advance queue positions only for bytes actually transferred. A fault midway through a copy must not silently lose the remaining bytes.  
   **Books** — [*Linux Device Drivers* · §3.7](https://lwn.net/images/pdf/LDD3/ch03.pdf) · [*Kernel Module Guide* · Ch. 17 · user copies](https://sysprog21.github.io/lkmpg/)  
   **Also** — [Linux kfifo](https://docs.kernel.org/core-api/kernel-api.html), [Kernel user copies](https://docs.kernel.org/kernel-hacking/hacking.html)

3. **Wait predicates and lock ownership**

   Check the queue predicate under appropriate protection. A sleeping reader cannot hold a lock that prevents writers from making progress.  
   **Book** — [*Linux Device Drivers* · §6.2.3](https://lwn.net/images/pdf/LDD3/ch06.pdf) · [§5.5.2](https://lwn.net/images/pdf/LDD3/ch05.pdf)  
   **Also** — [Driver API](https://docs.kernel.org/driver-api/basics.html), [Linux — Lock types](https://docs.kernel.org/locking/locktypes.html)

4. **Consistency between polling and I/O**

   The poll callback and the read and write methods must agree about data, capacity and closure under concurrent activity.  
   **Book** — [*Linux Device Drivers* · §§6.3.1–6.3.2](https://lwn.net/images/pdf/LDD3/ch06.pdf)  
   **Also** — [Linux · pipe.c](https://github.com/torvalds/linux/blob/master/fs/pipe.c), [epoll(7)](https://man7.org/linux/man-pages/man7/epoll.7.html)

5. **Driver shutdown and waiter cleanup**

   Stop new work, release waiters and account for open files and pending work before freeing shared state.  
   **Book** — *Linux Kernel Development* · Ch. 8, pp. 149–154 · Ch. 17, pp. 353–354  
   **Also** — [Linux · workqueue](https://docs.kernel.org/core-api/workqueue.html), [Linux — Reference counts](https://docs.kernel.org/core-api/kref.html)

6. **KASAN and lockdep diagnostics**

   KASAN is the kernel memory error detector. Lockdep checks how locks are used and can identify dangerous lock ordering. Start with the first relevant stack trace and locate the operation in your driver.  
   **Book background** — *Linux Kernel Development* · Ch. 18, pp. 370–372  
   **Also** — [Linux — KASAN](https://docs.kernel.org/dev-tools/kasan.html), [Lockdep](https://docs.kernel.org/locking/lockdep-design.html)

**Scope** — One device inside a guest. Use Linux’s `kfifo` queue and a separate statistics worker. Stop users and workers before unloading.

[Project K03](#K03%20%C2%B7%20Linux%20character%20driver%20with%20a%20shared%20byte%20queue) · [All projects](#Projects)

---

<a id="project-kernel" data-legacy="19"></a>

## K04 · Linux kernel patch for per-CPU statistics

**Path** — OS and Kernels

**Environment** — ARM64 Linux guest  
**Builds on** — [K02](#K02%20%C2%B7%20Linux%20character%20device%20for%20system%20status%20snapshots) · [11](#11%20%C2%B7%20Process%20monitoring%20and%20scheduling%20in%20xv6)

Add a read-only report to Linux. Make it possible to build the kernel with or without the feature. Package the code and its test as changes another developer could review.

**First pass** — Prepare reviewable patches and reproduce an existing regression. Optionally try [K04b](#K04b%20%C2%B7%20Trace%20ARM64%20exceptions%20and%20interrupts%20in%20QEMU%20%C2%B7%20Optional) after booting K04a.

- [K04a · Build and boot an ARM64 Linux kernel in QEMU](#K04a%20%C2%B7%20Build%20and%20boot%20an%20ARM64%20Linux%20kernel%20in%20QEMU)
- [K04b · Trace ARM64 exceptions and interrupts in QEMU · Optional](#K04b%20%C2%B7%20Trace%20ARM64%20exceptions%20and%20interrupts%20in%20QEMU%20%C2%B7%20Optional)
- [K04c · Read Linux CPU time counters from procfs](#K04c%20%C2%B7%20Read%20Linux%20CPU%20time%20counters%20from%20procfs)
- [K04d · Generate a procfs report with `seq_file`](#K04d%20%C2%B7%20Generate%20a%20procfs%20report%20with%20seq_file)
- [K04e · Compute a rebuild order from a dependency graph](#K04e%20%C2%B7%20Compute%20a%20rebuild%20order%20from%20a%20dependency%20graph)
- **[K04 final · Add a per-CPU procfs report to Linux and prepare a patch series](#K04%20final%20%C2%B7%20Add%20a%20per-CPU%20procfs%20report%20to%20Linux%20and%20prepare%20a%20patch%20series)**

**Read and investigate** — Pick a small change already merged in an existing subsystem. Read its regression test before its patch. Reproduce the old behavior in a disposable guest, develop your own fix and compare the two diffs. Keep the reproduction and review notes local.

[Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions)

---

<a id="build-kernel-build-and-boot-a-test-kernel" data-legacy="19a"></a>

### K04a · Build and boot an ARM64 Linux kernel in QEMU

**Platform** — ARM64 Linux build machine and disposable QEMU guest · kernel C

#### Description

Pick a Linux source release, build an ARM64 kernel and start it under QEMU. Save the console log through the first user program. Record the release reported from inside the guest.

#### Expected behavior

Give the build a suffix such as `-lab1`. The guest’s `uname -r` should end in that suffix.

#### Concepts to learn

1. **Kernel image, root filesystem and first process**

   The kernel image starts the operating system. The root filesystem supplies files needed by programs. After early setup Linux needs a first user process, usually called init, to continue startup.  
   **Book** — [*Kernel Module Guide* · §1.8](https://sysprog21.github.io/lkmpg/)  
   **Also** — [Linux · early userspace](https://docs.kernel.org/filesystems/ramfs-rootfs-initramfs.html)

2. **Out-of-tree kernel build directories**

   A kernel configuration selects features and drivers. An out-of-tree build puts generated files in a separate directory so two configurations can use the same source. Save the configuration, source revision and compiler version with each result.  
   **Book** — *Linux Kernel Development* · Ch. 2, pp. 13–17  
   **Also** — [Kernel build guide](https://docs.kernel.org/admin-guide/quickly-build-trimmed-linux.html)

3. **Kernel build dependencies and toolchains**

   Kernel features can add build dependencies. Match the tools to the selected source tree.  
   **Book background** — *Linux Kernel Development* · Ch. 2, pp. 13–17  
   **Also** — [Linux — Build requirements](https://docs.kernel.org/process/changes.html)

4. **QEMU virt machine and serial console boot**

   The machine model, CPU, console device and boot arguments must agree with the drivers compiled into the image.  
   **Book** — [*Kernel Module Guide* · §1.8](https://sysprog21.github.io/lkmpg/)  
   **Also** — [QEMU Arm virt](https://www.qemu.org/docs/master/system/arm/virt.html)

5. **Initial userspace and the init process**

   A kernel that reaches the console can still fail to boot if its root filesystem lacks an executable init or needed libraries.  
   **Book background** — [*Kernel Module Guide* · §1.8](https://sysprog21.github.io/lkmpg/) · [*xv6* · §2.6, p. 28](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=28)  
   **Also** — [Linux — Initramfs and rootfs](https://docs.kernel.org/filesystems/ramfs-rootfs-initramfs.html)

**Scope** — Use a known working guest filesystem. Keep the output directory and test kernel separate from the host system.

[Project K04](#K04%20%C2%B7%20Linux%20kernel%20patch%20for%20per-CPU%20statistics) · [All projects](#Projects)

---

<a id="build-kernel-trace-arm64-exceptions-and-interrupts" data-legacy="9e"></a>

### K04b · Trace ARM64 exceptions and interrupts in QEMU · Optional

**Platform** — QEMU · disposable ARM64 Linux guest from K04a · optional ARM64 extension

#### Description

Run a small guest program that writes a marker and sleeps on a timer. Use QEMU exception logging and the matching kernel symbols to locate one user system call and one interrupt. Annotate the entry path and how the saved program counter is restored.

Draw the route from a virtual timer through the interrupt controller to the CPU and from the vector entry to the registered handler. Compare that route with a synchronous system call and a data abort. Use the guest’s exception-level and page-size settings.

#### Expected behavior

The system call is synchronous with a user instruction. An interrupt can arrive during unrelated execution. Mark the exception level, saved return address and handler for each trace. Identify the timer only if the interrupt source confirms it.

#### Concepts to learn

1. **ARM64 exception levels and saved state**

   An exception level determines which operations a processor can perform. Trace entry from user EL0 into kernel EL1, the vector that selects a handler and the register state needed to resume. The book gives a general model using x86. Use the ARM64 source for the actual instructions.  
   **Book** — *CS:APP* · §§8.1.1–8.1.2  
   **Also** — [Linux · ARM64 entry](https://github.com/torvalds/linux/blob/master/arch/arm64/kernel/entry.S), [QEMU · GDB](https://www.qemu.org/docs/master/system/gdb.html)

2. **Interrupt routing and CPU exception entry**

   An interrupt controller routes pending hardware events to a CPU. Follow the interrupt path separately from the system call path. Use QEMU’s `-d help` to find supported log categories and compare logs with a debugger stop in the guest.  
   **Book** — *CS:APP* · §8.1.2  
   **Also** — [Linux · ARM64 handlers](https://github.com/torvalds/linux/blob/master/arch/arm64/kernel/entry-common.c), [QEMU · invocation](https://www.qemu.org/docs/master/system/invocation.html)

3. **AArch64 address translation and exception registers**

   A translation lookaside buffer caches translations. On a miss, hardware can walk the tables without trapping. A missing or disallowed mapping can raise a synchronous abort. For an exception entering EL1, identify the return address in `ELR_EL1` and saved state in `SPSR_EL1`. For a data abort inspect the syndrome in `ESR_EL1` and fault address in `FAR_EL1` when valid. An external interrupt uses a separate vector path.  
   **Books** — *CS:APP* · §§8.1.1–8.1.2 · *Computer Organization and Design ARM Edition* · Chs. 4–5  
   **Also** — [Linux · ARM64 memory layout](https://docs.kernel.org/arch/arm64/memory.html), [ARM64 · fault path](https://github.com/torvalds/linux/blob/master/arch/arm64/mm/fault.c), [ARM64 · exception entry](https://github.com/torvalds/linux/blob/master/arch/arm64/kernel/entry.S)

**Scope** — One virtual CPU under software emulation. Use an unmodified kernel build with debug information. Revisit after K04a. Use a short trace and an unchanged guest kernel.

[Project K04](#K04%20%C2%B7%20Linux%20kernel%20patch%20for%20per-CPU%20statistics) · [All projects](#Projects)

---

<a id="build-kernel-read-cpu-counters-from-linux" data-legacy="19b"></a>

### K04c · Read Linux CPU time counters from procfs

**Platform** — Linux · C17 and matching Linux source

#### Description

Write an ordinary C program that reads `/proc/stat` twice. Linux generates this file on demand. Print changes in total and per-CPU activity and locate where the matching kernel source creates each line. Follow the registration of `stat` through its operation table to the function that formats the CPU lines. Compare the open and read callbacks with the device in Project K02.

#### Expected behavior

If one CPU’s user-time counter changes from 110 to 127, report 17 ticks for that interval.

#### Concepts to learn

1. **CPU time units and counter deltas**

   The kernel reports cumulative values. Use differences over an interval and keep units explicit.  
   **Books** — *Systems Performance* · §4.3.1, p. 140 · *The Linux Programming Interface* · §10.7, p. 206  
   **Also** — [proc_stat(5)](https://man7.org/linux/man-pages/man5/proc_stat.5.html)

2. **Generated files in procfs**

   A procfs report is produced by kernel code. Trace one displayed field back to its accounting source.  
   **Book** — [*Kernel Module Guide* · §§7.1–7.2](https://sysprog21.github.io/lkmpg/)  
   **Also** — [Linux — fs/proc/stat.c](https://github.com/torvalds/linux/blob/master/fs/proc/stat.c), [Linux — seq_file interface](https://docs.kernel.org/filesystems/seq_file.html)

3. **Sequential reads and file offsets**

   The reader may request a long report in small pieces. The file interface must handle positions and partial reads.  
   **Books** — [*Kernel Module Guide* · §7.4](https://sysprog21.github.io/lkmpg/) · [*Linux Device Drivers* · §4.3.1.4](https://lwn.net/images/pdf/LDD3/ch04.pdf)  
   **Also** — [Linux — seq_file interface](https://docs.kernel.org/filesystems/seq_file.html)

**Scope** — Read a few fields. Handle missing fields and processors that appear or disappear between samples.

[Project K04](#K04%20%C2%B7%20Linux%20kernel%20patch%20for%20per-CPU%20statistics) · [All projects](#Projects)

---

<a id="build-kernel-create-a-live-report-file" data-legacy="19c"></a>

### K04d · Generate a procfs report with `seq_file`

**Platform** — ARM64 Linux build machine and disposable QEMU guest · kernel C

#### Description

Write a kernel module that adds a read-only file under `/proc`, the virtual filesystem for process and system information. Show how long the module has been loaded and how often the file has been opened. Use the `proc_ops` callbacks supported by your chosen kernel. Capture values once per successful open and make repeated formatting of that snapshot side-effect free.

#### Expected behavior

Opening once and reading two bytes at a time should return one consistent report. Opening again increases the count.

#### Concepts to learn

1. **Incremental output with `seq_file`**

   Linux’s `seq_file` helpers let kernel code generate text a record at a time even when a reader requests very few bytes. Distinguish the file’s position from the lifetime of the data being displayed.  
   **Book** — [*Kernel Module Guide* · §7.4](https://sysprog21.github.io/lkmpg/)  
   **Also** — [Linux — seq_file interface](https://docs.kernel.org/filesystems/seq_file.html)

2. **Monotonic time and shared counter synchronization**

   Use a monotonic clock to measure elapsed time. Increment the count once for a successful open, even when a short read or a retry calls the formatter several times.  
   **Book** — [*Linux Device Drivers* · §5.7.2](https://lwn.net/images/pdf/LDD3/ch05.pdf) · [§7.1](https://lwn.net/images/pdf/LDD3/ch07.pdf)  
   **Also** — [Linux — Timekeeping](https://docs.kernel.org/core-api/timekeeping.html), [Linux — Atomic types](https://docs.kernel.org/core-api/wrappers/atomic_t.html), [Linux — fs/proc/uptime.c](https://github.com/torvalds/linux/blob/master/fs/proc/uptime.c)

3. **Procfs entry registration and removal**

   An initialization failure and normal removal have different entry paths. Both must prevent callbacks from reaching released state.  
   **Books** — [*Kernel Module Guide* · §5.1](https://sysprog21.github.io/lkmpg/) · [*Linux Device Drivers* · §2.7.3](https://lwn.net/images/pdf/LDD3/ch02.pdf)  
   **Also** — [init_module(2)](https://man7.org/linux/man-pages/man2/init_module.2.html), [delete_module(2)](https://man7.org/linux/man-pages/man2/delete_module.2.html)

4. **Null pointers and encoded kernel errors**

   Check each helper’s declared failure result. `proc_create` can return `NULL`. Other Linux interfaces encode a negative error in a pointer, tested with `IS_ERR` and decoded with `PTR_ERR`. Integer status functions use still another convention. Follow the actual contract and unwind only completed steps.  
   **Book background** — [*Linux Device Drivers* · §§2.7.1–2.7.2](https://lwn.net/images/pdf/LDD3/ch02.pdf)  
   **Also** — [Linux · fs/proc/generic.c](https://raw.githubusercontent.com/torvalds/linux/master/fs/proc/generic.c), [Linux · include/linux/err.h](https://raw.githubusercontent.com/torvalds/linux/master/include/linux/err.h)

**Scope** — One entry. Remove it on unload and provide no configuration writes.

[Project K04](#K04%20%C2%B7%20Linux%20kernel%20patch%20for%20per-CPU%20statistics) · [All projects](#Projects)

---

<a id="build-kernel-order-a-small-rebuild" data-legacy="19d"></a>

### K04e · Compute a rebuild order from a dependency graph

**Platform** — macOS or Linux · C17

#### Description

Build `rebuild` to read a short list of targets and directed prerequisite-to-dependent edges. Given a changed target, list the affected targets in a valid rebuild order. Report a cycle if the affected portion cannot be ordered.

#### Expected behavior

For edges header → parser, header → shell and parser → shell, changing header yields header, parser, shell. An unrelated driver stays out. Adding shell → parser makes the affected graph cyclic.

#### Concepts to learn

1. **Directed reachability and affected targets**

   Follow outgoing edges from the changed target. Record each target once, even when several paths reach it. Compare the affected set with a whole-project rebuild.  
   **Book** — [*Open Data Structures* · §§12.2–12.3](https://opendatastructures.org/ods-cpp/12_Graphs.html)  
   **Also** — [Linux · Kconfig language](https://docs.kernel.org/kbuild/kconfig-language.html)

2. **Topological sorting and cycle detection**

   A topological order puts every prerequisite before its dependents. Count unresolved incoming edges within the affected set. If work remains but no target is ready, report that a cycle exists. Some blocked targets may only depend on the cycle.  
   **Book** — *Algorithms (Sedgewick and Wayne)* · §4.2  
   **Also** — [Princeton · directed graph implementations](https://algs4.cs.princeton.edu/code/)

**Scope** — Use a small text fixture with distinct edges. Treat prerequisites outside the affected set as already satisfied. This is a userspace model of dependencies for the kernel patch, independent of Kbuild.

[Project K04](#K04%20%C2%B7%20Linux%20kernel%20patch%20for%20per-CPU%20statistics) · [All projects](#Projects)

---

<a id="build-kernel-final" data-legacy="19final"></a>

### K04 final · Add a per-CPU procfs report to Linux and prepare a patch series

**Platform** — ARM64 Linux build machine and disposable QEMU guest · kernel C

#### Description

Add an optional `/proc` file showing time since boot and selected counters for each CPU. Build and boot kernels with the option enabled and disabled. Write a program checking the format and short reads. Export one patch for the feature and one for its test.

#### Expected behavior

The enabled kernel exposes the report. The disabled one has no new file. Applying both patches to the chosen starting revision reproduces the change.

#### Concepts to learn

1. **Kernel configuration and conditional compilation**

   A configuration option should control compilation and registration of the feature. A disabled build should have no new entry.  
   **Book** — *Linux Kernel Development* · Ch. 17, pp. 338–346  
   **Also** — [Linux — Kconfig language](https://docs.kernel.org/kbuild/kconfig-language.html), [Kernel build guide](https://docs.kernel.org/admin-guide/quickly-build-trimmed-linux.html)

2. **Concurrent sampling and per-CPU iteration**

   Choose when each sample becomes stable. A report from several CPUs need not represent a simultaneous global snapshot, so state precisely what it guarantees.  
   **Books** — [*Kernel Module Guide* · §7.4](https://sysprog21.github.io/lkmpg/) · [*Linux Device Drivers* · §8.5](https://lwn.net/images/pdf/LDD3/ch08.pdf)  
   **Also** — [Linux — seq_file interface](https://docs.kernel.org/filesystems/seq_file.html), [Linux — fs/proc/stat.c](https://github.com/torvalds/linux/blob/master/fs/proc/stat.c)

3. **Userspace interface tests and kernel unit tests**

   Exercise the interface in userspace. If a pure helper transforms counters, put its boundary cases in KUnit rather than booting a full system for each input.  
   **Book background** — [*Site Reliability Engineering* · Ch. 17 · Types of Software Testing](https://sre.google/sre-book/testing-reliability/)  
   **Also** — [Linux · kselftest](https://docs.kernel.org/dev-tools/kselftest.html), [KUnit — Writing tests](https://docs.kernel.org/dev-tools/kunit/usage.html), [Linux · choosing a test framework](https://docs.kernel.org/dev-tools/testing-overview.html)

4. **Kernel regression isolation and bisection**

   Match failures to the exact booted image. If a change breaks the boot or report, bisect only with a repeatable observation.  
   **Book** — [*Pro Git* · §7.10 · git bisect](https://git-scm.com/book/en/v2/Git-Tools-Debugging-with-Git)  
   **Also** — [Linux — GDB and kernel symbols](https://docs.kernel.org/process/debugging/gdb-kernel-debugging.html), [git bisect](https://git-scm.com/docs/git-bisect)

5. **Patch series structure and review**

   Separate the behavior change and the test so the effect is visible when a reviewer replays the series.  
   **Book** — *Linux Kernel Development* · Ch. 20, pp. 404–406  
   **Also** — [Linux patch guide](https://docs.kernel.org/process/submitting-patches.html), [Git — format-patch](https://git-scm.com/docs/git-format-patch)

6. **Optional · X-macros for repeated definitions**

   When counter names appear in several tables, an X-macro list can describe each field once. Including or expanding the list with different definitions produces, for example, an enum and a matching label table. Compare the `TOK` and `KEYWORD` expansions in Clang’s token definitions. Inspect the preprocessed output of a small userspace example. Keep the test’s expected output independent of the implementation.  
   **Book background** — [*Beej’s Guide to C* · §§19.5.4–19.5.5](https://beej.us/guide/bgc/html/split/the-c-preprocessor.html#stringification)  
   **Also** — [GCC · macro expansion](https://gcc.gnu.org/onlinedocs/cpp/Macros.html), [Clang · token definitions](https://raw.githubusercontent.com/llvm/llvm-project/main/clang/include/clang/Basic/TokenKinds.def)

7. **Optional · kernel build dependency graphs**

   Use K04e to model the files affected by your change. Compare its predicted order with the prerequisites you observe in a verbose rebuild. Keep the model independent of Kbuild.  
   **Book background** — [*Open Data Structures* · §§12.2–12.3](https://opendatastructures.org/ods-cpp/12_Graphs.html)  
   **Also** — [Linux · Kconfig](https://docs.kernel.org/kbuild/kconfig-language.html)

**Scope** — Work on a local branch. Separately, reproduce a small issue in an existing subsystem or selftest, write a regression test and prepare a minimal fix against the relevant tree. Use the feature exercise to practice patch structure. Only propose a change upstream when its maintainers have a reason to want it. Reuse existing counters. Leave existing file formats and system calls alone.

[Project K04](#K04%20%C2%B7%20Linux%20kernel%20patch%20for%20per-CPU%20statistics) · [All projects](#Projects)

---

<a id="project-cpu" data-legacy="9"></a>

## A01 · CPU and SIMD optimization of a word counter

**Path** — Systems Performance

**Environment** — Apple silicon or x86-64 Linux  
**Builds on** — [01](#01%20%C2%B7%20Unix%20command-line%20utilities%20in%20C) · [05](#05%20%C2%B7%20Memory%20allocator%20library%20in%20C)

Rebuild `wc` using one native route, AArch64 on Apple silicon or x86-64 on System V Linux. Compare processing one byte at a time with single instruction, multiple data (SIMD), which lets one instruction work on several bytes at once.

**First pass** — Choose the ABI and vector instructions for your target. The locality experiment and cache simulator run on any CPU. On other targets, compare the scalar loop with compiler vectorization and inspect the generated code.

- [A01a · Call an ARM64 or x86-64 assembly routine from C](#A01a%20%C2%B7%20Call%20an%20ARM64%20or%20x86-64%20assembly%20routine%20from%20C)
- [A01b · Benchmark array access patterns and compiler optimizations](#A01b%20%C2%B7%20Benchmark%20array%20access%20patterns%20and%20compiler%20optimizations)
- [A01c · Count matching bytes with Neon or SSE2 intrinsics](#A01c%20%C2%B7%20Count%20matching%20bytes%20with%20Neon%20or%20SSE2%20intrinsics)
- [A01d · Simulate cache hits, misses and LRU eviction](#A01d%20%C2%B7%20Simulate%20cache%20hits%2C%20misses%20and%20LRU%20eviction)
- **[A01 final · Implement and benchmark scalar and SIMD word counting](#A01%20final%20%C2%B7%20Implement%20and%20benchmark%20scalar%20and%20SIMD%20word%20counting)**

**Read and investigate** — Inspect the tail handling in [musl · strlen](https://git.musl-libc.org/cgit/musl/tree/src/string/strlen.c). Identify assumptions the library can make that your length-bounded input cannot. Compare a scalar and a vectorized run on the same short input.

[Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions)

---

<a id="build-cpu-call-an-assembly-function-from-c" data-legacy="9a"></a>

### A01a · Call an ARM64 or x86-64 assembly routine from C

**Platform** — Apple silicon macOS or x86-64 Linux · C17 or C++20

#### Description

Write a C function that sums unsigned bytes. Inspect its instructions with LLDB or GDB. Write the same function in assembly for one target, AArch64 on Apple silicon or x86-64 on System V Linux. Call both versions from C. Invoke each through the same C function pointer and compare the arguments and result at the call boundary.

#### Expected behavior

Bytes `01 02 ff` sum to 258. An empty array sums to zero in both versions.

#### Concepts to learn

1. **Machine instructions and register operands**

   Assembly names the small operations a processor executes. Registers are fast storage locations inside the processor. Track which register holds the address, which holds the count and where the result goes.  
   **Books** — *64-Bit ARM Assembly* · Ch. 6 · functions and the stack · *CS:APP* · §3.7.3, p. 245  
   **Also** — [Arm · procedure calls](https://github.com/ARM-software/abi-aa/blob/main/aapcs64/aapcs64.rst)

2. **Argument registers and calling conventions**

   Identify argument registers, the return register and which register values a callee must preserve.  
   **Book** — *64-Bit ARM Assembly* · Ch. 6 · functions and the stack  
   **Also** — [AAPCS64](https://github.com/ARM-software/abi-aa/blob/main/aapcs64/aapcs64.rst)

3. **Apple ARM64 calling conventions on macOS**

   The application binary interface (ABI) specifies how compiled functions pass values and use the stack. Compare Apple’s rules with the general Arm calling convention before mixing C and assembly. Use a byte pointer, a `size_t` length and an unsigned 64-bit result. Check stack alignment and leave Apple’s reserved register `x18` untouched.  
   **Book background** — *64-Bit ARM Assembly* · Ch. 6 · functions and the stack  
   **Also** — [Apple ARM64 ABI](https://developer.apple.com/documentation/xcode/writing-arm64-code-for-apple-platforms)

4. **Disassembly and debugger breakpoints**

   Break at a function boundary, inspect registers and relate pointer increments to individual loads.  
   **Book** — *64-Bit ARM Assembly* · Ch. 3 · debugging with GDB  
   **Also** — [LLDB](https://lldb.llvm.org/use/map.html)

5. **Optional · stack frames and unwinding**

   Stop in the C function and ask LLDB for a backtrace. A frame describes one active call. Unwinding uses saved state and debug information to recover callers. Compare a debug build with an optimized build in which a leaf function may use no explicit frame. The book’s register examples use x86-64.  
   **Book background** — *CS:APP* · §§3.7.1–3.7.3  
   **Also** — [LLDB · stack inspection](https://lldb.llvm.org/use/map.html), [Apple · ARM64 ABI](https://developer.apple.com/documentation/xcode/writing-arm64-code-for-apple-platforms)

6. **System V AMD64 calling conventions on Linux**

   At entry, verify the pointer in RDI and the length in RSI. Check the unsigned result in RAX. Inspect the return address, stack alignment and preserved registers at the call boundary. Compare one unoptimized call with a build where the compiler can inline the C version.  
   **Book** — *CS:APP* · §3.7 · Procedures  
   **Also** — [System V AMD64 ABI](https://gitlab.com/x86-psABIs/x86-64-ABI)

**Scope** — Use a 64-bit result and a function that calls no other functions. Follow the chosen ABI. Read the other platform’s rules only for comparison. The example register names and Apple-specific material apply only to their named target.

[Project A01](#A01%20%C2%B7%20CPU%20and%20SIMD%20optimization%20of%20a%20word%20counter) · [All projects](#Projects)

---

<a id="build-cpu-measure-how-access-order-affects-speed" data-legacy="9b"></a>

### A01b · Benchmark array access patterns and compiler optimizations

**Platform** — Linux or macOS · C17 or C++20

#### Description

Sum bytes in small and large arrays. Compare neighboring reads with reads a fixed distance apart, called a stride. Then count spaces in regular and randomized text. Inspect the instructions the compiler generated. For the space count, also try a C loop that writes one classification byte per input byte into a separate array. Compare optimized instructions with and without `restrict` on the two pointers.

Compare a working set that fits in cache with one that exceeds it. Report useful bytes processed per second. Repeat the same computation with predictable and shuffled decisions and inspect whether a branch survived optimization.

#### Expected behavior

Visit every byte in order, then visit every fourth byte in four separate passes. Both versions should return the same sum.

#### Concepts to learn

1. **Cache lines and spatial locality**

   A processor cache keeps recently used memory nearby in fixed-size groups called cache lines. Consecutive reads can reuse one line. Large jumps can bring in many lines for very few useful bytes.  
   **Book** — *CS:APP* · §6.2, p. 604 · §6.4.1, p. 615  
   **Also** — [What Every Programmer Should Know About Memory](https://www.akkadia.org/drepper/cpumemory.pdf)

2. **Working set size and memory stride**

   The working set is the data touched repeatedly in one run. Vary the array size separately from the distance between reads. A larger stride may touch more pages as well as more cache lines.  
   **Book** — *CS:APP* · §6.2, p. 604 · §6.6.1, p. 639  
   **Also** — [Ulrich Drepper — CPU caches](https://lwn.net/Articles/252125/)

3. **Instruction pipelines and branch prediction**

   Processors can work on parts of several instructions at once. A chain of dependent additions can limit that overlap. Guessing a branch incorrectly can also force work to be discarded.  
   **Book** — *CS:APP* · §5.7.1, p. 518 · §5.11.2, p. 549  
   **Also** — [LLDB](https://lldb.llvm.org/use/map.html)

4. **Loop vectorization by the compiler**

   The compiler may turn several one-byte operations into one vector instruction. Combining the separate results into a single total is a reduction. A short scalar loop can process the bytes left at the end.  
   **Books** — *64-Bit ARM Assembly* · Ch. 13 · Neon · *CS:APP* · §§5.9.1–5.9.2, p. 536  
   **Also** — [LLVM vectorizers](https://llvm.org/docs/Vectorizers.html)

5. **Compiler optimization reports**

   A compiler can explain why it left a loop alone. Sometimes it cannot prove two iterations are independent. Other times it estimates that preparing the vector operations would cost more than it saves.  
   **Book background** — *CS:APP* · §5.1, p. 498  
   **Also** — [Clang manual](https://clang.llvm.org/docs/UsersManual.html), [LLVM · vectorization diagnostics](https://llvm.org/docs/Vectorizers.html)

6. **Benchmark warmup, repetitions and dead-code elimination**

   Repeating an unused expression can produce an impressively fast empty loop. Make the result observable and retain the spread across trials.  
   **Book** — *Systems Performance* · §§12.1.2–12.1.3, p. 643 · §12.2.1, p. 651  
   **Also** — [Benchmark guide](https://github.com/google/benchmark/blob/main/docs/user_guide.md)

7. **Pointer aliasing and the `restrict` contract**

   In this loop `restrict` promises that the output written through one pointer is never also accessed through the independent input pointer. Supply disjoint arrays to both runs. Violating the promise is undefined behavior. Check whether the compiler still tests for overlap before vectorizing. Standard C++ has no `restrict` keyword.  
   **Book** — [*Beej’s Guide to C* · §16.1.2](https://beej.us/guide/bgc/html/split/types-iv-qualifiers-and-specifiers.html#restrict)  
   **Also** — [C11 draft · §6.7.3.1](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf), [restrict](https://en.cppreference.com/w/c/language/restrict.html), [LLVM · runtime pointer checks](https://llvm.org/docs/Vectorizers.html)

8. **Optional · instruction-level parallelism**

   A pipeline overlaps stages of different instructions. An out-of-order processor can start independent work while an earlier load waits. Compare a dependent chain of array indexes with independent streams. Use the same access count and working set. Timing alone cannot establish which hardware feature caused a difference.  
   **Book background** — *Computer Organization and Design ARM Edition* · Ch. 4 · The Processor  
   **Also** — [LLVM · vectorizers](https://llvm.org/docs/Vectorizers.html)

**Scope** — Use an optimized build. Compare equal amounts of work and use the result so the compiler cannot remove it.

[Project A01](#A01%20%C2%B7%20CPU%20and%20SIMD%20optimization%20of%20a%20word%20counter) · [All projects](#Projects)

---

<a id="build-cpu-count-matching-bytes-with-neon-or-sse2" data-legacy="9c"></a>

### A01c · Count matching bytes with Neon or SSE2 intrinsics

**Platform** — Apple silicon macOS or x86-64 Linux · C17 or C++20

#### Description

Use Arm Neon or x86-64 SSE2 to count a chosen byte. Use intrinsics, C functions that request specific processor operations. Compare the answer with a simple one-byte loop.

#### Expected behavior

With 17 spaces, a 16-byte vector handles the first 16 and the remaining byte contributes the last match.

#### Concepts to learn

1. **SIMD registers and vector lanes**

   A vector register holds several values at once. Each position is a lane. One Neon instruction can compare sixteen byte lanes in parallel. This use of vector means a group of values held in a register.  
   **Book** — *64-Bit ARM Assembly* · Ch. 13 · Neon  
   **Also** — [Arm Neon intrinsics](https://arm-software.github.io/acle/neon_intrinsics/advsimd.html)

2. **Vector comparison masks**

   A comparison produces a mask per lane. Decide how those masks become counts and when to widen the result.  
   **Book** — *64-Bit ARM Assembly* · Ch. 13 · Neon  
   **Also** — [Arm Neon](https://arm-software.github.io/acle/neon_intrinsics/advsimd.html)

3. **Widening reductions and counter overflow**

   An eight-bit lane cannot count an arbitrary number of matches. Derive a safe accumulation interval from its range.  
   **Book background** — *64-Bit ARM Assembly* · Ch. 13 · Neon · *CS:APP* · §2.3.1, p. 84  
   **Also** — [Arm Neon](https://arm-software.github.io/acle/neon_intrinsics/advsimd.html)

4. **Scalar tails and buffer overreads**

   A vector load reads its full width even if only one result matters. Exercise tails at the true allocation boundary.  
   **Book background** — *64-Bit ARM Assembly* · Ch. 13 · Neon · *CS:APP* · §9.11.5, p. 872  
   **Also** — [LLVM — AddressSanitizer](https://clang.llvm.org/docs/AddressSanitizer.html), [Arm · handling leftover elements](https://developer.arm.com/community/arm-community-blogs/b/architectures-and-processors-blog/posts/coding-for-neon---part-2-dealing-with-leftovers)

5. **Scalar and SIMD performance crossover**

   Measure whether vector setup and final reduction cost more than the work saved for short inputs.  
   **Books** — *Systems Performance* · §12.2.1, p. 651 · *CS:APP* · §5.2, p. 502  
   **Also** — [Benchmark guide](https://github.com/google/benchmark/blob/main/docs/user_guide.md)

6. **SSE2 comparison masks on x86-64**

   On the SSE2 path compare 16 byte lanes and extract their high bits as a mask. Count matches without assuming the optional POPCNT instruction. Exercise 0, 15, 16 and 17 bytes and compare with a scalar reference. AVX2 is a further option only on supported targets.  
   **Book background** — *CS:APP* · §§3.4, 5.9  
   **Also** — [Intel intrinsics guide](https://www.intel.com/content/www/us/en/docs/intrinsics-guide/index.html)

**Scope** — Test short inputs, unaligned starts and long all-match runs. Never read past the input.

[Project A01](#A01%20%C2%B7%20CPU%20and%20SIMD%20optimization%20of%20a%20word%20counter) · [All projects](#Projects)

---

<a id="build-cpu-simulate-a-cpu-cache" data-legacy="9d"></a>

### A01d · Simulate cache hits, misses and LRU eviction

**Platform** — macOS or Linux · C17 · any CPU

#### Description

Replay byte addresses through a simulated cache. Group addresses into fixed-size lines and choose the least recently used line for replacement within each set. Print hits, misses and evictions.

#### Expected behavior

With two 16-byte lines, access addresses 0, 32, 0. A two-set direct-mapped cache misses three times. With one two-way set the last access hits.

#### Concepts to learn

1. **Cache sets, placement and associativity**

   A set is the group of locations where a line may go. Associativity is the number of choices within it. Separate the line offset, set index and tag identifying the line. Compare conflict misses with A01b on the same machine.  
   **Books** — *CS:APP* · §§6.4.1–6.4.3 · *Computer Organization and Design ARM Edition* · Ch. 5  
   **Also** — [CMU · cache lab](https://csapp.cs.cmu.edu/3e/cachelab.pdf)

2. **Access locality and cache miss cost**

   Neighboring accesses can use bytes from a single line. Repeated accesses benefit only while the line remains present. Record counts separately from elapsed time because this model omits prefetching and overlapping requests.  
   **Book** — *CS:APP* · §§6.2, 6.4.7  
   **Also** — [perf-stat(1)](https://man7.org/linux/man-pages/man1/perf-stat.1.html)

**Scope** — Reads only. Compare equal capacities on sequential, strided and row-major versus column-major matrix access. Reuse the ordering idea from Project 03.

[Project A01](#A01%20%C2%B7%20CPU%20and%20SIMD%20optimization%20of%20a%20word%20counter) · [All projects](#Projects)

---

<a id="build-cpu-final" data-legacy="9final"></a>

### A01 final · Implement and benchmark scalar and SIMD word counting

**Platform** — Apple silicon macOS or x86-64 Linux · C17 or C++20

#### Description

If you built A01d, use the model to predict which cache lines a contiguous scan touches. Build `vwc` with a simple scanning mode and a vector mode for your target. Report newline, word and byte counts for files or standard input. Preserve whether the previous chunk ended inside a word. Compare both modes for correctness and speed. Select the scalar or vector function once per run through a common signature. Keep the cross-chunk word state in a caller-owned struct. Compare results on the same text split at different positions.

#### Example

```console
$ printf 'one two\n' | ./vwc
1 2 8
```

#### Concepts to learn

1. **SIMD whitespace classification and word boundaries**

   Combine comparisons for several whitespace characters into a lane mask. A word begins where a nonspace follows whitespace.  
   **Book** — *64-Bit ARM Assembly* · Ch. 13 · Neon  
   **Also** — [Arm Neon](https://arm-software.github.io/acle/neon_intrinsics/advsimd.html)

2. **Word counts across vector and buffer boundaries**

   Carry the preceding classification across vectors and reads. Widen counts before narrow lanes wrap.  
   **Book background** — *64-Bit ARM Assembly* · Ch. 13 · Neon · *CS:APP* · §9.11.5, p. 872  
   **Also** — [Arm Neon](https://arm-software.github.io/acle/neon_intrinsics/advsimd.html), [LLVM — AddressSanitizer](https://clang.llvm.org/docs/AddressSanitizer.html), [Arm · handling leftover elements](https://developer.arm.com/community/arm-community-blogs/b/architectures-and-processors-blog/posts/coding-for-neon---part-2-dealing-with-leftovers)

3. **Generated assembly and automatic vectorization**

   Inspect both engines to identify work the compiler already vectorized and overhead introduced at call boundaries.  
   **Books** — *64-Bit ARM Assembly* · Ch. 14 · optimizing code · *CS:APP* · §5.9, p. 536  
   **Also** — [AAPCS64](https://github.com/ARM-software/abi-aa/blob/main/aapcs64/aapcs64.rst), [LLVM vectorizers](https://llvm.org/docs/Vectorizers.html)

4. **Inner-loop and end-to-end performance measurements**

   File I/O can dominate a command even when its inner loop gets faster. Report the two timings independently.  
   **Book** — *Systems Performance* · §12.3.5, p. 662 · §12.3.9, p. 665  
   **Also** — [Benchmark guide](https://github.com/google/benchmark/blob/main/docs/user_guide.md), [C++ steady_clock](https://en.cppreference.com/w/cpp/chrono/steady_clock.html)

5. **Target ABI, instruction sets and compiler flags**

   Record the ABI, enabled instructions, compiler flags and scalar fallback. Compare equal input lengths for the scalar and native modes. Distinguish instruction throughput from a limit imposed by memory bandwidth.  
   **Book background** — *CS:APP* · §§5.7–5.9, 5.12  
   **Also** — [Intel intrinsics guide](https://www.intel.com/content/www/us/en/docs/intrinsics-guide/index.html) · [System V AMD64 ABI](https://gitlab.com/x86-psABIs/x86-64-ABI)

**Scope** — Use ASCII whitespace. Count the scanning loop separately from total time reading and processing a file.

[Project A01](#A01%20%C2%B7%20CPU%20and%20SIMD%20optimization%20of%20a%20word%20counter) · [All projects](#Projects)

---

<a id="project-darwin" data-legacy="24"></a>

## M01 · macOS virtual memory monitor

**Path** — OS and Kernels (optional)

**Environment** — macOS · Xcode  
**Builds on** — [07](#07%20%C2%B7%20Local%20publish-subscribe%20message%20broker) · [09](#09%20%C2%B7%20Parallel%20file%20search%20engine%20in%20C%2B%2B) · [11](#11%20%C2%B7%20Process%20monitoring%20and%20scheduling%20in%20xv6)

Investigate Darwin through a program you own. XNU combines Mach facilities for tasks, threads and memory with BSD interfaces for processes and files. Build a macOS app that reports its own activity and sends small summaries to a helper.

**First pass** — Use a Mac for this optional project. Project N03 gives an optional comparison for event handling.

- [M01a · Inspect Mach-O segments and load commands](#M01a%20%C2%B7%20Inspect%20Mach-O%20segments%20and%20load%20commands)
- [M01b · Exchange Mach messages between threads](#M01b%20%C2%B7%20Exchange%20Mach%20messages%20between%20threads)
- [M01c · Inspect Mach virtual memory regions and page residency](#M01c%20%C2%B7%20Inspect%20Mach%20virtual%20memory%20regions%20and%20page%20residency)
- [M01d · Monitor pipe input and timers with `kqueue`](#M01d%20%C2%B7%20Monitor%20pipe%20input%20and%20timers%20with%20kqueue)
- [M01e · Bound concurrent sample processing with Grand Central Dispatch](#M01e%20%C2%B7%20Bound%20concurrent%20sample%20processing%20with%20Grand%20Central%20Dispatch)
- [M01f · Format samples in a macOS XPC service](#M01f%20%C2%B7%20Format%20samples%20in%20a%20macOS%20XPC%20service)
- [M01g · Trace a file read through the XNU kernel](#M01g%20%C2%B7%20Trace%20a%20file%20read%20through%20the%20XNU%20kernel)
- **[M01 final · Combine memory sampling, `kqueue` and Dispatch in a macOS monitor](#M01%20final%20%C2%B7%20Combine%20memory%20sampling%2C%20kqueue%20and%20Dispatch%20in%20a%20macOS%20monitor)**

**Read and investigate** — Trace a BSD operation into [XNU](https://github.com/apple-oss-distributions/xnu) and compare its ownership boundary with K02c when available. Compare a memory spike in Instruments with the exact sample and helper latency recorded by your app.

[Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions)

---

<a id="build-darwin-inspect-a-mach-o-executable" data-legacy="24a"></a>

### M01a · Inspect Mach-O segments and load commands

**Platform** — macOS · Xcode command line tools · C17

#### Description

Compile a tiny command that prints its process ID and the sizes of a pointer and a long integer. Compare its object file with the linked executable using `file`, `otool` and `nm`. Locate the architecture, entry information, executable code and the library supplying the process call.

#### Expected behavior

The object file contains a reference to `getpid`. The executable lists a dependency on the system library. Record a symbol address and compare it with the address in LLDB after loading.

#### Concepts to learn

1. **Mach-O segments and load commands**

   Mach-O is the executable format used here. Load commands describe how to map segments and which libraries to load. A segment can contain several sections. Compare the file offset with the virtual address and account for the load slide, the displacement chosen at launch.  
   **Book** — *Advanced Mac OS X Programming* · Chs. 2, 6  
   **Also** — [XNU · EXTERNAL_HEADERS/mach-o/loader.h](https://github.com/apple-oss-distributions/xnu/blob/main/EXTERNAL_HEADERS/mach-o/loader.h), [LLDB · image and symbol commands](https://lldb.llvm.org/use/map.html)

2. **Optional · code signing and entitlements**

   Inspect the signature and entitlements on your own build with `codesign`. Entitlements declare capabilities that the operating system may authorize. Compare the command with the app target in M01f. Keep system protections enabled.  
   **Book background** — *Mac OS X Internals* · §7.6  
   **Also** — [Apple · Entitlements](https://developer.apple.com/documentation/bundleresources/entitlements)

**Scope** — Inspect your own binary for one architecture. Keep it as a fixture for M01g.

[Project M01](#M01%20%C2%B7%20macOS%20virtual%20memory%20monitor) · [All projects](#Projects)

---

<a id="build-darwin-exchange-a-mach-message" data-legacy="24b"></a>

### M01b · Exchange Mach messages between threads

**Platform** — macOS · Xcode command line tools · C17

#### Description

Give one thread a receive right for a new Mach port. Give a second thread a send right. Send a numbered message with a small integer payload. Report the message and demonstrate a bounded receive timeout on the empty port.

#### Expected behavior

The receiver prints message 7 and value 42 exactly once. A second receive times out. Both threads finish and release their rights.

#### Concepts to learn

1. **Mach ports and send and receive rights**

   A Mach task owns an address space and a namespace of rights. A port is a queue. Its local name identifies a right to send or receive. Use the message header to describe which right is used and account for each acquired right at shutdown.  
   **Book** — *Mac OS X Internals* · §§9.2–9.3  
   **Also** — [XNU · osfmk/mach/port.h](https://github.com/apple-oss-distributions/xnu/blob/main/osfmk/mach/port.h)

2. **Mach message headers and payload layout**

   The header gives the size and message identifier. Validate them before interpreting the payload. A timeout ends one wait and leaves the port available for subsequent messages.  
   **Book** — *Mac OS X Internals* · §9.5  
   **Also** — [XNU · osfmk/mach/message.h](https://github.com/apple-oss-distributions/xnu/blob/main/osfmk/mach/message.h)

**Scope** — One task, two threads and one port. No service registration. Initialize the receive size for the message and trailer.

[Project M01](#M01%20%C2%B7%20macOS%20virtual%20memory%20monitor) · [All projects](#Projects)

---

<a id="build-darwin-sample-your-own-virtual-memory" data-legacy="24c"></a>

### M01c · Inspect Mach virtual memory regions and page residency

**Platform** — macOS · Xcode command line tools · C17

#### Description

Create a private anonymous mapping. Query your task with `mach_vm_region` to find the range containing its address and report the protection flags. Touch each page and compare resident memory readings before and after. Unmap and sample again.

#### Expected behavior

The returned range contains the address while mapped. A query for a hole can return a later region. Check containment before reporting a match. Compare with `vmmap` during a pause.

#### Concepts to learn

1. **Virtual memory regions and resident pages**

   An address range can exist before physical pages are resident. Region boundaries can change when adjacent mappings merge. A resident-size sample covers the whole task, including unrelated allocations.  
   **Book** — *Mac OS X Internals* · §§8.4, 8.6–8.7  
   **Also** — [XNU · osfmk/mach/mach_vm.defs](https://github.com/apple-oss-distributions/xnu/blob/main/osfmk/mach/mach_vm.defs), [XNU · osfmk/mach/task_info.h](https://github.com/apple-oss-distributions/xnu/blob/main/osfmk/mach/task_info.h)

2. **Memory sampling and independent snapshot lifetimes**

   Separate collection from formatting. Return the time, region size and resident bytes as values. Retaining a raw pointer into a mapping would tie every consumer to its lifetime.  
   **Book** — *Mac OS X Internals* · §8.17  
   **Also** — [mmap(2)](https://man7.org/linux/man-pages/man2/mmap.2.html), [XNU · osfmk/mach/vm_region.h](https://github.com/apple-oss-distributions/xnu/blob/main/osfmk/mach/vm_region.h)

**Scope** — Use your own task and the actual page size. Release returned object-name rights when present. Report observed changes without requiring a specific resident byte count.

[Project M01](#M01%20%C2%B7%20macOS%20virtual%20memory%20monitor) · [All projects](#Projects)

---

<a id="build-darwin-watch-input-with-kqueue" data-legacy="24d"></a>

### M01d · Monitor pipe input and timers with `kqueue`

**Platform** — macOS · Xcode command line tools · C17

#### Description

Watch a pipe and a periodic timer with `kqueue`. Accept a command to take a sample immediately. Remove the pipe when its writer closes. Continue taking timer samples until a fixed deadline.

#### Expected behavior

Use one byte per command. Two commands in one write cause two samples even if they arrive in one readiness event. Closing the writer leaves no busy loop.

#### Concepts to learn

1. **Event filters and readiness with `kevent`**

   A filter describes a kind of event. Register read readiness and timer expirations through `kevent`. Events can combine several occurrences. Drain readable bytes, including any remaining bytes on end of file, and interpret the timer count separately.  
   **Book** — *Advanced Mac OS X Programming* · Ch. 16  
   **Also** — [Apple · kqueue and kevent](https://developer.apple.com/library/archive/documentation/System/Conceptual/ManPages_iPhoneOS/man2/kqueue.2.html), [XNU · bsd/sys/event.h](https://github.com/apple-oss-distributions/xnu/blob/main/bsd/sys/event.h)

2. **Portable event loop interfaces**

   Expose add, remove and wait operations. Preserve the event identity and normalize only the states shared by both systems. Keep the details of Linux edge triggering and BSD filters inside their implementations.  
   **Book** — *Advanced Mac OS X Programming* · Ch. 16  
   **Also** — [Apple · kqueue and kevent](https://developer.apple.com/library/archive/documentation/System/Conceptual/ManPages_iPhoneOS/man2/kqueue.2.html), [epoll(7)](https://man7.org/linux/man-pages/man7/epoll.7.html)

**Scope** — One event thread and nonblocking input. If you have built N03c, replay its pipe tests with both implementations.

[Project M01](#M01%20%C2%B7%20macOS%20virtual%20memory%20monitor) · [All projects](#Projects)

---

<a id="build-darwin-schedule-bounded-work-with-dispatch" data-legacy="24e"></a>

### M01e · Bound concurrent sample processing with Grand Central Dispatch

**Platform** — macOS · Xcode command line tools · C17 and Clang blocks

#### Description

Submit numbered samples to a Grand Central Dispatch queue for formatting. Use a serial queue to collect results and print in sample order. Limit outstanding work to four. Slow the first task and count deferred or skipped submissions.

#### Expected behavior

Sample 2 can finish first. The display still starts with sample 1. A stop request waits for accepted work without blocking the queue that handles completions.

#### Concepts to learn

1. **Block captures and object lifetime**

   A block is a callable value supported by Clang. A copied block can run after its creating function returns. Copy the sample values or keep their owner alive. A copied pointer alone does not extend the lifetime of its target.  
   **Book** — *Advanced Mac OS X Programming* · Ch. 3  
   **Also** — [Clang · blocks](https://clang.llvm.org/docs/BlockLanguageSpec.html)

2. **Serial queues and shared state isolation**

   A serial queue runs one submitted item at a time. Give it exclusive responsibility for pending results and shutdown state. Scheduling work synchronously onto the same serial queue from itself can deadlock.  
   **Book** — *Advanced Mac OS X Programming* · Ch. 22  
   **Also** — [Apple · Dispatch](https://developer.apple.com/documentation/dispatch)

**Scope** — Use synthetic samples first. Avoid sleeps in coordination logic. Record dropped identifiers so ordering cannot stall on a missing sample.

[Project M01](#M01%20%C2%B7%20macOS%20virtual%20memory%20monitor) · [All projects](#Projects)

---

<a id="build-darwin-move-a-calculation-into-an-xpc-service" data-legacy="24f"></a>

### M01f · Format samples in a macOS XPC service

**Platform** — macOS · Xcode · Objective-C app and bundled XPC service

#### Description

Build a minimal app and a bundled helper. Expose one method that receives a sequence number and byte count and replies with a formatted summary. Test a normal reply and an interrupted connection while a request is pending.

#### Expected behavior

The app and service print different process IDs. Each request finishes once with a result or a visible error. A late reply from an earlier connection cannot replace a newer sample. Set a deadline so a missing reply cannot leave the display waiting forever.

#### Concepts to learn

1. **Objective-C interfaces at the XPC boundary**

   Keep the C sampler independent. An Objective-C protocol declares methods the remote object implements. Describe the interface on both sides and use a reply block for the asynchronous result. Only data supported by that interface crosses the process boundary.  
   **Book** — *Advanced Mac OS X Programming* · Chs. 1, 3  
   **Also** — [Apple · NSXPCConnection](https://developer.apple.com/documentation/foundation/nsxpcconnection), [Apple · NSXPCInterface](https://developer.apple.com/documentation/foundation/nsxpcinterface)

2. **XPC service lifetime and interruption handling**

   The system manages the helper’s lifetime. Distinguish interruption from permanent invalidation. Associate each completion with its connection and sample number and clear pending work on teardown. Singh describes older service concepts. Use Apple’s XPC API for this exercise.\
   **Book** — *Mac OS X Internals* · §§9.2, 9.4  
   **Also** — [Apple · XPC](https://developer.apple.com/documentation/xpc), [Apple · NSXPCConnection](https://developer.apple.com/documentation/foundation/nsxpcconnection)

**Scope** — One app-owned service. Keep the interface to numbers and strings. Accept only the expected message types. Use the project’s normal signing and sandbox settings.

[Project M01](#M01%20%C2%B7%20macOS%20virtual%20memory%20monitor) · [All projects](#Projects)

---

<a id="build-darwin-follow-a-system-call-through-xnu" data-legacy="24g"></a>

### M01g · Trace a file read through the XNU kernel

**Platform** — macOS · Xcode command line tools · C17 and an XNU source release

#### Description

Extend the M01a command to read a few bytes from a regular file. Follow `read` from the user library boundary to the BSD system call table, descriptor lookup and file operation. Annotate the path with the source release and the arguments crossing each boundary.

#### Expected behavior

Show the byte count for a short read and the error after closing the descriptor. Identify the lookup that separates the two paths. Mark which steps came from the debugger and which you inferred from source.

#### Concepts to learn

1. **Mach tasks and BSD process structures**

   A BSD process has resources such as a descriptor table. A Mach task supplies the address space and holds threads. Follow the current thread into the process context used for the lookup.  
   **Book** — *Mac OS X Internals* · §§6.2–6.4, 7.2  
   **Also** — [XNU · bsd/kern/syscalls.master](https://github.com/apple-oss-distributions/xnu/blob/main/bsd/kern/syscalls.master), [XNU · bsd/kern/sys_generic.c](https://github.com/apple-oss-distributions/xnu/blob/main/bsd/kern/sys_generic.c)

2. **Optional · I/O Kit and DriverKit responsibilities**

   Compare the file operation boundary with the driver in K03. Locate the split between kernel I/O Kit responsibilities and a user-space DriverKit extension. Use the older book for architecture only.  
   **Book background** — *Mac OS X Internals* · §§10.2, 10.5  
   **Also** — [Apple · DriverKit](https://developer.apple.com/documentation/driverkit), [Apple · IOKit](https://developer.apple.com/documentation/iokit)

**Scope** — One call and one file type. Use a published release close to your OS version. Record mismatches. Leave the kernel on your Mac unchanged.

[Project M01](#M01%20%C2%B7%20macOS%20virtual%20memory%20monitor) · [All projects](#Projects)

---

<a id="build-darwin-final" data-legacy="24final"></a>

### M01 final · Combine memory sampling, `kqueue` and Dispatch in a macOS monitor

**Platform** — macOS · Xcode · C and Objective-C

#### Description

Build a small app that samples its own memory on a timer or on demand. Use the kqueue loop off the main thread and a pipe for control. The main thread handles the display and writes a command byte on a button press. Bound formatting work with Dispatch. Ask the XPC service for summaries and show the most recent accepted result, skipped samples and connection errors.

#### Expected behavior

Create and touch a temporary mapping, then release it. Compare the time series with `vmmap` and Instruments. Interrupt the helper and verify the app remains responsive, reports the gap and accepts a later sample.

#### Concepts to learn

1. **Virtual memory sample interpretation**

   Stamp samples when collected. Keep the collection time separate from the reply time so a slow helper does not appear to delay the underlying memory change. Identify bookkeeping allocations made by the monitor.  
   **Book** — *Mac OS X Internals* · §§8.4, 8.7  
   **Also** — [Apple · Performance analysis](https://developer.apple.com/documentation/xcode/performance-and-metrics)

2. **Coordinated shutdown across dispatch queues**

   Stop event production before releasing the pipe, account for accepted work and invalidate the connection. Deliver display changes on the main queue and reject results belonging to a previous run.  
   **Book** — *Advanced Mac OS X Programming* · Ch. 22  
   **Also** — [Apple · Dispatch](https://developer.apple.com/documentation/dispatch), [Apple · XPC](https://developer.apple.com/documentation/xpc)

**Scope** — One local process plus its helper. Include the M01a binary inspection and M01g call trace in the design notes. Explain which message rights from M01b the higher-level service abstracts away.

[Project M01](#M01%20%C2%B7%20macOS%20virtual%20memory%20monitor) · [All projects](#Projects)

---

<a id="project-storage" data-legacy="21"></a>

## S02 · Journaled key-value store with crash recovery

**Path** — Distributed Systems

**Builds on** — [08](#08%20%C2%B7%20C%2B%2B%20resource%20management%20and%20binary%20record%20library) · [12](#12%20%C2%B7%20Multi-client%20TCP%20echo%20server%20with%20message%20framing)

Save values under names, rebuild the lookup table after a restart and shrink the data file without losing the newest values.

**First pass** — Keep the file format, durability policy and restart tests for the replicated service.

- [S02a · Encode and append binary journal records](#S02a%20%C2%B7%20Encode%20and%20append%20binary%20journal%20records)
- [S02b · Recover a journal after an interrupted write](#S02b%20%C2%B7%20Recover%20a%20journal%20after%20an%20interrupted%20write)
- [S02c · Compact a journal into an atomic snapshot](#S02c%20%C2%B7%20Compact%20a%20journal%20into%20an%20atomic%20snapshot)
- [S02d · Index journal offsets with a skip list](#S02d%20%C2%B7%20Index%20journal%20offsets%20with%20a%20skip%20list)
- [S02e · Filter key lookups with a Bloom filter](#S02e%20%C2%B7%20Filter%20key%20lookups%20with%20a%20Bloom%20filter)
- **[S02 final · Build a key-value store with journal replay and compaction](#S02%20final%20%C2%B7%20Build%20a%20key-value%20store%20with%20journal%20replay%20and%20compaction)**

**Read and investigate** — Trace the final sync in your journal. Test the last acknowledged value after a truncated copy. Compare the recovery assumptions with [SQLite · atomic commit](https://www.sqlite.org/atomiccommit.html).

[Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions)

---

<a id="build-storage-append-binary-records-to-a-file" data-legacy="21a"></a>

### S02a · Encode and append binary journal records

**Platform** — Linux · C++20

#### Description

Write numbered records of different lengths to the end of a file called a journal. Add a reader that prints where each record begins and what it contains. Include a format version and a checksum to detect damaged bytes. Reuse the byte-order and bounds rules from 12c–12d. Compare the encoded bytes with a fixed record before relying on the decoder.

#### Expected behavior

For a 16-byte header and a three-byte first value, the second record starts at byte 19.

#### Concepts to learn

1. **Append-only journal storage**

   An append-only file puts new data at the end while keeping older entries. If each entry explains how many bytes belong to it, a reader can locate the next one without loading the entire file.  
   **Books** — *DDIA* · Ch. 3 · Hash Indexes · *The Linux Programming Interface* · §4.7, p. 81  
   **Also** — [lseek(2)](https://man7.org/linux/man-pages/man2/lseek.2.html)

2. **Binary record formats and byte offsets**

   A stable byte layout separates stored data from the compiler's struct padding. Version and length fields delimit future format changes.  
   **Books** — *DDIA* · Ch. 4 · Formats for Encoding Data · *The Linux Programming Interface* · §5.6, p. 98  
   **Also** — [SQLite file format](https://www.sqlite.org/fileformat.html)

3. **Partial writes and append semantics**

   Appending selects a position, but one call need not transfer a whole record. Preserve the distinction between a partial record and a committed update.  
   **Book** — *The Linux Programming Interface* · §5.1, p. 90 · §4.5, p. 80  
   **Also** — [write(2)](https://man7.org/linux/man-pages/man2/write.2.html)

4. **Incremental record decoding**

   Replay needs the same boundary discipline as a network parser. Validate fields before allocating or advancing offsets.  
   **Books** — *DDIA* · Ch. 4 · Formats for Encoding Data · *CS:APP* · §10.5.2, p. 898  
   **Also** — [Beej — Network programming, chapter 7](https://beej.us/guide/bgnet/html/split/slightly-advanced-techniques.html)

5. **Truncated records and journal corruption**

   A partial final record and corruption in the middle have different recovery implications. Preserve evidence rather than silently skipping unknown changes.  
   **Book** — [*OSTEP* · §§45.3–45.4](https://pages.cs.wisc.edu/~remzi/OSTEP/file-integrity.pdf#page=4)  
   **Also** — [OSTEP — Crash consistency](https://pages.cs.wisc.edu/~remzi/OSTEP/file-journaling.pdf)

**Scope** — One append-only file and one writer. Read records in order.

[Project S02](#S02%20%C2%B7%20Journaled%20key-value%20store%20with%20crash%20recovery) · [All projects](#Projects)

---

<a id="build-storage-recover-after-an-interrupted-write" data-legacy="21b"></a>

### S02b · Recover a journal after an interrupted write

**Platform** — Linux · C++20

#### Description

Read a copy of a journal cut short during a write. Recover the complete records at the beginning. Report a damaged record in the middle separately from an unfinished last record.

#### Expected behavior

Records 1 and 2 are complete and only half of 3 is present. Recover 1 and 2 and report the partial tail.

#### Concepts to learn

1. **Durability and synchronization errors**

   A successful write can leave data in memory. A failed synchronization leaves durability uncertain and must affect the response.  
   **Book** — *The Linux Programming Interface* · §13.3, p. 239  
   **Also** — [fsync(2)](https://man7.org/linux/man-pages/man2/fsync.2.html), [SQLite atomic commit](https://www.sqlite.org/atomiccommit.html)

2. **Truncated journal records after a crash**

   A torn write leaves only part of a logical update on storage. An atomic commit makes recovery choose either the whole update or none of it. Check record lengths and checksums before treating an update as complete.  
   **Book** — [*OSTEP* · §§42.1–42.3](https://pages.cs.wisc.edu/~remzi/OSTEP/file-journaling.pdf#page=2)  
   **Also** — [SQLite atomic commit](https://www.sqlite.org/atomiccommit.html)

3. **Journal replay and recovery ordering**

   Consider which earlier records must survive when an interrupted append is discarded.  
   **Book** — [*xv6* · §§10.5–10.6, p. 93](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=93)  
   **Also** — [OSTEP — Crash consistency](https://pages.cs.wisc.edu/~remzi/OSTEP/file-journaling.pdf)

**Scope** — Work with disposable copies cut at several positions. Distinguish a complete record from one the program promised had reached storage.

[Project S02](#S02%20%C2%B7%20Journaled%20key-value%20store%20with%20crash%20recovery) · [All projects](#Projects)

---

<a id="build-storage-compact-a-history-of-changes" data-legacy="21c"></a>

### S02c · Compact a journal into an atomic snapshot

**Platform** — Linux · C++20

#### Description

Read a simple history of assignments and deletions. Write a new snapshot containing only the latest surviving values. Replace the previous snapshot without exposing a partially written replacement.

#### Expected behavior

`x=1`, `y=2`, `x=3` and `delete y` leave just `x=3`.

#### Concepts to learn

1. **Checkpoints and write-ahead logging**

   A checkpoint consolidates earlier changes into a new base. Define which history remains necessary after it completes.  
   **Books** — [*OSTEP* · §42.3](https://pages.cs.wisc.edu/~remzi/OSTEP/file-journaling.pdf#page=7) · *DDIA* · Ch. 3 · Hash Indexes  
   **Also** — [SQLite WAL](https://www.sqlite.org/wal.html)

2. **Atomic file replacement**

   Renaming a sibling file can switch a pathname atomically while existing open descriptors still refer to the previous file.  
   **Book** — *The Linux Programming Interface* · §18.4, p. 348  
   **Also** — [rename(2)](https://man7.org/linux/man-pages/man2/rename.2.html)

3. **Directory entry durability**

   Persisting file contents and persisting the directory entry are separate obligations. Test interruption around each transition.  
   **Books** — *The Linux Programming Interface* · §13.3, p. 239 · [*OSTEP* · §42.1](https://pages.cs.wisc.edu/~remzi/OSTEP/file-journaling.pdf#page=2)  
   **Also** — [fsync(2)](https://man7.org/linux/man-pages/man2/fsync.2.html)

**Scope** — One directory and paused updates. Use plain text input for this experiment.

[Project S02](#S02%20%C2%B7%20Journaled%20key-value%20store%20with%20crash%20recovery) · [All projects](#Projects)

---

<a id="build-storage-index-journal-offsets-with-a-skip-list" data-legacy="21d"></a>

### S02d · Index journal offsets with a skip list

**Platform** — Linux · C++20

#### Description

Build `offsets` for the journal from S02a. Map each key to its latest record offset with an ordered skip list. Support insertion, replacement, lookup and a scan from a lower bound. Compare with a sorted reference map.

#### Expected behavior

Insert c at 8, a at 16 and b at 24. Update b to 32. Scanning from b returns b at 32 followed by c at 8. Looking up d reports a miss.

#### Concepts to learn

1. **Skip list levels and ordered lookup**

   The bottom list contains every key. Higher levels skip over groups of keys. Compare key comparisons against a plain forward list. Random promotion gives an expected search advantage, but a poorly distributed or height-limited list can still require a linear scan.  
   **Book** — [*Open Data Structures* · §§4.1–4.2, 4.4](https://opendatastructures.org/ods-cpp/4_Skiplists.html)  
   **Also** — [LevelDB · skip list](https://github.com/google/leveldb/blob/main/db/skiplist.h)

**Scope** — One writer, no deletion and no on-disk pointers. Cap the height and seed the random choices for repeatable tests. Rebuild the index when offsets change.

[Project S02](#S02%20%C2%B7%20Journaled%20key-value%20store%20with%20crash%20recovery) · [All projects](#Projects)

---

<a id="build-storage-filter-missing-keys-before-disk-lookup" data-legacy="21e"></a>

### S02e · Filter key lookups with a Bloom filter

**Platform** — Linux · C++20

#### Description

Build `maybe` for the compacted keys from S02c. Construct a Bloom filter, a bitmap in which several hash positions represent each key. For each lookup, report definitely absent or possibly present. Verify every possible match against an exact index.

#### Expected behavior

Insert red and blue. Both must pass the filter. Use a one-bit filter to force a false positive for green. The final lookup still reports absent. With a larger bitmap, count how many exact misses you avoid.

#### Concepts to learn

1. **Bloom filter membership and false positives**

   A missing bit rules out a key only if the filter contains every indexed key and lookups use identical hashes. Different keys can set the same bits. Divide false positives by queries for absent keys, and check all stored keys for false negatives.  
   **Book** — *DDIA* · Ch. 3 · SSTables and LSM-Trees  
   **Also** — [RocksDB · Bloom filters](https://github.com/facebook/rocksdb/wiki/RocksDB-Bloom-Filter)

**Scope** — One immutable segment. Compare two bitmap sizes on the same absent queries. Rebuild on compaction and never clear a shared bit to delete a key.

[Project S02](#S02%20%C2%B7%20Journaled%20key-value%20store%20with%20crash%20recovery) · [All projects](#Projects)

---

<a id="build-storage-final" data-legacy="21final"></a>

### S02 final · Build a key-value store with journal replay and compaction

**Platform** — Linux · C++20

#### Description

Reuse the block or file ownership interface from S01c or 08. Build `kv` with `put`, `get`, `delete` and `compact`. Rebuild the in-memory index when starting. Interrupt a write or a compaction in a scratch directory and check which confirmed values survive restart.

Try the skip list from S02d for the rebuilt index. Use S02e only for an immutable compacted segment and check newer journal records before relying on a negative result.

Keep a saved journal as a compatibility fixture. Make a small change in an unfamiliar part of another implementation or a previous revision of yours. First reproduce a failing read, then add a regression test and prepare a focused patch that still reads existing journals.

#### Expected behavior

Run `kv put color red`, then `kv put color blue`. After compaction and restart, `kv get color` prints `blue`.

#### Concepts to learn

1. **Journal record framing**

   Stable length and operation fields let replay distinguish an update, a deletion and an incomplete record.  
   **Book** — *DDIA* · Ch. 4 · Formats for Encoding Data · Ch. 3 · Hash Indexes  
   **Also** — [SQLite file format](https://www.sqlite.org/fileformat.html), [write(2)](https://man7.org/linux/man-pages/man2/write.2.html)

2. **Commit policy and durable acknowledgements**

   Define when a command can report success and which already acknowledged changes must survive an interrupted append.  
   **Books** — *The Linux Programming Interface* · §13.3, p. 239 · [*xv6* · §10.5, p. 93](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=93)  
   **Also** — [fsync(2)](https://man7.org/linux/man-pages/man2/fsync.2.html), [OSTEP — Crash consistency](https://pages.cs.wisc.edu/~remzi/OSTEP/file-journaling.pdf)

3. **Atomic snapshot publication**

   A reader reopening the directory must find a complete version. Distinguish publishing a pathname from making the change durable.  
   **Books** — *The Linux Programming Interface* · §18.4, p. 348 · *DDIA* · Ch. 3 · Hash Indexes  
   **Also** — [rename(2)](https://man7.org/linux/man-pages/man2/rename.2.html), [fsync(2)](https://man7.org/linux/man-pages/man2/fsync.2.html)

4. **In-memory index reconstruction**

   Map each live key to its latest valid record location. Rebuild offsets when compaction changes the file.  
   **Books** — *DDIA* · Ch. 3 · Hash Indexes · *C Interfaces and Implementations* · §8.3, p. 125  
   **Also** — [Open Data Structures — Hash tables](https://opendatastructures.org/ods-cpp/5_Hash_Tables.html)

**Scope** — One active process at a time, bounded keys and values. State when the program promises a write will survive a restart.

[Project S02](#S02%20%C2%B7%20Journaled%20key-value%20store%20with%20crash%20recovery) · [All projects](#Projects)

---

<a id="project-replica" data-legacy="22"></a>

## D01 · Primary-backup key-value replication

**Path** — Distributed Systems

**Builds on** — [S02](#S02%20%C2%B7%20Journaled%20key-value%20store%20with%20crash%20recovery)

Keep two copies of a service’s data. Give the copies an order for applying updates, recover after a disconnection and avoid applying a client’s retry twice.

**First pass** — Use fixed roles first. Keep failover for D02.

- [D01a · Deduplicate retried counter updates with request IDs](#D01a%20%C2%B7%20Deduplicate%20retried%20counter%20updates%20with%20request%20IDs)
- [D01b · Replicate a journal from a primary to a follower](#D01b%20%C2%B7%20Replicate%20a%20journal%20from%20a%20primary%20to%20a%20follower)
- [D01c · Test client retries with delayed and lost replies](#D01c%20%C2%B7%20Test%20client%20retries%20with%20delayed%20and%20lost%20replies)
- **[D01 final · Replicate a key-value service and test ambiguous write outcomes](#D01%20final%20%C2%B7%20Replicate%20a%20key-value%20service%20and%20test%20ambiguous%20write%20outcomes)**

**Read and investigate** — Lose the reply after a follower confirms a write. Compare the two journals and show which durable record keeps a retry from applying twice.

[Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions)

---

<a id="build-replica-make-retries-safe-for-a-counter" data-legacy="22a"></a>

### D01a · Deduplicate retried counter updates with request IDs

**Platform** — Linux · C++20 and loopback processes

#### Description

Accept a client identifier, a request number and an increment. Save the result with the number. Drop the first reply, restart and handle the same request again without adding the increment twice.

#### Expected behavior

Starting at 10, request 7 adds 3. Repeating request 7 returns 13 again. A new request can change the value.

#### Concepts to learn

1. **Timeouts and duplicate execution**

   A client waiting for a reply cannot tell whether an operation failed or the reply went missing. Giving each logical operation an identity lets the server recognize a retry after restart.  
   **Book** — *DDIA* · Ch. 8 · Timeouts and Unbounded Delays · Ch. 12 · The End-to-End Argument for Databases  
   **Also** — [AWS · retries](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/)

2. **Idempotent request semantics**

   Repeating an operation is idempotent when the intended effect is the same as doing it once. An increment normally changes the total every time. Remembering a completed request can make a retry safe.  
   **Book** — *DDIA* · Ch. 12 · The End-to-End Argument for Databases  
   **Also** — [RFC 9110 §9.2.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2), [Raft paper](https://raft.github.io/raft.pdf)

3. **Request IDs and duplicate suppression**

   Section 8 describes remembering the latest processed request and response. Reusing an identifier with different data needs defined behavior.  
   **Book** — *DDIA* · Ch. 12 · The End-to-End Argument for Databases  
   **Also** — [Raft paper](https://raft.github.io/raft.pdf)

4. **Atomic persistence of updates and results**

   If the effect and its deduplication record can survive independently, recovery may forget a completed operation.  
   **Books** — *DDIA* · Ch. 7 · The Meaning of ACID · [*OSTEP* · §42.3](https://pages.cs.wisc.edu/~remzi/OSTEP/file-journaling.pdf#page=7)  
   **Also** — [SQLite atomic commit](https://www.sqlite.org/atomiccommit.html)

**Scope** — One outstanding request per client. Save the effect and reply together.

[Project D01](#D01%20%C2%B7%20Primary-backup%20key-value%20replication) · [All projects](#Projects)

---

<a id="build-replica-mirror-a-journal-to-another-process" data-legacy="22b"></a>

### D01b · Replicate a journal from a primary to a follower

**Platform** — Linux · C++20 and loopback processes

#### Description

Send numbered records from a primary process to a follower. Have the follower confirm what it stored. After a disconnect, resume at the next missing record and detect gaps. Reuse the incremental frame decoder design from Project 12. Hand off only complete records and retain each until its storage result is known.

#### Expected behavior

If the follower confirms 40 and reconnects, it needs 41 next. A second copy of 40 must not append another record.

#### Concepts to learn

1. **Primary-backup replication**

   A primary chooses the order of operations. A follower can lag while the primary continues serving reads and writes.  
   **Book** — *DDIA* · Ch. 5 · Leaders and Followers  
   **Also** — [MIT 6.5840 — Distributed Systems](https://pdos.csail.mit.edu/6.824/)

2. **Log matching and follower catch-up**

   Section 5.3 illustrates how validating an existing prefix avoids applying an entry after a gap. This exercise implements only ordered catch-up.  
   **Book** — *DDIA* · Ch. 5 · Setting Up New Followers · Ch. 5 · Implementation of Replication Logs  
   **Also** — [Raft paper](https://raft.github.io/raft.pdf)

3. **Replication acknowledgement policy**

   Receiving a record, writing it and syncing it represent different promises about survival after a crash.  
   **Book** — *DDIA* · Ch. 5 · Synchronous Versus Asynchronous Replication  
   **Also** — [fsync(2)](https://man7.org/linux/man-pages/man2/fsync.2.html)

4. **Duplicate record delivery**

   A lost acknowledgement may cause the primary to resend a record. Use stable identity to avoid applying it twice.  
   **Book** — *DDIA* · Ch. 12 · The End-to-End Argument for Databases · Ch. 11 · Fault Tolerance  
   **Also** — [Raft paper](https://raft.github.io/raft.pdf)

**Scope** — One primary and one follower with fixed roles. One ordered stream.

[Project D01](#D01%20%C2%B7%20Primary-backup%20key-value%20replication) · [All projects](#Projects)

---

<a id="build-replica-simulate-delayed-and-lost-replies" data-legacy="22c"></a>

### D01c · Test client retries with delayed and lost replies

**Platform** — Linux · C++20 and loopback processes

#### Description

Place a relay between a client and service. Arrange repeatable delays, missing replies and pauses in traffic. Compare immediate retries with increasingly spaced retries.

Separate one lost request from a lost reply. Compare client attempts with committed operations using request IDs. Show a partition where one direction works and state what a timeout alone establishes.

#### Expected behavior

Delay a reply beyond the timeout. Count how many requests the client sends before receiving a usable answer or reaching its limit.

#### Concepts to learn

1. **Network delay and disconnect injection**

   A stalled connection and a dropped response leave different evidence at each endpoint. Model the client and server views separately.  
   **Book** — *DDIA* · Ch. 8 · Unreliable Networks  
   **Also** — [Toxiproxy](https://github.com/Shopify/toxiproxy)

2. **TCP retransmission and application deadlines**

   TCP retransmissions repair byte delivery. An application deadline can still expire while the transport is trying to recover.  
   **Book** — *Computer Networking* · §3.5.3  
   **Also** — [RFC 6298 §2](https://www.rfc-editor.org/rfc/rfc6298.html#section-2)

3. **Retry limits, backoff and jitter**

   A retry budget caps attempts or total waiting time. Jitter is a small random change in a delay. It keeps many clients from retrying at exactly the same time. Use a fixed random seed to replay a test.  
   **Book** — [*Site Reliability Engineering* · Ch. 22 · Retries](https://sre.google/sre-book/addressing-cascading-failures/)  
   **Also** — [AWS — Timeouts, retries and jitter](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/)

4. **Message delivery and failure detection**

   Retries can deliver duplicates. A durable record of an applied request can prevent repeated effects within a defined retention window. Compare a delayed node with a stopped one. Identify when a client can only report an unknown outcome.  
   **Book background** — *DDIA* · Chs. 8–9 · Unreliable Networks and Linearizability  
   **Also** — [Raft · client interaction](https://raft.github.io/raft.pdf)

**Scope** — Use messages in memory or on loopback. Control application messages and timing only.

[Project D01](#D01%20%C2%B7%20Primary-backup%20key-value%20replication) · [All projects](#Projects)

---

<a id="build-replica-final" data-legacy="22final"></a>

### D01 final · Replicate a key-value service and test ambiguous write outcomes

**Platform** — Linux · C++20 and loopback processes

#### Description

Reuse the framing, timeout and reconnect tests from the networking exercises. Run two copies of the key-value store. Let the primary accept updates, give them increasing positions in the journal and send them to the follower. Reconnect after a failure, report how far behind the follower is and serve current reads from the primary.

#### Expected behavior

Drop a reply after a stored update. A retry returns the saved answer. Reconnect the follower and verify that both copies eventually contain the same data.

#### Concepts to learn

1. **Client identity and retry tracking**

   Persist the effect and cached response together. A retry must survive a primary restart without applying the change twice.  
   **Book** — *DDIA* · Ch. 12 · The End-to-End Argument for Databases · Ch. 7 · The Meaning of ACID  
   **Also** — [Raft paper](https://raft.github.io/raft.pdf), [SQLite atomic commit](https://www.sqlite.org/atomiccommit.html)

2. **Received and durable log positions**

   Distinguish the highest offset received from the highest offset durably stored. Choose the one that governs acknowledgements.  
   **Book** — *DDIA* · Ch. 5 · Implementation of Replication Logs · Ch. 5 · Synchronous Versus Asynchronous Replication  
   **Also** — [Raft paper](https://raft.github.io/raft.pdf), [fsync(2)](https://man7.org/linux/man-pages/man2/fsync.2.html)

3. **Ambiguous completion after timeouts**

   A timeout can hide a successful operation. Test the recorded history against every permitted outcome for a small workload.  
   **Book** — *DDIA* · Ch. 8 · Timeouts and Unbounded Delays · Ch. 12 · The End-to-End Argument for Databases  
   **Also** — [AWS — Timeouts, retries and jitter](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/), [Jepsen — Linearizability](https://jepsen.io/consistency/models/linearizable)

4. **Optional · snapshot catch-up after compaction**

   A follower may request changes the primary has already removed from its journal. A snapshot supplies the state at a known position. Continue with the later changes from that position.  
   **Book** — *DDIA* · Ch. 5 · Setting Up New Followers · Ch. 3 · Hash Indexes  
   **Also** — [rename(2)](https://man7.org/linux/man-pages/man2/rename.2.html), [fsync(2)](https://man7.org/linux/man-pages/man2/fsync.2.html), [Raft paper](https://raft.github.io/raft.pdf)

5. **Consistency limits of fixed-primary replication**

   Use a short history to reason about stale reads. A fixed primary avoids elections but cannot provide automatic failover merely because another copy exists.  
   **Book** — *DDIA* · Ch. 5 · Problems with Replication Lag · Ch. 9 · Linearizability  
   **Also** — [Jepsen — Linearizability](https://jepsen.io/consistency/models/linearizable), [Raft paper](https://raft.github.io/raft.pdf)

**Scope** — Use put, get and delete, fixed primary and follower roles, and the relay from D01c. State which copies must save an update before success is reported. Catch-up after compaction is an extension.

[Project D01](#D01%20%C2%B7%20Primary-backup%20key-value%20replication) · [All projects](#Projects)

---

<a id="project-consensus" data-legacy="25"></a>

## D02 · Raft consensus for a replicated key-value store

**Path** — Distributed Systems

**Builds on** — [D01](#D01%20%C2%B7%20Primary-backup%20key-value%20replication)

Replace the fixed primary from Project D01 with a group that agrees on a log even when leadership changes. Use three local Raft nodes and a transport that can deliver, delay or drop messages on command. Keep the storage operations from S02.

**First pass** — Use three nodes. Preserve the transport boundary for later replay.

- [D02a · Simulate Raft leader elections](#D02a%20%C2%B7%20Simulate%20Raft%20leader%20elections)
- [D02b · Replicate and commit Raft log entries](#D02b%20%C2%B7%20Replicate%20and%20commit%20Raft%20log%20entries)
- [D02c · Recover Raft state across crashes and leadership changes](#D02c%20%C2%B7%20Recover%20Raft%20state%20across%20crashes%20and%20leadership%20changes)
- **[D02 final · Implement linearizable key-value operations with Raft](#D02%20final%20%C2%B7%20Implement%20linearizable%20key-value%20operations%20with%20Raft)**

**Read and investigate** — Compare the order of persistence, message delivery and application in [etcd · Raft state machine](https://github.com/etcd-io/raft) with one annotated term change in your program. Record the first point at which a client may safely receive success.

[Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions)

---

<a id="build-consensus-elect-a-leader" data-legacy="25a"></a>

### D02a · Simulate Raft leader elections

**Platform** — macOS or Linux · C++20 · local simulation

#### Description

Represent each node as a state machine that receives messages or timer events and emits messages. Start as followers. Let a timeout begin a numbered election, called a term. Print every vote and change of role.

Split a five-node group into two and three. Record votes, terms and which side can elect a leader. Reconnect the group and check that a stale leader steps down when it learns a newer term.

#### Expected behavior

With one node disconnected, the other two can elect a leader. If all three vote for themselves, a later timeout starts a fresh term. Replaying a vote never creates a majority.

#### Concepts to learn

1. **Election timeouts and failure suspicion**

   Silence can mean delay or failure. A timeout starts an election but cannot establish that another process is dead. Stagger timeouts so simultaneous candidates can make progress.  
   **Book** — *DDIA* · Ch. 8 · Timeouts and Unbounded Delays  
   **Also** — [Raft paper · §§5.2, 5.6](https://raft.github.io/raft.pdf)

2. **Majority quorums and voting rules**

   A quorum here is any majority. Any two majorities intersect. Count distinct voters and grant at most one vote per term per node. Update the term and vote before replying. Model these as fields in memory for now and make them durable in D02c. Later, a candidate must also have a sufficiently recent log.  
   **Book** — *DDIA* · Ch. 9 · Fault-Tolerant Consensus  
   **Also** — [Raft paper · §§5.2, 5.4.1](https://raft.github.io/raft.pdf), [etcd · Raft state machine](https://github.com/etcd-io/raft)

**Scope** — Empty logs, fixed membership and distinct node IDs. Use a seeded sequence of timeouts. Include periodic leader heartbeats and step down on a higher term.

[Project D02](#D02%20%C2%B7%20Raft%20consensus%20for%20a%20replicated%20key-value%20store) · [All projects](#Projects)

---

<a id="build-consensus-replicate-and-commit-a-log" data-legacy="25b"></a>

### D02b · Replicate and commit Raft log entries

**Platform** — macOS or Linux · C++20 · local simulation

#### Description

Give every node a log of commands tagged by index and term. Add append requests that verify the preceding entry. Track the matching prefix on each follower. Commit a current-term entry after replication to a majority and apply committed commands in order.

#### Expected behavior

Disconnect C. A and B commit `put red 1`. Reconnect C and resend the last append twice. All three apply the command once. A mismatched previous term triggers a retry from an earlier index.

#### Concepts to learn

1. **Log prefix matching and conflict repair**

   A follower accepts new entries only at a matching history. Compare index and term, discard conflicting uncommitted entries and keep duplicate deliveries harmless.  
   **Book** — *DDIA* · Ch. 5 · Implementation of Replication Logs  
   **Also** — [Raft paper · §5.3](https://raft.github.io/raft.pdf)

2. **Raft commit rules and state machine application**

   A log can contain speculative commands. Apply only the committed prefix. Raft’s leader counts replicas directly to commit an entry from its own term. Earlier entries can become committed through that entry.  
   **Book** — *DDIA* · Ch. 9 · Total Order Broadcast  
   **Also** — [Raft paper · §5.4.2 and Figure 8](https://raft.github.io/raft.pdf)

**Scope** — Keep the leader fixed in this exercise. Include a conflicting uncommitted suffix. Never truncate a committed entry. Include the leader’s commit position in heartbeats so an idle follower can catch up.

[Project D02](#D02%20%C2%B7%20Raft%20consensus%20for%20a%20replicated%20key-value%20store) · [All projects](#Projects)

---

<a id="build-consensus-recover-through-a-leadership-change" data-legacy="25c"></a>

### D02c · Recover Raft state across crashes and leadership changes

**Platform** — macOS or Linux · C++20 · three local state directories

#### Description

Persist the current term, vote and log before responding to the corresponding request. Isolate a leader after a local append. Elect a replacement using Raft’s log freshness rule. Crash and restart the isolated node, restore traffic and print the reconciled logs.

#### Expected behavior

An acknowledged earlier write survives. A write seen only by the old leader can disappear. A candidate missing a committed entry cannot win. A restarted voter cannot vote twice in one term.

#### Concepts to learn

1. **Durable Raft terms, votes and log entries**

   Lost votes can permit two leaders in a term. Use a separate directory per node and test interruption before and after a durable write. On storage failure stop that node before it replies.  
   **Book** — *DDIA* · Ch. 5 · Handling Node Outages  
   **Also** — [Raft paper · Figure 2 and §5.4.1](https://raft.github.io/raft.pdf), [fsync(2)](https://man7.org/linux/man-pages/man2/fsync.2.html)

2. **Leader completeness and log freshness**

   Compare last log terms first and indexes only on a tie. A higher election term alone does not imply a more complete log. Apply this rule on every vote request after combining the earlier mini-projects.\
   **Book** — *DDIA* · Ch. 9 · Fault-Tolerant Consensus  
   **Also** — [Raft paper · §§5.4.1–5.4.3](https://raft.github.io/raft.pdf)

**Scope** — Reuse S02b for truncated tails. Rebuild volatile state from committed commands once commitment is known. No compaction or membership changes.

[Project D02](#D02%20%C2%B7%20Raft%20consensus%20for%20a%20replicated%20key-value%20store) · [All projects](#Projects)

---

<a id="build-consensus-final" data-legacy="25final"></a>

### D02 final · Implement linearizable key-value operations with Raft

**Platform** — macOS or Linux · C++20 · three local nodes

#### Description

Build `raftkv`. Route commands to the elected leader and run the same put, get and retry workload from Project D01. Record client IDs, request numbers and results in the replicated state. Send reads through the log too. Report an outcome only after that operation commits and is applied.

Read through a delayed follower and compare with a read coordinated through the group. Classify stale observations. A leader’s local state alone cannot prove that it is still entitled to serve a linearizable read.

#### Expected behavior

Drop a successful reply, change leaders and repeat the request. The client gets its original result. A minority cannot confirm a new write or a fresh read. After healing, all nodes agree on the committed prefix and state.

#### Concepts to learn

1. **Linearizability of client operations**

   Linearizability means completed operations can be arranged in one legal order respecting real-time precedence. An old leader isolated from the majority may still believe it leads. Require fresh confirmation through the log before answering a read.  
   **Book** — *DDIA* · Ch. 9 · Linearizability  
   **Also** — [Raft paper · §8](https://raft.github.io/raft.pdf)

2. **Consensus safety and progress under partitions**

   Check safety during partitions by comparing applied entries at each index. Check progress separately once a majority can communicate again. Retain the term, commit position and client history for each run.  
   **Book** — *DDIA* · Ch. 9 · Fault-Tolerant Consensus  
   **Also** — [Raft paper · Figure 3](https://raft.github.io/raft.pdf), [MIT · distributed systems](https://pdos.csail.mit.edu/6.824/)

3. **Lost replies and replicated deduplication**

   A server can apply a write and crash before replying. Save the last request number and result for each client with the application update. Replaying a duplicate should return that result, even after a change of leader. Use the same recovery test with the reply lost before and after commitment.  
   **Book** — *DDIA* · Ch. 12 · The End-to-End Argument for Databases  
   **Also** — [Raft paper · §8](https://raft.github.io/raft.pdf)

**Scope** — One outstanding command per client. Log reads for simplicity. After recovery replay into empty application state or persist the applied position with the data and deduplication records. Assume fixed membership, crash recovery and eventually stable communication with a majority after healing. Keep the simulator transport available for D04.

[Project D02](#D02%20%C2%B7%20Raft%20consensus%20for%20a%20replicated%20key-value%20store) · [All projects](#Projects)

---

<a id="project-shards" data-legacy="26"></a>

## D03 · Sharded key-value store with range migration

**Path** — Distributed Systems

**Builds on** — [D02](#D02%20%C2%B7%20Raft%20consensus%20for%20a%20replicated%20key-value%20store)

A shard holds part of a dataset. A replica holds another copy of that part. Route keys across several independently replicated groups and observe how changing placement affects traffic.

**First pass** — Use a paused range transfer. Leave live migration and changing group membership for later.

- [D03a · Assign keys to shards with consistent hashing](#D03a%20%C2%B7%20Assign%20keys%20to%20shards%20with%20consistent%20hashing)
- [D03b · Route key operations to replicated shard groups](#D03b%20%C2%B7%20Route%20key%20operations%20to%20replicated%20shard%20groups)
- [D03c · Migrate a key range between shards](#D03c%20%C2%B7%20Migrate%20a%20key%20range%20between%20shards)
- **[D03 final · Benchmark a sharded key-value store under skewed workloads](#D03%20final%20%C2%B7%20Benchmark%20a%20sharded%20key-value%20store%20under%20skewed%20workloads)**

**Read and investigate** — Compare the range movement with [Dynamo · partitioning and replication](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf). Confirm whether the busiest shard has the most keys or the most requests.

[Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions)

---

<a id="build-shards-place-keys-on-a-ring" data-legacy="26a"></a>

### D03a · Assign keys to shards with consistent hashing

**Platform** — macOS or Linux · C++20 · local simulation

#### Description

Map a repeatable list of keys and shard tokens onto a circular integer range. Send a key to the first token at or above its position, wrapping at the end. Compare movement after adding one token with taking a remainder by the number of shards.

#### Expected behavior

With tokens 20 and 80, positions 12 and 95 go to 20. Adding token 50 moves position 35 from 80 to 50 while 12 and 95 stay put.

#### Concepts to learn

1. **Consistent hashing and ring placement**

   An ordered ring confines ownership changes to affected intervals. Binary search finds the successor token. Multiple tokens per shard can improve balance. A single hot key still maps to one owner.  
   **Book** — *DDIA* · Ch. 6 · Partitioning by Hash of Key  
   **Also** — [Dynamo · partitioning and replication](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf), [Lower bound](https://en.cppreference.com/w/cpp/algorithm/lower_bound.html)

**Scope** — One documented stable hash across processes. Accept explicit positions for tests. Reject duplicate token positions.

[Project D03](#D03%20%C2%B7%20Sharded%20key-value%20store%20with%20range%20migration) · [All projects](#Projects)

---

<a id="build-shards-route-requests-to-replica-groups" data-legacy="26b"></a>

### D03b · Route key operations to replicated shard groups

**Platform** — macOS or Linux · C++20 · local simulation

#### Description

Create two three-node groups from D02. Give the router a versioned placement table and a leader hint per group. Route puts and gets by key. Retry a stale leader hint with the same client request identity and a deadline.

Treat the placement table as a small discovery service. Move one endpoint, replay a stale route and refresh the version. Compare even key counts with a trace dominated by one key. Balance only among replicas allowed to serve that request.

#### Expected behavior

A leadership change in one group leaves the other available. A request carrying an obsolete placement version is rejected with a refresh instruction. Never forward the same write indefinitely.

#### Concepts to learn

1. **Replication and horizontal partitioning**

   The placement table selects a group. Its consensus protocol selects a leader. Keep those decisions separate so ordinary leader changes do not move unrelated keys.  
   **Book** — *DDIA* · Ch. 6 · Partitioning and Replication, Request Routing  
   **Also** — [Raft paper · §8](https://raft.github.io/raft.pdf), [MIT · distributed systems](https://pdos.csail.mit.edu/6.824/)

2. **Service discovery and load balancing**

   Discovery resolves a group into candidate endpoints. A routing policy chooses among valid destinations. Compare request counts and queue delay by endpoint. A popular key can overload one group despite an even hash distribution.  
   **Book** — [*Site Reliability Engineering* · Ch. 20 · Load Balancing in the Datacenter](https://sre.google/sre-book/load-balancing-datacenter/)  
   **Also** — [Dynamo · partitioning](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf)

**Scope** — Single-key operations. Verify ownership at the destination as well as at the router. Serialize requests per client. A retry must carry its original request number across a change of leader.

[Project D03](#D03%20%C2%B7%20Sharded%20key-value%20store%20with%20range%20migration) · [All projects](#Projects)

---

<a id="build-shards-move-a-range-between-shards" data-legacy="26c"></a>

### D03c · Migrate a key range between shards

**Platform** — macOS or Linux · C++20 · local simulation

#### Description

Pause requests for one range and drain outstanding operations. Copy its committed contents, deletion records and retry history to the destination. Verify the copy and publish the new placement version before resuming. Keep unrelated ranges available.

#### Expected behavior

Interrupt the copy before publication. The previous owner remains authoritative. Retry the move, then send a request with the old version. It must refresh before the new owner accepts it.

#### Concepts to learn

1. **Shard rebalancing and ownership transfer**

   A placement change needs an agreed cutover point. Store retry results with the affected keys so an old request cannot take effect again at the new owner. A paused range lets the copy represent one stable state. Keep the original data until the new version is active and verified.  
   **Book** — *DDIA* · Ch. 6 · Rebalancing Partitions  
   **Also** — [Dynamo · partitioning and replication](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf)

2. **Optional · cross-shard transaction coordination**

   Moving one range under a pause avoids coordinating a live update across two owners. Read how two-phase commit asks participants to prepare before the coordinator decides. Trace what a prepared participant must do if the coordinator disappears.  
   **Book background** — *DDIA* · Ch. 9 · Atomic Commit and Two-Phase Commit  
   **Also** — [MIT · distributed systems](https://pdos.csail.mit.edu/6.824/)

3. **Optional · two-phase commit and coordinator failure**

   Sketch a transfer that updates two keys in different groups. Trace a coordinator failure after both sides prepare but before the decision arrives. Contrast the all-or-nothing decision with replication inside one group. Keep the project limited to one key per operation.  
   **Book** — *DDIA* · Ch. 9 · Atomic Commit and Two-Phase Commit  
   **Also** — [PostgreSQL · two-phase transactions](https://www.postgresql.org/docs/current/two-phase.html)

**Scope** — One coordinator and one move at a time. Keep the coordinator alive. After publication, prevent the old owner from serving the moved range. Skip live migration.

[Project D03](#D03%20%C2%B7%20Sharded%20key-value%20store%20with%20range%20migration) · [All projects](#Projects)

---

<a id="build-shards-final" data-legacy="26final"></a>

### D03 final · Benchmark a sharded key-value store under skewed workloads

**Platform** — macOS or Linux · C++20 · local simulation

#### Description

Build `shardbench`. Run the same request count once with uniform keys and once with most requests aimed at one key. Add a third group, move ranges with D03c and report per-group load, moved keys, errors and latency percentiles.

#### Expected behavior

After a move, every acknowledged key still reads back from its new owner. Adding tokens can improve uniform distribution while the single hot key continues to dominate one group.

#### Concepts to learn

1. **Key skew and load distribution**

   Count requests as well as stored bytes. A balanced key count can hide a heavily loaded owner. Separate retries and migration pauses from service time when explaining latency.  
   **Book** — *DDIA* · Ch. 6 · Skewed Workloads and Relieving Hot Spots  
   **Also** — [Dynamo · partitioning and replication](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf), [Google SRE · load balancing](https://sre.google/sre-book/load-balancing-datacenter/)

2. **Independent verification of shard placement**

   Replay acknowledged operations in order against an unsharded reference map. Pause writes and enumerate each logical shard once, ignoring replica copies. Verify that every live key appears in exactly one serving shard and that its value matches the map.  
   **Book** — *DDIA* · Ch. 6 · Rebalancing Partitions  
   **Also** — [MIT · distributed systems](https://pdos.csail.mit.edu/6.824/)

**Scope** — Use a fixed seed and compare final values with one reference map. Keep one placement coordinator. No cross-shard transactions.

[Project D03](#D03%20%C2%B7%20Sharded%20key-value%20store%20with%20range%20migration) · [All projects](#Projects)

---

<a id="project-simulation" data-legacy="27"></a>

## D04 · Deterministic distributed systems test harness

**Path** — Distributed Systems

**Builds on** — [D02](#D02%20%C2%B7%20Raft%20consensus%20for%20a%20replicated%20key-value%20store) · [D03](#D03%20%C2%B7%20Sharded%20key-value%20store%20with%20range%20migration)

Turn the relay from D01c and the state machines from D02 into a controlled experiment. Preserve a short input that reproduces a failure even when running the experiment on another day.

**First pass** — Use small reproducible histories and document the limits of the checker.

- [D04a · Replay distributed events with a virtual clock](#D04a%20%C2%B7%20Replay%20distributed%20events%20with%20a%20virtual%20clock)
- [D04b · Inject network and node failures and compare clocks](#D04b%20%C2%B7%20Inject%20network%20and%20node%20failures%20and%20compare%20clocks)
- [D04c · Check single-key histories for linearizability](#D04c%20%C2%B7%20Check%20single-key%20histories%20for%20linearizability)
- **[D04 final · Replay distributed failures and verify operation histories](#D04%20final%20%C2%B7%20Replay%20distributed%20failures%20and%20verify%20operation%20histories)**

**Read and investigate** — Read how [FoundationDB uses simulation](https://apple.github.io/foundationdb/testing.html). Give someone the seed and trace for a stale read. Verify it can be reproduced from a clean checkout without relying on your local database.

[Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions)

---

<a id="build-simulation-replay-messages-on-a-virtual-clock" data-legacy="27a"></a>

### D04a · Replay distributed events with a virtual clock

**Platform** — macOS or Linux · C++20 · local simulation

#### Description

Let one event queue deliver messages, timer expirations and client requests. Advance virtual time to the next event. Order ties by a sequence number. Record the seed, configuration and every delivery decision.

#### Expected behavior

Repeat a run with a leader timeout and a delayed heartbeat at the same instant. The same seed gives the same trace. Reversing the tie order creates a second reproducible case.

#### Concepts to learn

1. **Deterministic event scheduling**

   The simulator supplies time and every choice of delivery. Remove accidental choices such as unordered iteration and unseeded randomness. A reproducible trace lets you rerun one ordering under a debugger.  
   **Book** — [*Site Reliability Engineering* · Ch. 17 · Types of Software Testing](https://sre.google/sre-book/testing-reliability/)  
   **Also** — [etcd · Raft state machine](https://github.com/etcd-io/raft), [FoundationDB · simulation](https://apple.github.io/foundationdb/testing.html)

**Scope** — Use the heap from N03d or a standard priority queue. Simulate three nodes in one process. No wall-clock sleeps.

[Project D04](#D04%20%C2%B7%20Deterministic%20distributed%20systems%20test%20harness) · [All projects](#Projects)

---

<a id="build-simulation-inject-faults-and-compare-clocks" data-legacy="27b"></a>

### D04b · Inject network and node failures and compare clocks

**Platform** — macOS or Linux · C++20 · local simulation

#### Description

Add events for a directed link outage, delayed replies, duplicate messages, a paused node and restart from durable storage. Give each node a wall-clock offset. Retain a monotonic timer for deadlines and a logical counter for comparing causal events.

Record wall time, monotonic elapsed time and logical order for the same send and receive. Simulate delayed clock correction. Identify two events that clock synchronization alone cannot order reliably.

#### Expected behavior

Move one wall clock back while a request is pending. Its deadline still expires. A delayed reply can cross a restart. After restoring delivery, a healthy majority should make progress.

#### Concepts to learn

1. **Wall clocks, monotonic time and logical clocks**

   Elapsed time requires a clock that does not jump with calendar corrections. For a logical clock, increment a local counter for each event. Include it with outgoing messages. On receipt, advance to one more than the larger of the local and received counters. Causally earlier events get smaller values, but smaller values alone cannot prove causation.  
   **Book** — *DDIA* · Ch. 8 · Unreliable Clocks and Ch. 9 · Ordering and Causality  
   **Also** — [Lamport · time and event ordering](https://lamport.azurewebsites.net/pubs/time-clocks.pdf)

2. **Cluster membership and failure suspicion**

   A timeout can mark an endpoint suspect for routing. It cannot remove a voter from a consensus group. Keep membership fixed and explain why two separated groups must never independently lower the quorum.  
   **Book** — *DDIA* · Ch. 9 · Membership and Coordination Services  
   **Also** — [Raft paper · §6](https://raft.github.io/raft.pdf)

**Scope** — Run each fault alone before combining two. Distinguish a pause that preserves memory from a crash that discards volatile state.

[Project D04](#D04%20%C2%B7%20Deterministic%20distributed%20systems%20test%20harness) · [All projects](#Projects)

---

<a id="build-simulation-check-a-history-against-a-simple-model" data-legacy="27c"></a>

### D04c · Check single-key histories for linearizability

**Platform** — macOS or Linux · C++20 · local simulation

#### Description

Record invocation and completion events for a single key. Enumerate legal orderings of at most eight operations, preserving every completion that precedes a later invocation. Start from one known value. Compare each ordering with a sequential map and print a matching order or the failing history.

#### Expected behavior

After a successful write of 2, a later read of 1 with no intervening writes must fail. A read overlapping the write may see either value. A timeout alone cannot prove that the write failed.

#### Concepts to learn

1. **Linearizability checking against a sequential model**

   Overlapping operations can be ordered in either direction when their results permit it. Build a graph of required precedence and explore operations whose predecessors have all run. Use backtracking to undo a choice and try another ready operation when the current branch fails. Stop as soon as a result disagrees with the model.  
   **Book** — *DDIA* · Ch. 9 · Linearizability  
   **Also** — [Porcupine · history checker](https://github.com/anishathalye/porcupine), [*Open Data Structures* · §12.3](https://opendatastructures.org/ods-cpp/12_Graphs.html)

**Scope** — Use put and get only. Give each logical operation a unique ID. For an unresolved write, consider both omission and possible completion. Mark oversized histories inconclusive.

[Project D04](#D04%20%C2%B7%20Deterministic%20distributed%20systems%20test%20harness) · [All projects](#Projects)

---

<a id="build-simulation-final" data-legacy="27final"></a>

### D04 final · Replay distributed failures and verify operation histories

**Platform** — macOS or Linux · C++20 · local simulation

#### Description

Build `replay` to run a recorded scenario against D02, then against one key in D03. Correlate client request IDs, placement versions, terms, applied log indexes and replies. Save a failing seed and remove unrelated events while preserving the same failure. Keep the original trace if removing an event makes the remaining schedule impossible.

#### Expected behavior

Use a local test double that returns one stale read. Find and replay the violation, then replace the double with the correct implementation. Report safety during the partition and time to resume service after healing separately.

#### Concepts to learn

1. **Reproducible regression traces and recovery time**

   Keep the smallest useful trace with the expected outcome. Measure time to a successful operation after restoring a majority and distinguish an incomplete history from an actual consistency violation.  
   **Book** — [*Site Reliability Engineering* · Ch. 17 · Types of Software Testing](https://sre.google/sre-book/testing-reliability/)  
   **Also** — [FoundationDB · testing](https://apple.github.io/foundationdb/testing.html), [MIT · distributed systems](https://pdos.csail.mit.edu/6.824/)

2. **Limits of execution history analysis**

   A failing history disproves the claimed behavior for that execution. A timeout with a lost reply leaves an unknown outcome. Preserve incomplete calls, cluster events and the checker’s decision separately so you can distinguish a real violation from missing evidence.  
   **Book** — *DDIA* · Ch. 9 · Linearizability  
   **Also** — [Porcupine · executable models](https://github.com/anishathalye/porcupine)

**Scope** — One short history per key. Keep a run manifest with the revision, initial state, seed and choice of fault. Preserve the exact event schedule as well as the seed. A passing sample covers only the executions tested.

[Project D04](#D04%20%C2%B7%20Deterministic%20distributed%20systems%20test%20harness) · [All projects](#Projects)

---

<a id="project-releases" data-legacy="23"></a>

## Q01 · Linux kernel regression and rollback testing

**Path** — OS and Kernels (optional)

**Environment** — ARM64 Linux guests  
**Builds on** — [12](#12%20%C2%B7%20Multi-client%20TCP%20echo%20server%20with%20message%20framing) · [K04](#K04%20%C2%B7%20Linux%20kernel%20patch%20for%20per-CPU%20statistics)

Use the same service and workload to compare a known working kernel with a candidate. Decide whether the evidence supports switching and show that the baseline can be restored.

**First pass** — Keep the workload fixed and write a release recommendation that another engineer can reproduce.

- [Q01a · Automate Linux guest boot and kernel version checks](#Q01a%20%C2%B7%20Automate%20Linux%20guest%20boot%20and%20kernel%20version%20checks)
- [Q01b · Generate a repeatable TCP service workload](#Q01b%20%C2%B7%20Generate%20a%20repeatable%20TCP%20service%20workload)
- [Q01c · Rehearse a Linux kernel rollback and verify service recovery](#Q01c%20%C2%B7%20Rehearse%20a%20Linux%20kernel%20rollback%20and%20verify%20service%20recovery)
- **[Q01 final · Compare Linux kernel releases under a network service workload](#Q01%20final%20%C2%B7%20Compare%20Linux%20kernel%20releases%20under%20a%20network%20service%20workload)**

**Read and investigate** — Take a known good run, change only the offered load and test whether the report flags the comparison as invalid. Keep tool versions, invocation and machine details with the result.

[Study paths](#Study%20paths) · [All projects](#Projects) · [Books and editions](#Books%20and%20editions)

---

<a id="build-releases-launch-a-test-guest" data-legacy="23a"></a>

### Q01a · Automate Linux guest boot and kernel version checks

**Platform** — ARM64 Linux guests · C, C++ and shell

#### Description

Build a command that starts a chosen kernel and guest filesystem, waits for a working user program and records the actual running release. Save the console output when startup fails.

#### Expected behavior

If the guest starts a different kernel than requested, report the mismatch even if the prompt appears.

#### Concepts to learn

1. **Baseline and candidate kernel selection**

   The baseline is the known working release. The candidate is the proposed replacement. Matching the guest software and workload helps isolate the effect of changing only the kernel.  
   **Books** — *Systems Performance* · §12.3.5, p. 662 · [*Site Reliability Engineering* · Ch. 8 · Hermetic Builds](https://sre.google/sre-book/release-engineering/)  
   **Also** — [QEMU · system emulation](https://www.qemu.org/docs/master/system/introduction.html)

2. **Virtual hardware and kernel boot options**

   Machine type, CPU model and console selection influence which device drivers and boot paths are exercised.  
   **Books** — [*Kernel Module Guide* · §1.8](https://sysprog21.github.io/lkmpg/) · *Systems Performance* · §11.2.1, p. 588  
   **Also** — [QEMU Arm virt](https://www.qemu.org/docs/master/system/arm/virt.html)

3. **Guest startup and shutdown**

   Route serial output into a per-run log and define how the harness recognizes a stalled guest.  
   **Book background** — [*Kernel Module Guide* · §1.8](https://sysprog21.github.io/lkmpg/) · *Systems Performance* · §11.2.4, p. 597  
   **Also** — [QEMU — Invocation](https://www.qemu.org/docs/master/system/invocation.html), [QEMU system emulation](https://www.qemu.org/docs/master/system/introduction.html)

4. **Booted kernel version verification**

   Read the running release from inside the guest. A filename alone cannot prove that the intended image booted.  
   **Books** — *The Linux Programming Interface* · §12.2, p. 229 · *Systems Performance* · §4.3.1, p. 140  
   **Also** — [uname(2)](https://man7.org/linux/man-pages/man2/uname.2.html)

**Scope** — One disposable guest template and a boot timeout.

[Project Q01](#Q01%20%C2%B7%20Linux%20kernel%20regression%20and%20rollback%20testing) · [All projects](#Projects)

---

<a id="build-releases-generate-a-repeatable-workload" data-legacy="23b"></a>

### Q01b · Generate a repeatable TCP service workload

**Platform** — ARM64 Linux guests · C, C++ and shell

#### Description

Build a client that creates bursts of requests, idle connections and slow readers. Use the echo or HTTP service, or a small local equivalent. Count successful, failed and timed-out requests separately. Use an identical request trace for both releases. If using the framed echo server, include split headers and empty frames so the comparison also checks the parser contract.

#### Expected behavior

Out of 100 requests, 92 succeed, five fail and three time out. Report all three counts alongside response times.

#### Concepts to learn

1. **TCP buffers and flow control**

   A stalled reader can fill send buffers and push waiting into the application. Account for both forms of queued data.  
   **Books** — *Computer Networking* · §3.5.5 · *Systems Performance* · §10.3.6, p. 507  
   **Also** — [tcp(7)](https://man7.org/linux/man-pages/man7/tcp.7.html)

2. **CPU, memory and network saturation**

   Compare CPU demand, memory pressure and network saturation on the load generator as well as the service.  
   **Book** — *Systems Performance* · §2.5.9, p. 47  
   **Also** — [Linux performance](https://www.brendangregg.com/linuxperf.html), [ss(8)](https://man7.org/linux/man-pages/man8/ss.8.html)

3. **Response time distributions and percentiles**

   A percentile is a cutoff for a fraction of the samples. A 95th-percentile time of 80 ms means about 95% of measured requests took at most 80 ms. Report errors and timeouts separately so missing observations cannot make a release look faster.  
   **Book** — *Systems Performance* · §§2.8.3–2.8.6, p. 75  
   **Also** — [HdrHistogram — Coordinated omission](https://github.com/HdrHistogram/HdrHistogram)

4. **Request timeouts and latency measurement bias**

   A timeout caps how long a client observes a request. Ignoring timeouts can make an overloaded system appear faster.  
   **Book** — [*Site Reliability Engineering* · Ch. 22 · Latency and Deadlines](https://sre.google/sre-book/addressing-cascading-failures/)  
   **Also** — [clock_gettime(2)](https://man7.org/linux/man-pages/man2/clock_gettime.2.html)

**Scope** — Only a local service. Keep the offered load the same across runs and save individual observations.

[Project Q01](#Q01%20%C2%B7%20Linux%20kernel%20regression%20and%20rollback%20testing) · [All projects](#Projects)

---

<a id="build-releases-rehearse-restoring-a-working-release" data-legacy="23c"></a>

### Q01c · Rehearse a Linux kernel rollback and verify service recovery

**Platform** — ARM64 Linux guests · C, C++ and shell

#### Description

Write a script that switches a disposable workload back to a known working guest after a controlled failure. Recheck the response and a marker saved before the switch.

#### Expected behavior

After a failed candidate boot, the baseline responds to an echo request and reads the original marker from persistent test storage.

#### Concepts to learn

1. **Kernel version and configuration records**

   Capture the failed build, environment and reproducer before replacing the running image so the original evidence survives.  
   **Book** — [*Site Reliability Engineering* · Ch. 8 · Hermetic Builds](https://sre.google/sre-book/release-engineering/)  
   **Also** — [Linux bug reports](https://docs.kernel.org/admin-guide/reporting-issues.html)

2. **Runtime kernel and service verification**

   Confirm the intended kernel is running and compare the new smoke results with its original baseline.  
   **Books** — *The Linux Programming Interface* · §12.2, p. 229 · *Systems Performance* · §4.3.1, p. 140  
   **Also** — [uname(2)](https://man7.org/linux/man-pages/man2/uname.2.html)

3. **Data persistence across restarts**

   A process restart or image change may discard uncommitted work. Define which acknowledged requests must still be observable.  
   **Books** — *The Linux Programming Interface* · §13.3, p. 239 · [*OSTEP* · §42.1](https://pages.cs.wisc.edu/~remzi/OSTEP/file-journaling.pdf#page=2)  
   **Also** — [fsync(2)](https://man7.org/linux/man-pages/man2/fsync.2.html), [rename(2)](https://man7.org/linux/man-pages/man2/rename.2.html)

**Scope** — Use two compatible guest images and a separate disposable data volume.

[Project Q01](#Q01%20%C2%B7%20Linux%20kernel%20regression%20and%20rollback%20testing) · [All projects](#Projects)

---

<a id="build-releases-final" data-legacy="23final"></a>

### Q01 final · Compare Linux kernel releases under a network service workload

**Platform** — ARM64 Linux guests · C, C++ and shell

#### Description

Build `qualify baseline candidate`. A small Python or shell program can coordinate runs, preserve command lines and collect summaries. Alternate runs of both kernels using the same service, guest files and workload. Compare correctness, failures, throughput and response times. Report an improvement, regression or inconclusive result. Restore the baseline after a failed trial and verify recovery.

#### Expected behavior

A candidate with faster successful responses but missing replies fails the correctness test. Two runs within normal baseline variation can remain inconclusive.

#### Concepts to learn

1. **Kernel, configuration and workload identity**

   The comparison needs the actual booted releases, effective configurations and workload identities, even when the supplied filenames look correct.  
   **Books** — [*Site Reliability Engineering* · Ch. 8 · Hermetic Builds](https://sre.google/sre-book/release-engineering/) · *Systems Performance* · §12.3.5, p. 662  
   **Also** — [Linux Kconfig](https://docs.kernel.org/kbuild/kconfig-language.html), [uname(2)](https://man7.org/linux/man-pages/man2/uname.2.html)

2. **Correctness and performance acceptance criteria**

   Separate unsupported tests, boot failures and service errors. A low percentile cannot compensate for discarded failed requests.  
   **Book** — [*The Site Reliability Workbook* · Ch. 16 · Selecting and Evaluating Metrics](https://sre.google/workbook/canarying-releases/)  
   **Also** — [Linux · kselftest](https://docs.kernel.org/dev-tools/kselftest.html), [HdrHistogram — Coordinated omission](https://github.com/HdrHistogram/HdrHistogram)

3. **Run-to-run variation and decision uncertainty**

   Compare baseline against itself to estimate noise. Reserve a decision for ambiguous runs instead of promoting on insufficient evidence.  
   **Book** — *Systems Performance* · §12.3.9, p. 665 · §2.8.4, p. 76  
   **Also** — [Benchmark guide](https://github.com/google/benchmark/blob/main/docs/user_guide.md)

4. **Rollback verification and failure logs**

   Keep the original failing logs and verify the service contract again after restart, including any required persistent state.  
   **Books** — [*The Site Reliability Workbook* · Ch. 16 · Canary Implementation](https://sre.google/workbook/canarying-releases/) · [*Site Reliability Engineering* · Ch. 8 · Deployment](https://sre.google/sre-book/release-engineering/)  
   **Also** — [Linux bug reports](https://docs.kernel.org/admin-guide/reporting-issues.html), [fsync(2)](https://man7.org/linux/man-pages/man2/fsync.2.html)

**Scope** — Use two local kernels and one fixed workload. Keep a small results table with the booted releases, configuration, measurements and recovery outcome. The simple echo service from 12b is enough if you adapt the workload to sequential connections.

[Project Q01](#Q01%20%C2%B7%20Linux%20kernel%20regression%20and%20rollback%20testing) · [All projects](#Projects)

---

<a id="books"></a>

## Books and editions

[Technique and source index](#Technique%20and%20source%20index) · [DSA index](#Data%20structures%20and%20algorithms%20index) · [All projects](#Projects)

**§9.6.2** means Chapter 9, Section 6, Subsection 2. A single page number gives the start of the reading. Only freely readable books and manuals have links. Other entries give the edition and exact reading in plain text. Supporting links lead to public documentation, code and papers.

The edition in each row applies to the section references throughout the projects. The C examples use C17. In *Modern C* and Beej’s online text, use the material common to C17 and later editions. The linked C11 committee draft covers the core rules used here, including atomics.

For Darwin, Singh and Dalrymple describe earlier versions of macOS. Use the linked Apple documentation and installed SDK headers for current interfaces. Patterson and Hennessy use a teaching subset of ARM. Use Apple’s ABI for code that runs on Apple silicon.

**Book background** marks a related explanation. Use the accompanying reference for the exact API or algorithm. Love, Corbet and Gorman describe older Linux kernels. Check the linked kernel docs and your source tree for current behavior. CS:APP uses x86-64 for machine code. Project A01 offers AArch64 on Apple silicon and x86-64 on Linux.

### Systems, operating systems and networking

| Book | Author and edition | Access | Projects |
| --- | --- | --- | --- |
| *The Linux Programming Interface* | Michael Kerrisk · 2010 | Print or ebook reference | [01](#01%20%C2%B7%20Unix%20command-line%20utilities%20in%20C), [02](#02%20%C2%B7%20C%20library%20for%20byte%20buffers%20and%20text%20parsing), [04](#04%20%C2%B7%20Unix%20shell%20with%20pipelines%20and%20job%20control), [05](#05%20%C2%B7%20Memory%20allocator%20library%20in%20C), [06](#06%20%C2%B7%20Virtual%20memory%20and%20page%20replacement%20simulator), [07](#07%20%C2%B7%20Local%20publish-subscribe%20message%20broker), [09](#09%20%C2%B7%20Parallel%20file%20search%20engine%20in%20C%2B%2B), [10](#10%20%C2%B7%20CPU%20scheduling%20policy%20simulator), [11](#11%20%C2%B7%20Process%20monitoring%20and%20scheduling%20in%20xv6), [12](#12%20%C2%B7%20Multi-client%20TCP%20echo%20server%20with%20message%20framing), [13](#13%20%C2%B7%20Linux%20process%2C%20TCP%20and%20scheduler%20monitor), [N01](#N01%20%C2%B7%20Reliable%20file%20transfer%20over%20UDP), [N02](#N02%20%C2%B7%20Offline%20packet%20capture%20and%20flow%20analyzer), [N03](#N03%20%C2%B7%20Event-driven%20HTTP%2F1.1%20file%20server), [S01](#S01%20%C2%B7%20Block-based%20filesystem%20in%20a%20disk%20image), [K02](#K02%20%C2%B7%20Linux%20character%20device%20for%20system%20status%20snapshots), [K03](#K03%20%C2%B7%20Linux%20character%20driver%20with%20a%20shared%20byte%20queue), [K04](#K04%20%C2%B7%20Linux%20kernel%20patch%20for%20per-CPU%20statistics), [S02](#S02%20%C2%B7%20Journaled%20key-value%20store%20with%20crash%20recovery), [Q01](#Q01%20%C2%B7%20Linux%20kernel%20regression%20and%20rollback%20testing) |
| *Computer Systems: A Programmer’s Perspective (CS:APP)* | Randal Bryant & David O’Hallaron · 3rd US ed. | Print or ebook reference | [01](#01%20%C2%B7%20Unix%20command-line%20utilities%20in%20C), [02](#02%20%C2%B7%20C%20library%20for%20byte%20buffers%20and%20text%20parsing), [04](#04%20%C2%B7%20Unix%20shell%20with%20pipelines%20and%20job%20control), [05](#05%20%C2%B7%20Memory%20allocator%20library%20in%20C), [06](#06%20%C2%B7%20Virtual%20memory%20and%20page%20replacement%20simulator), [07](#07%20%C2%B7%20Local%20publish-subscribe%20message%20broker), [09](#09%20%C2%B7%20Parallel%20file%20search%20engine%20in%20C%2B%2B), [11](#11%20%C2%B7%20Process%20monitoring%20and%20scheduling%20in%20xv6), [12](#12%20%C2%B7%20Multi-client%20TCP%20echo%20server%20with%20message%20framing), [N02](#N02%20%C2%B7%20Offline%20packet%20capture%20and%20flow%20analyzer), [N03](#N03%20%C2%B7%20Event-driven%20HTTP%2F1.1%20file%20server), [K01](#K01%20%C2%B7%20Buddy%20and%20slab%20allocator%20simulator), [S01](#S01%20%C2%B7%20Block-based%20filesystem%20in%20a%20disk%20image), [K04](#K04%20%C2%B7%20Linux%20kernel%20patch%20for%20per-CPU%20statistics), [A01](#A01%20%C2%B7%20CPU%20and%20SIMD%20optimization%20of%20a%20word%20counter), [S02](#S02%20%C2%B7%20Journaled%20key-value%20store%20with%20crash%20recovery) |
| [*Operating Systems: Three Easy Pieces (OSTEP)*](https://pages.cs.wisc.edu/~remzi/OSTEP/) | Remzi & Andrea Arpaci-Dusseau · v1.10 | Free chapters | [05](#05%20%C2%B7%20Memory%20allocator%20library%20in%20C), [06](#06%20%C2%B7%20Virtual%20memory%20and%20page%20replacement%20simulator), [07](#07%20%C2%B7%20Local%20publish-subscribe%20message%20broker), [09](#09%20%C2%B7%20Parallel%20file%20search%20engine%20in%20C%2B%2B), [10](#10%20%C2%B7%20CPU%20scheduling%20policy%20simulator), [11](#11%20%C2%B7%20Process%20monitoring%20and%20scheduling%20in%20xv6), [13](#13%20%C2%B7%20Linux%20process%2C%20TCP%20and%20scheduler%20monitor), [K01](#K01%20%C2%B7%20Buddy%20and%20slab%20allocator%20simulator), [S01](#S01%20%C2%B7%20Block-based%20filesystem%20in%20a%20disk%20image), [S02](#S02%20%C2%B7%20Journaled%20key-value%20store%20with%20crash%20recovery), [D01](#D01%20%C2%B7%20Primary-backup%20key-value%20replication), [Q01](#Q01%20%C2%B7%20Linux%20kernel%20regression%20and%20rollback%20testing) |
| *Computer Networking: A Top-Down Approach* | James Kurose & Keith Ross · 8th ed. | Print or ebook reference | [12](#12%20%C2%B7%20Multi-client%20TCP%20echo%20server%20with%20message%20framing), [N01](#N01%20%C2%B7%20Reliable%20file%20transfer%20over%20UDP), [N02](#N02%20%C2%B7%20Offline%20packet%20capture%20and%20flow%20analyzer), [N03](#N03%20%C2%B7%20Event-driven%20HTTP%2F1.1%20file%20server), [D01](#D01%20%C2%B7%20Primary-backup%20key-value%20replication), [Q01](#Q01%20%C2%B7%20Linux%20kernel%20regression%20and%20rollback%20testing) |
| *Systems Performance: Enterprise and the Cloud* | Brendan Gregg · 2nd ed. | Print or ebook reference | [04](#04%20%C2%B7%20Unix%20shell%20with%20pipelines%20and%20job%20control), [10](#10%20%C2%B7%20CPU%20scheduling%20policy%20simulator), [12](#12%20%C2%B7%20Multi-client%20TCP%20echo%20server%20with%20message%20framing), [13](#13%20%C2%B7%20Linux%20process%2C%20TCP%20and%20scheduler%20monitor), [N01](#N01%20%C2%B7%20Reliable%20file%20transfer%20over%20UDP), [N02](#N02%20%C2%B7%20Offline%20packet%20capture%20and%20flow%20analyzer), [K04](#K04%20%C2%B7%20Linux%20kernel%20patch%20for%20per-CPU%20statistics), [A01](#A01%20%C2%B7%20CPU%20and%20SIMD%20optimization%20of%20a%20word%20counter), [Q01](#Q01%20%C2%B7%20Linux%20kernel%20regression%20and%20rollback%20testing) |
| *Operating System Concepts* | Abraham Silberschatz, Peter Galvin & Greg Gagne · 10th ed. | Print or ebook reference | [10](#10%20%C2%B7%20CPU%20scheduling%20policy%20simulator) |

### C, C++ and processor architecture

| Book | Author and edition | Access | Projects |
| --- | --- | --- | --- |
| *The C Programming Language* | Brian Kernighan & Dennis Ritchie · 2nd ed. | Print or ebook reference | [01](#01%20%C2%B7%20Unix%20command-line%20utilities%20in%20C) |
| *C Interfaces and Implementations* | David Hanson · 1st ed. | Print or ebook reference | [01](#01%20%C2%B7%20Unix%20command-line%20utilities%20in%20C), [02](#02%20%C2%B7%20C%20library%20for%20byte%20buffers%20and%20text%20parsing), [03](#03%20%C2%B7%20Least%20recently%20used%20%28LRU%29%20cache%20in%20C), [04](#04%20%C2%B7%20Unix%20shell%20with%20pipelines%20and%20job%20control), [05](#05%20%C2%B7%20Memory%20allocator%20library%20in%20C), [07](#07%20%C2%B7%20Local%20publish-subscribe%20message%20broker), [12](#12%20%C2%B7%20Multi-client%20TCP%20echo%20server%20with%20message%20framing), [K01](#K01%20%C2%B7%20Buddy%20and%20slab%20allocator%20simulator), [S01](#S01%20%C2%B7%20Block-based%20filesystem%20in%20a%20disk%20image), [S02](#S02%20%C2%B7%20Journaled%20key-value%20store%20with%20crash%20recovery) |
| [*Beej’s Guide to C Programming*](https://beej.us/guide/bgc/html/split/) | Brian “Beej Jorgensen” Hall · v1.1.0 | Free chapters | [01](#01%20%C2%B7%20Unix%20command-line%20utilities%20in%20C), [02](#02%20%C2%B7%20C%20library%20for%20byte%20buffers%20and%20text%20parsing), [03](#03%20%C2%B7%20Least%20recently%20used%20%28LRU%29%20cache%20in%20C), [04](#04%20%C2%B7%20Unix%20shell%20with%20pipelines%20and%20job%20control), [05](#05%20%C2%B7%20Memory%20allocator%20library%20in%20C), [06](#06%20%C2%B7%20Virtual%20memory%20and%20page%20replacement%20simulator), [07](#07%20%C2%B7%20Local%20publish-subscribe%20message%20broker), [09](#09%20%C2%B7%20Parallel%20file%20search%20engine%20in%20C%2B%2B), [11](#11%20%C2%B7%20Process%20monitoring%20and%20scheduling%20in%20xv6), [12](#12%20%C2%B7%20Multi-client%20TCP%20echo%20server%20with%20message%20framing), [K01](#K01%20%C2%B7%20Buddy%20and%20slab%20allocator%20simulator), [S01](#S01%20%C2%B7%20Block-based%20filesystem%20in%20a%20disk%20image), [K02](#K02%20%C2%B7%20Linux%20character%20device%20for%20system%20status%20snapshots), [K03](#K03%20%C2%B7%20Linux%20character%20driver%20with%20a%20shared%20byte%20queue), [K04](#K04%20%C2%B7%20Linux%20kernel%20patch%20for%20per-CPU%20statistics), [A01](#A01%20%C2%B7%20CPU%20and%20SIMD%20optimization%20of%20a%20word%20counter) |
| *Modern C* | Jens Gustedt · 3rd ed., C23 | Print or ebook reference | [05](#05%20%C2%B7%20Memory%20allocator%20library%20in%20C), [12](#12%20%C2%B7%20Multi-client%20TCP%20echo%20server%20with%20message%20framing) |
| *Algorithms (Sedgewick and Wayne)* | Robert Sedgewick and Kevin Wayne · 4th ed. | Print or ebook reference | [13](#13%20%C2%B7%20Linux%20process%2C%20TCP%20and%20scheduler%20monitor), [N02](#N02%20%C2%B7%20Offline%20packet%20capture%20and%20flow%20analyzer), [K04](#K04%20%C2%B7%20Linux%20kernel%20patch%20for%20per-CPU%20statistics) |
| [*Algorithms (Erickson)*](https://jeffe.cs.illinois.edu/teaching/algorithms/) | Jeff Erickson · 1st ed., 2019 | Free textbook | [09](#09%20%C2%B7%20Parallel%20file%20search%20engine%20in%20C%2B%2B) |
| [*Open Data Structures*](https://opendatastructures.org/ods-cpp/) | Pat Morin · C++ web edition, with the online binary trie chapter for §13.1 | Free chapters | [02](#02%20%C2%B7%20C%20library%20for%20byte%20buffers%20and%20text%20parsing), [03](#03%20%C2%B7%20Least%20recently%20used%20%28LRU%29%20cache%20in%20C), [04](#04%20%C2%B7%20Unix%20shell%20with%20pipelines%20and%20job%20control), [06](#06%20%C2%B7%20Virtual%20memory%20and%20page%20replacement%20simulator), [07](#07%20%C2%B7%20Local%20publish-subscribe%20message%20broker), [09](#09%20%C2%B7%20Parallel%20file%20search%20engine%20in%20C%2B%2B), [10](#10%20%C2%B7%20CPU%20scheduling%20policy%20simulator), [13](#13%20%C2%B7%20Linux%20process%2C%20TCP%20and%20scheduler%20monitor), [N01](#N01%20%C2%B7%20Reliable%20file%20transfer%20over%20UDP), [N02](#N02%20%C2%B7%20Offline%20packet%20capture%20and%20flow%20analyzer), [N03](#N03%20%C2%B7%20Event-driven%20HTTP%2F1.1%20file%20server), [S01](#S01%20%C2%B7%20Block-based%20filesystem%20in%20a%20disk%20image), [K04](#K04%20%C2%B7%20Linux%20kernel%20patch%20for%20per-CPU%20statistics), [S02](#S02%20%C2%B7%20Journaled%20key-value%20store%20with%20crash%20recovery), [D04](#D04%20%C2%B7%20Deterministic%20distributed%20systems%20test%20harness) |
| *A Tour of C++* | Bjarne Stroustrup · 3rd ed. | Print or ebook reference | [08](#08%20%C2%B7%20C%2B%2B%20resource%20management%20and%20binary%20record%20library), [09](#09%20%C2%B7%20Parallel%20file%20search%20engine%20in%20C%2B%2B), [N02](#N02%20%C2%B7%20Offline%20packet%20capture%20and%20flow%20analyzer), [N03](#N03%20%C2%B7%20Event-driven%20HTTP%2F1.1%20file%20server) |
| *Effective Modern C++* | Scott Meyers · 1st ed. | Print or ebook reference | [05](#05%20%C2%B7%20Memory%20allocator%20library%20in%20C), [08](#08%20%C2%B7%20C%2B%2B%20resource%20management%20and%20binary%20record%20library), [12](#12%20%C2%B7%20Multi-client%20TCP%20echo%20server%20with%20message%20framing), [N03](#N03%20%C2%B7%20Event-driven%20HTTP%2F1.1%20file%20server) |
| *C++ Software Design* | Klaus Iglberger · 1st ed. | Print or ebook reference | [08](#08%20%C2%B7%20C%2B%2B%20resource%20management%20and%20binary%20record%20library) |
| *C++ High Performance* | Björn Andrist & Viktor Sehr · 2nd ed. | Print or ebook reference | [08](#08%20%C2%B7%20C%2B%2B%20resource%20management%20and%20binary%20record%20library) |
| *Computer Organization and Design ARM Edition* | David Patterson & John Hennessy · 1st ed. | Print or ebook reference | [K04](#K04%20%C2%B7%20Linux%20kernel%20patch%20for%20per-CPU%20statistics), [A01](#A01%20%C2%B7%20CPU%20and%20SIMD%20optimization%20of%20a%20word%20counter) |
| *C++ Concurrency in Action* | Anthony Williams · 2nd ed. | Print or ebook reference | [09](#09%20%C2%B7%20Parallel%20file%20search%20engine%20in%20C%2B%2B), [N03](#N03%20%C2%B7%20Event-driven%20HTTP%2F1.1%20file%20server) |
| *Programming with 64-Bit ARM Assembly Language (64-Bit ARM Assembly)* | Stephen Smith · 2020 | Print or ebook reference | [A01](#A01%20%C2%B7%20CPU%20and%20SIMD%20optimization%20of%20a%20word%20counter) |

### Kernel code and memory management

| Book | Author and edition | Access | Projects |
| --- | --- | --- | --- |
| [*xv6: a simple, Unix-like teaching operating system*](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=3) | Russ Cox, Frans Kaashoek & Robert Morris · RISC-V rev. 5, 2025 | Free PDF | [01](#01%20%C2%B7%20Unix%20command-line%20utilities%20in%20C), [04](#04%20%C2%B7%20Unix%20shell%20with%20pipelines%20and%20job%20control), [06](#06%20%C2%B7%20Virtual%20memory%20and%20page%20replacement%20simulator), [10](#10%20%C2%B7%20CPU%20scheduling%20policy%20simulator), [11](#11%20%C2%B7%20Process%20monitoring%20and%20scheduling%20in%20xv6), [K01](#K01%20%C2%B7%20Buddy%20and%20slab%20allocator%20simulator), [S01](#S01%20%C2%B7%20Block-based%20filesystem%20in%20a%20disk%20image), [K04](#K04%20%C2%B7%20Linux%20kernel%20patch%20for%20per-CPU%20statistics), [S02](#S02%20%C2%B7%20Journaled%20key-value%20store%20with%20crash%20recovery) |
| *Mac OS X Internals* | Amit Singh · 1st ed., 2016 paperback | Print or ebook reference | [M01](#M01%20%C2%B7%20macOS%20virtual%20memory%20monitor) |
| *Advanced Mac OS X Programming* | Mark Dalrymple · 3rd ed. | Print or ebook reference | [N03](#N03%20%C2%B7%20Event-driven%20HTTP%2F1.1%20file%20server), [M01](#M01%20%C2%B7%20macOS%20virtual%20memory%20monitor) |
| *Linux Kernel Development* | Robert Love · 3rd ed., 2010 | Print or ebook reference | [03](#03%20%C2%B7%20Least%20recently%20used%20%28LRU%29%20cache%20in%20C), [04](#04%20%C2%B7%20Unix%20shell%20with%20pipelines%20and%20job%20control), [06](#06%20%C2%B7%20Virtual%20memory%20and%20page%20replacement%20simulator), [09](#09%20%C2%B7%20Parallel%20file%20search%20engine%20in%20C%2B%2B), [10](#10%20%C2%B7%20CPU%20scheduling%20policy%20simulator), [13](#13%20%C2%B7%20Linux%20process%2C%20TCP%20and%20scheduler%20monitor), [K01](#K01%20%C2%B7%20Buddy%20and%20slab%20allocator%20simulator), [S01](#S01%20%C2%B7%20Block-based%20filesystem%20in%20a%20disk%20image), [K02](#K02%20%C2%B7%20Linux%20character%20device%20for%20system%20status%20snapshots), [K03](#K03%20%C2%B7%20Linux%20character%20driver%20with%20a%20shared%20byte%20queue), [K04](#K04%20%C2%B7%20Linux%20kernel%20patch%20for%20per-CPU%20statistics) |
| [*Linux Device Drivers*](https://lwn.net/Kernel/LDD3/) | Jonathan Corbet, Alessandro Rubini & Greg Kroah-Hartman · 3rd ed., 2005 | Free chapter PDFs | [13](#13%20%C2%B7%20Linux%20process%2C%20TCP%20and%20scheduler%20monitor), [K01](#K01%20%C2%B7%20Buddy%20and%20slab%20allocator%20simulator), [K02](#K02%20%C2%B7%20Linux%20character%20device%20for%20system%20status%20snapshots), [K03](#K03%20%C2%B7%20Linux%20character%20driver%20with%20a%20shared%20byte%20queue), [K04](#K04%20%C2%B7%20Linux%20kernel%20patch%20for%20per-CPU%20statistics) |
| [*Understanding the Linux Virtual Memory Manager (Linux Virtual Memory)*](https://www.kernel.org/doc/gorman/html/understand/) | Mel Gorman · 2004 | Free chapters | [K01](#K01%20%C2%B7%20Buddy%20and%20slab%20allocator%20simulator) |
| [*The Linux Kernel Module Programming Guide (Kernel Module Guide)*](https://sysprog21.github.io/lkmpg/) | Peter Jay Salzman et al. · sysprog21, September 2026 | Free web book | [13](#13%20%C2%B7%20Linux%20process%2C%20TCP%20and%20scheduler%20monitor), [K02](#K02%20%C2%B7%20Linux%20character%20device%20for%20system%20status%20snapshots), [K03](#K03%20%C2%B7%20Linux%20character%20driver%20with%20a%20shared%20byte%20queue), [K04](#K04%20%C2%B7%20Linux%20kernel%20patch%20for%20per-CPU%20statistics), [Q01](#Q01%20%C2%B7%20Linux%20kernel%20regression%20and%20rollback%20testing) |

### Storage, distributed systems and operations

| Book | Author and edition | Access | Projects |
| --- | --- | --- | --- |
| *Designing Data-Intensive Applications (DDIA)* | Martin Kleppmann · 1st ed., 2017 | Print or ebook reference | [S01](#S01%20%C2%B7%20Block-based%20filesystem%20in%20a%20disk%20image), [S02](#S02%20%C2%B7%20Journaled%20key-value%20store%20with%20crash%20recovery), [D01](#D01%20%C2%B7%20Primary-backup%20key-value%20replication), [D02](#D02%20%C2%B7%20Raft%20consensus%20for%20a%20replicated%20key-value%20store), [D03](#D03%20%C2%B7%20Sharded%20key-value%20store%20with%20range%20migration), [D04](#D04%20%C2%B7%20Deterministic%20distributed%20systems%20test%20harness) |
| [*Site Reliability Engineering*](https://sre.google/sre-book/addressing-cascading-failures/) | Betsy Beyer et al., eds. · 2016 | Free chapters | [12](#12%20%C2%B7%20Multi-client%20TCP%20echo%20server%20with%20message%20framing), [N03](#N03%20%C2%B7%20Event-driven%20HTTP%2F1.1%20file%20server), [K04](#K04%20%C2%B7%20Linux%20kernel%20patch%20for%20per-CPU%20statistics), [D01](#D01%20%C2%B7%20Primary-backup%20key-value%20replication), [D03](#D03%20%C2%B7%20Sharded%20key-value%20store%20with%20range%20migration), [D04](#D04%20%C2%B7%20Deterministic%20distributed%20systems%20test%20harness), [Q01](#Q01%20%C2%B7%20Linux%20kernel%20regression%20and%20rollback%20testing) |
| [*The Site Reliability Workbook*](https://sre.google/workbook/canarying-releases/) | Betsy Beyer et al., eds. · 2018 | Free chapters | [Q01](#Q01%20%C2%B7%20Linux%20kernel%20regression%20and%20rollback%20testing) |

Further reading for the distributed path includes [van Steen and Tanenbaum · Distributed Systems, 4th ed. (2023)](https://www.distributed-systems.net/index.php/books/ds4/), [MIT · distributed systems](https://pdos.csail.mit.edu/6.824/) and the [Raft paper](https://raft.github.io/raft.pdf).

### Build tools, testing and debugging

| Book | Author and edition | Access | Projects |
| --- | --- | --- | --- |
| *Managing Projects with GNU Make* | Robert Mecklenburg · 3rd ed. | Print or ebook reference | [01](#01%20%C2%B7%20Unix%20command-line%20utilities%20in%20C) |
| [*Mastering CMake*](https://cmake.org/cmake/help/book/mastering-cmake/chapter/Key%20Concepts.html) | Ken Martin & Bill Hoffman · online edition | Free chapter | [02](#02%20%C2%B7%20C%20library%20for%20byte%20buffers%20and%20text%20parsing) |
| [*Debugging with GDB*](https://sourceware.org/gdb/current/onlinedocs/gdb.html/Set-Watchpoints.html) | GNU Project · online manual | Free manual | [03](#03%20%C2%B7%20Least%20recently%20used%20%28LRU%29%20cache%20in%20C) |
| [*The Fuzzing Book*](https://www.fuzzingbook.org/) | Andreas Zeller et al. · online edition | Free chapter | [12](#12%20%C2%B7%20Multi-client%20TCP%20echo%20server%20with%20message%20framing), [N03](#N03%20%C2%B7%20Event-driven%20HTTP%2F1.1%20file%20server) |
| [*Pro Git*](https://git-scm.com/book/en/v2) | Scott Chacon & Ben Straub · 2nd ed. | Free chapter | [01](#01%20%C2%B7%20Unix%20command-line%20utilities%20in%20C), [K04](#K04%20%C2%B7%20Linux%20kernel%20patch%20for%20per-CPU%20statistics) |

### Technique and source index

Each row links to exercises that use the technique. A code ending in a lowercase letter opens a mini-project. A code ending in “final” opens the final project.

| Technique | Exercises | Source or reference |
| --- | --- | --- |
| Command dispatch and public interfaces | [01 final](#01%20final%20%C2%B7%20Combine%20seven%20Unix%20commands%20with%20a%20function%20pointer%20table) · [02 final](#02%20final%20%C2%B7%20Package%20libbytes%20and%20link%20a%20text-processing%20client) · [03b](#03b%20%C2%B7%20Count%20word%20frequencies%20with%20a%20hash%20table) · [04e](#04e%20%C2%B7%20Implement%20shell%20built-ins%20for%20directories%20and%20environment%20variables) | [Hanson · table callbacks](https://raw.githubusercontent.com/drh/cii/master/include/table.h) |
| Embedded links and record lifetime | [03a](#03a%20%C2%B7%20Reorder%20a%20playlist%20with%20an%20intrusive%20linked%20list) · [03 final](#03%20final%20%C2%B7%20Combine%20a%20hash%20table%20and%20a%20recency%20list%20for%20LRU%20eviction) · [K02b](#K02b%20%C2%B7%20Manage%20dynamically%20allocated%20records%20in%20a%20Linux%20kernel%20list) · [K03c](#K03c%20%C2%B7%20Cancel%20delayed%20kernel%20work%20during%20module%20removal) | [Linux · lists](https://docs.kernel.org/core-api/list.html) · [Linux · kref](https://docs.kernel.org/core-api/kref.html) |
| Tagged unions and cleanup | [04b](#04b%20%C2%B7%20Redirect%20file%20descriptors%20with%20dup2) · [04d](#04d%20%C2%B7%20Parse%20shell%20commands%2C%20pipelines%20and%20redirections) · [K02a](#K02a%20%C2%B7%20Build%2C%20load%20and%20unload%20a%20Linux%20kernel%20module) | [Linux · coding style](https://docs.kernel.org/process/coding-style.html) |
| Layout, effective type and aliasing | [05a](#05a%20%C2%B7%20Implement%20aligned%20allocation%20and%20deallocation) · [05c](#05c%20%C2%B7%20Implement%20a%20fixed-size%20object%20pool%20with%20a%20free%20list) · [05d](#05d%20%C2%B7%20Implement%20a%20first-fit%20allocator%20with%20block%20coalescing) · [A01b](#A01b%20%C2%B7%20Benchmark%20array%20access%20patterns%20and%20compiler%20optimizations) | *Modern C* · §§12.1–12.7 · [Clang · aliasing](https://clang.llvm.org/docs/UsersManual.html) |
| Runtime polymorphism and templates | [05e](#05e%20%C2%B7%20Build%20a%20polymorphic%20allocator%20interface%20with%20function%20pointers) · [05 final](#05%20final%20%C2%B7%20Build%20a%20word%20index%20with%20arena%2C%20pool%20and%20free-list%20allocators) · [06e](#06e%20%C2%B7%20Compare%20FIFO%20and%20Clock%20page%20replacement) · [09c](#09c%20%C2%B7%20Implement%20a%20fixed-capacity%20circular%20queue%20with%20C%2B%2B%20templates) · [S01c](#S01c%20%C2%B7%20Implement%20block%20I%2FO%20on%20a%20disk%20image) | [Zig 0.14.1 · std.mem.Allocator](https://raw.githubusercontent.com/ziglang/zig/0.14.1/lib/std/mem/Allocator.zig) |
| Flags and binary representation | [03c](#03c%20%C2%B7%20Allocate%20and%20reuse%20record%20slots%20with%20a%20bitmap) · [06b](#06b%20%C2%B7%20Implement%20two-level%20page%20table%20translation) · [12c](#12c%20%C2%B7%20Encode%20length-prefixed%20messages%20in%20network%20byte%20order) · [12d](#12d%20%C2%B7%20Decode%20partial%20and%20consecutive%20length-prefixed%20frames) | [Linux · include/linux/bitfield.h](https://raw.githubusercontent.com/torvalds/linux/master/include/linux/bitfield.h) |
| Signals, atomics and memory barriers | [07a](#07a%20%C2%B7%20Control%20a%20worker%20process%20with%20POSIX%20signals) · [09d](#09d%20%C2%B7%20Compare%20mutexes%20and%20atomic%20counters%20across%20threads) · [09g](#09g%20%C2%B7%20Implement%20a%20single-producer%2C%20single-consumer%20ring%20with%20atomics%20%C2%B7%20Optional) · [K03b](#K03b%20%C2%B7%20Implement%20blocking%20reads%20and%20polling%20with%20kernel%20wait%20queues) · [13d](#13d%20%C2%B7%20Simulate%20network%20receive%20interrupts%20and%20NAPI%20polling%20%C2%B7%20Optional) | [C11 draft · §§5.1.2.4, 7.17](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf) · [Linux · memory barriers](https://docs.kernel.org/core-api/wrappers/memory-barriers.html) |
| Calling conventions and optimization | [A01a](#A01a%20%C2%B7%20Call%20an%20ARM64%20or%20x86-64%20assembly%20routine%20from%20C) · [A01b](#A01b%20%C2%B7%20Benchmark%20array%20access%20patterns%20and%20compiler%20optimizations) · [A01c](#A01c%20%C2%B7%20Count%20matching%20bytes%20with%20Neon%20or%20SSE2%20intrinsics) | [Apple ARM64 ABI](https://developer.apple.com/documentation/xcode/writing-arm64-code-for-apple-platforms) · [LLVM vectorizers](https://llvm.org/docs/Vectorizers.html) |
| Macros, inline functions and attributes | [01 final](#01%20final%20%C2%B7%20Combine%20seven%20Unix%20commands%20with%20a%20function%20pointer%20table) · [K01c](#K01c%20%C2%B7%20Implement%20a%20slab%20cache%20for%20fixed-size%20objects) · [K02a](#K02a%20%C2%B7%20Build%2C%20load%20and%20unload%20a%20Linux%20kernel%20module) · [K02b](#K02b%20%C2%B7%20Manage%20dynamically%20allocated%20records%20in%20a%20Linux%20kernel%20list) · [K04 final](#K04%20final%20%C2%B7%20Add%20a%20per-CPU%20procfs%20report%20to%20Linux%20and%20prepare%20a%20patch%20series) | [Linux · compiler dialect](https://docs.kernel.org/process/programming-language.html) · [Clang · attributes](https://clang.llvm.org/docs/AttributeReference.html) |
| Kernel operation tables and callbacks | [K02c](#K02c%20%C2%B7%20Implement%20a%20read-only%20Linux%20character%20device) · [K03b](#K03b%20%C2%B7%20Implement%20blocking%20reads%20and%20polling%20with%20kernel%20wait%20queues) · [11b](#11b%20%C2%B7%20Add%20a%20per-process%20system%20call%20counter%20to%20xv6) · [K04d](#K04d%20%C2%B7%20Generate%20a%20procfs%20report%20with%20seq_file) | [Linux · VFS](https://docs.kernel.org/filesystems/vfs.html) · [Linux · seq_file](https://docs.kernel.org/filesystems/seq_file.html) |
| Wire and storage formats | [12d](#12d%20%C2%B7%20Decode%20partial%20and%20consecutive%20length-prefixed%20frames) · [N01b](#N01b%20%C2%B7%20Encode%20DNS%20address%20queries%20and%20parse%20UDP%20replies) · [N02a](#N02a%20%C2%B7%20Decode%20Ethernet%20and%20ARP%20records%20from%20a%20packet%20capture) · [S01c](#S01c%20%C2%B7%20Implement%20block%20I%2FO%20on%20a%20disk%20image) · [S02a](#S02a%20%C2%B7%20Encode%20and%20append%20binary%20journal%20records) | [Linux · unaligned access](https://docs.kernel.org/core-api/unaligned-memory-access.html) |
| Linkage, pointer lifetime and recursion | [01 final](#01%20final%20%C2%B7%20Combine%20seven%20Unix%20commands%20with%20a%20function%20pointer%20table) · [02c](#02c%20%C2%B7%20Split%20delimited%20text%20into%20zero-copy%20field%20views) · [06f](#06f%20%C2%B7%20Implement%20virtual%20memory%20range%20lookup%20and%20updates) | *CS:APP* · §7.6 |
| Process maps, fork and threads | [04g](#04g%20%C2%B7%20Inspect%20ELF%20loading%20and%20process%20memory%20maps%20on%20Linux) · [06d](#06d%20%C2%B7%20Measure%20page%20faults%20and%20copy-on-write%20after%20fork) · [09d](#09d%20%C2%B7%20Compare%20mutexes%20and%20atomic%20counters%20across%20threads) | *The Linux Programming Interface* · §24.2.2 |
| ARM64 entry and protection faults | [A01a](#A01a%20%C2%B7%20Call%20an%20ARM64%20or%20x86-64%20assembly%20routine%20from%20C) · [K04b](#K04b%20%C2%B7%20Trace%20ARM64%20exceptions%20and%20interrupts%20in%20QEMU%20%C2%B7%20Optional) · [11c](#11c%20%C2%B7%20Map%20a%20read-only%20process%20ID%20page%20into%20xv6%20user%20space) | [Linux · ARM64 memory layout](https://docs.kernel.org/arch/arm64/memory.html) |
| Throughput and elapsed time | [09 final](#09%20final%20%C2%B7%20Search%20files%20in%20parallel%20with%20a%20worker%20pool%20and%20bounded%20queues) · [13a](#13a%20%C2%B7%20Sample%20Linux%20process%20CPU%2C%20memory%20and%20context%20switches) · [A01 final](#A01%20final%20%C2%B7%20Implement%20and%20benchmark%20scalar%20and%20SIMD%20word%20counting) | *Systems Performance* · §12.3.5 · [C++ steady_clock](https://en.cppreference.com/w/cpp/chrono/steady_clock.html) |
| Scheduling policy and lock ownership | [10b](#10b%20%C2%B7%20Simulate%20multilevel%20feedback%20queue%20scheduling) · [10c](#10c%20%C2%B7%20Measure%20Linux%20scheduler%20wakeup%20latency%20under%20CPU%20contention) · [10d](#10d%20%C2%B7%20Simulate%20priority%20inversion%20and%20priority%20inheritance) · [K03a](#K03a%20%C2%B7%20Implement%20device%20reads%20and%20writes%20for%20a%20single%20message) · [13c](#13c%20%C2%B7%20Trace%20scheduler%20wakeups%20and%20build%20a%20latency%20histogram) | [Linux · lock types](https://docs.kernel.org/locking/locktypes.html) |
| Driver lifecycle and deferred execution | [K02c](#K02c%20%C2%B7%20Implement%20a%20read-only%20Linux%20character%20device) · [K03b](#K03b%20%C2%B7%20Implement%20blocking%20reads%20and%20polling%20with%20kernel%20wait%20queues) · [K03c](#K03c%20%C2%B7%20Cancel%20delayed%20kernel%20work%20during%20module%20removal) · [13e](#13e%20%C2%B7%20Trace%20Linux%20network%20interrupts%2C%20softirqs%20and%20NAPI%20%C2%B7%20Optional) | [Linux · generic IRQ handling](https://docs.kernel.org/core-api/genericirq.html) · [Linux · workqueues](https://docs.kernel.org/core-api/workqueue.html) |
| DMA and receive bursts | [13d](#13d%20%C2%B7%20Simulate%20network%20receive%20interrupts%20and%20NAPI%20polling%20%C2%B7%20Optional) · [13e](#13e%20%C2%B7%20Trace%20Linux%20network%20interrupts%2C%20softirqs%20and%20NAPI%20%C2%B7%20Optional) · [13 final](#13%20final%20%C2%B7%20Correlate%20process%20samples%2C%20TCP%20queues%20and%20scheduler%20latency) | [Linux · DMA API guide](https://docs.kernel.org/core-api/dma-api-howto.html) · [Linux · NAPI](https://docs.kernel.org/networking/napi.html) |
| C++ ownership, moves and resource cleanup | [08a](#08a%20%C2%B7%20Manage%20a%20file%20descriptor%20with%20a%20C%2B%2B%20RAII%20wrapper) · [08b](#08b%20%C2%B7%20Transfer%20byte%20buffer%20ownership%20with%20C%2B%2B%20move%20semantics) · [08c](#08c%20%C2%B7%20Read%20a%20memory-mapped%20file%20through%20a%20bounded%20view) · [N03e](#N03e%20%C2%B7%20Deliver%20worker%20results%20to%20an%20event%20loop%20with%20eventfd) | *Effective Modern C++* · Items 17–20 |
| Generic readers and C interoperability | [08d](#08d%20%C2%B7%20Parse%20length-prefixed%20binary%20records%20with%20C%2B%2B%20templates) · [08e](#08e%20%C2%B7%20Switch%20between%20file%20and%20memory%20sources%20with%20virtual%20dispatch) · [08 final](#08%20final%20%C2%B7%20Package%20librecords%20and%20call%20C%20code%20from%20C%2B%2B) | *A Tour of C++* · §§3.2, 8.2, 15.4 |
| Trees, sorting and graph traversal | [04i](#04i%20%C2%B7%20Build%20a%20shell%20syntax%20tree%20from%20postfix%20tokens%20%C2%B7%20Optional) · [06f](#06f%20%C2%B7%20Implement%20virtual%20memory%20range%20lookup%20and%20updates) · [06g](#06g%20%C2%B7%20Index%20virtual%20memory%20regions%20with%20a%20red-black%20tree%20%C2%B7%20Optional) · [N02b](#N02b%20%C2%B7%20Validate%20IPv4%20headers%20and%20select%20routes%20by%20longest%20prefix) · [N02e](#N02e%20%C2%B7%20Find%20reachable%20hosts%20and%20shortest%20paths%20with%20DFS%20and%20BFS) · [N02f](#N02f%20%C2%B7%20Compute%20least-cost%20routes%20with%20Dijkstra%E2%80%99s%20algorithm) · [N02g](#N02g%20%C2%B7%20Track%20host%20connectivity%20with%20union-find%20%C2%B7%20Optional) · [S01d](#S01d%20%C2%B7%20Map%20directory%20entries%20to%20inodes%20and%20data%20blocks) · [13c](#13c%20%C2%B7%20Trace%20scheduler%20wakeups%20and%20build%20a%20latency%20histogram) · [13f](#13f%20%C2%B7%20Compare%20insertion%20sort%2C%20merge%20sort%20and%20quicksort%20on%20scheduler%20traces) · [K04e](#K04e%20%C2%B7%20Compute%20a%20rebuild%20order%20from%20a%20dependency%20graph) · [K04 final](#K04%20final%20%C2%B7%20Add%20a%20per-CPU%20procfs%20report%20to%20Linux%20and%20prepare%20a%20patch%20series) · [D04c](#D04c%20%C2%B7%20Check%20single-key%20histories%20for%20linearizability) | *Open Data Structures* · Chs. 6, 9, 11, 12, 14 |
| Cache behavior and exception entry | [A01b](#A01b%20%C2%B7%20Benchmark%20array%20access%20patterns%20and%20compiler%20optimizations) · [A01d](#A01d%20%C2%B7%20Simulate%20cache%20hits%2C%20misses%20and%20LRU%20eviction) · [K04b](#K04b%20%C2%B7%20Trace%20ARM64%20exceptions%20and%20interrupts%20in%20QEMU%20%C2%B7%20Optional) · [11b](#11b%20%C2%B7%20Add%20a%20per-process%20system%20call%20counter%20to%20xv6) · [K04a](#K04a%20%C2%B7%20Build%20and%20boot%20an%20ARM64%20Linux%20kernel%20in%20QEMU) | *Computer Organization and Design ARM Edition* · Chs. 4–5 |
| Darwin and Mach | [M01a](#M01a%20%C2%B7%20Inspect%20Mach-O%20segments%20and%20load%20commands) · [M01b](#M01b%20%C2%B7%20Exchange%20Mach%20messages%20between%20threads) · [M01c](#M01c%20%C2%B7%20Inspect%20Mach%20virtual%20memory%20regions%20and%20page%20residency) · [M01g](#M01g%20%C2%B7%20Trace%20a%20file%20read%20through%20the%20XNU%20kernel) | [XNU source](https://github.com/apple-oss-distributions/xnu) |
| Event loops and asynchronous services | [N03c](#N03c%20%C2%B7%20Compare%20level-triggered%20and%20edge-triggered%20epoll) · [N03 final](#N03%20final%20%C2%B7%20Serve%20HTTP%20files%20with%20an%20event%20loop%20and%20worker%20threads) · [M01d](#M01d%20%C2%B7%20Monitor%20pipe%20input%20and%20timers%20with%20kqueue) · [M01e](#M01e%20%C2%B7%20Bound%20concurrent%20sample%20processing%20with%20Grand%20Central%20Dispatch) · [M01f](#M01f%20%C2%B7%20Format%20samples%20in%20a%20macOS%20XPC%20service) | [Apple · Dispatch](https://developer.apple.com/documentation/dispatch) · [Apple · XPC](https://developer.apple.com/documentation/xpc) |
| Consensus and recovery | [S02b](#S02b%20%C2%B7%20Recover%20a%20journal%20after%20an%20interrupted%20write) · [D01a](#D01a%20%C2%B7%20Deduplicate%20retried%20counter%20updates%20with%20request%20IDs) · [D02a](#D02a%20%C2%B7%20Simulate%20Raft%20leader%20elections) · [D02b](#D02b%20%C2%B7%20Replicate%20and%20commit%20Raft%20log%20entries) · [D02c](#D02c%20%C2%B7%20Recover%20Raft%20state%20across%20crashes%20and%20leadership%20changes) · [D02 final](#D02%20final%20%C2%B7%20Implement%20linearizable%20key-value%20operations%20with%20Raft) | [Raft paper · §§5, 8](https://raft.github.io/raft.pdf) |
| Placement and migration | [D03a](#D03a%20%C2%B7%20Assign%20keys%20to%20shards%20with%20consistent%20hashing) · [D03b](#D03b%20%C2%B7%20Route%20key%20operations%20to%20replicated%20shard%20groups) · [D03c](#D03c%20%C2%B7%20Migrate%20a%20key%20range%20between%20shards) · [D03 final](#D03%20final%20%C2%B7%20Benchmark%20a%20sharded%20key-value%20store%20under%20skewed%20workloads) | *DDIA* · Ch. 6 |
| Replaying failures and checking histories | [D04a](#D04a%20%C2%B7%20Replay%20distributed%20events%20with%20a%20virtual%20clock) · [D04b](#D04b%20%C2%B7%20Inject%20network%20and%20node%20failures%20and%20compare%20clocks) · [D04c](#D04c%20%C2%B7%20Check%20single-key%20histories%20for%20linearizability) · [D04 final](#D04%20final%20%C2%B7%20Replay%20distributed%20failures%20and%20verify%20operation%20histories) | [FoundationDB · testing](https://apple.github.io/foundationdb/testing.html) |
| Build, debug and regression tests | [01a](#01a%20%C2%B7%20Implement%20echo%20using%20argc%20and%20argv%20in%20C) · [01b](#01b%20%C2%B7%20Write%20regression%20tests%20and%20debug%20the%20say%20command) · [01 final](#01%20final%20%C2%B7%20Combine%20seven%20Unix%20commands%20with%20a%20function%20pointer%20table) · [02a](#02a%20%C2%B7%20Implement%20a%20resizable%20byte%20array%20in%20C) · [09d](#09d%20%C2%B7%20Compare%20mutexes%20and%20atomic%20counters%20across%20threads) · [12 final](#12%20final%20%C2%B7%20Multiplex%20framed%20TCP%20echo%20clients%20with%20poll) | [*Pro Git* · §2.2 · Recording Changes](https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository) · [Clang · UndefinedBehaviorSanitizer](https://clang.llvm.org/docs/UndefinedBehaviorSanitizer.html) |
| ELF, dynamic linking and visibility | [02e](#02e%20%C2%B7%20Load%20a%20shared%20library%20at%20runtime%20with%20dlopen%20%C2%B7%20Optional) · [02 final](#02%20final%20%C2%B7%20Package%20libbytes%20and%20link%20a%20text-processing%20client) · [04g](#04g%20%C2%B7%20Inspect%20ELF%20loading%20and%20process%20memory%20maps%20on%20Linux) | [dlopen(3)](https://man7.org/linux/man-pages/man3/dlopen.3.html) |
| CPU execution, cache lines and SIMD | [06a](#06a%20%C2%B7%20Trace%20CPU%20loads%20and%20memory%20access%20patterns) · [09d](#09d%20%C2%B7%20Compare%20mutexes%20and%20atomic%20counters%20across%20threads) · [A01a](#A01a%20%C2%B7%20Call%20an%20ARM64%20or%20x86-64%20assembly%20routine%20from%20C) · [A01b](#A01b%20%C2%B7%20Benchmark%20array%20access%20patterns%20and%20compiler%20optimizations) · [A01c](#A01c%20%C2%B7%20Count%20matching%20bytes%20with%20Neon%20or%20SSE2%20intrinsics) · [A01 final](#A01%20final%20%C2%B7%20Implement%20and%20benchmark%20scalar%20and%20SIMD%20word%20counting) | [System V AMD64 ABI](https://gitlab.com/x86-psABIs/x86-64-ABI) · [Intel intrinsics guide](https://www.intel.com/content/www/us/en/docs/intrinsics-guide/index.html) |
| C++ views, exception guarantees and type erasure | [08d](#08d%20%C2%B7%20Parse%20length-prefixed%20binary%20records%20with%20C%2B%2B%20templates) · [08f](#08f%20%C2%B7%20Replace%20a%20record%20source%20with%20strong%20exception%20safety) · [08g](#08g%20%C2%B7%20Compare%20C%2B%2B%20templates%20and%20std%3A%3Afunction%20for%20record%20visitors%20%C2%B7%20Optional) · [08 final](#08%20final%20%C2%B7%20Package%20librecords%20and%20call%20C%20code%20from%20C%2B%2B) | [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines) |
| Lock selection and read-heavy data | [09d](#09d%20%C2%B7%20Compare%20mutexes%20and%20atomic%20counters%20across%20threads) · [09f](#09f%20%C2%B7%20Compare%20mutexes%20and%20reader-writer%20locks%20on%20a%20shared%20index%20%C2%B7%20Optional) · [09e](#09e%20%C2%B7%20Synchronize%20a%20bounded%20work%20queue%20with%20condition%20variables) · [09g](#09g%20%C2%B7%20Implement%20a%20single-producer%2C%20single-consumer%20ring%20with%20atomics%20%C2%B7%20Optional) | [pthread_rwlock_rdlock(3p)](https://man7.org/linux/man-pages/man3/pthread_rwlock_rdlock.3p.html) |
| Isolation, credentials and resource limits | [04a](#04a%20%C2%B7%20Launch%20and%20wait%20for%20a%20child%20process%20with%20fork%20and%20exec) · [11f](#11f%20%C2%B7%20Inspect%20Linux%20namespaces%20and%20cgroup%20resource%20limits%20%C2%B7%20Optional) · [N01c](#N01c%20%C2%B7%20Simulate%20UDP%20loss%2C%20delay%20and%20reordering%20with%20a%20relay) · [N03b](#N03b%20%C2%B7%20Generate%20HTTP%20responses%20for%20file%20requests) | [Linux · cgroup v2](https://docs.kernel.org/admin-guide/cgroup-v2.html) |
| HTTPS and TLS | [N03f](#N03f%20%C2%B7%20Verify%20an%20HTTPS%20server%20certificate%20and%20hostname%20%C2%B7%20Optional) · [N03 final](#N03%20final%20%C2%B7%20Serve%20HTTP%20files%20with%20an%20event%20loop%20and%20worker%20threads) | [OpenSSL · blocking TLS client](https://docs.openssl.org/3.5/man7/ossl-guide-tls-client-block/) |
| Readiness, completion and tracing | [N03c](#N03c%20%C2%B7%20Compare%20level-triggered%20and%20edge-triggered%20epoll) · [13c](#13c%20%C2%B7%20Trace%20scheduler%20wakeups%20and%20build%20a%20latency%20histogram) | [io_uring(7)](https://man7.org/linux/man-pages/man7/io_uring.7.html) · [Linux · BPF documentation](https://docs.kernel.org/bpf/) |
| UTF-8, floats and object bytes | [01d](#01d%20%C2%B7%20Implement%20wc%20with%20a%20word-counting%20state%20machine) · [01e](#01e%20%C2%B7%20Implement%20hexdump%20with%20hexadecimal%20byte%20formatting) · [02c](#02c%20%C2%B7%20Split%20delimited%20text%20into%20zero-copy%20field%20views) | [RFC 3629 · UTF-8](https://www.rfc-editor.org/rfc/rfc3629.html) |
| Transactions, discovery and load balancing | [D03b](#D03b%20%C2%B7%20Route%20key%20operations%20to%20replicated%20shard%20groups) · [D03c](#D03c%20%C2%B7%20Migrate%20a%20key%20range%20between%20shards) | *DDIA* · Ch. 9 |

[Browse the DSA index](#Data%20structures%20and%20algorithms%20index) · [All projects](#Projects)

### Data structures and algorithms index

Find a topic here as you work through the projects. The prefix identifies the project and the final lowercase letter identifies the exercise. For example, N02e is the reachability exercise in Project N02. The final project combines earlier work.

| Topic | Category | Focus | Exercises |
| --- | --- | --- | --- |
| Amortized analysis | Analysis | Spread the cost of occasional buffer growth over a sequence of appends. | [02a](#02a%20%C2%B7%20Implement%20a%20resizable%20byte%20array%20in%20C) |
| Append-only logs | Data structure | Record ordered changes and replay them to recover state. | [S02a](#S02a%20%C2%B7%20Encode%20and%20append%20binary%20journal%20records) · [S02b](#S02b%20%C2%B7%20Recover%20a%20journal%20after%20an%20interrupted%20write) · [D01b](#D01b%20%C2%B7%20Replicate%20a%20journal%20from%20a%20primary%20to%20a%20follower) · [D02b](#D02b%20%C2%B7%20Replicate%20and%20commit%20Raft%20log%20entries) |
| B-trees and B+ trees | Data structure | Sketch a multiway directory index and count the block reads. | [S01d](#S01d%20%C2%B7%20Map%20directory%20entries%20to%20inodes%20and%20data%20blocks) |
| Backtracking | Algorithm | Try legal operation orders and undo choices that contradict the model. | [D04c](#D04c%20%C2%B7%20Check%20single-key%20histories%20for%20linearizability) |
| Best, average and worst cases | Analysis | Compare ordinary inputs with forced collisions or unfavorable input order. | [03b](#03b%20%C2%B7%20Count%20word%20frequencies%20with%20a%20hash%20table) · [13f](#13f%20%C2%B7%20Compare%20insertion%20sort%2C%20merge%20sort%20and%20quicksort%20on%20scheduler%20traces) |
| Big O and auxiliary space | Analysis | Relate input size to time and extra memory for scans, lookups and sorts. | [02a](#02a%20%C2%B7%20Implement%20a%20resizable%20byte%20array%20in%20C) · [02d](#02d%20%C2%B7%20Find%20the%20most%20delimiters%20in%20a%20fixed-size%20sliding%20window) · [03b](#03b%20%C2%B7%20Count%20word%20frequencies%20with%20a%20hash%20table) · [06f](#06f%20%C2%B7%20Implement%20virtual%20memory%20range%20lookup%20and%20updates) · [13f](#13f%20%C2%B7%20Compare%20insertion%20sort%2C%20merge%20sort%20and%20quicksort%20on%20scheduler%20traces) |
| Binary prefix tries | Data structure | Follow address bits and remember the most specific matching route. | [N02b](#N02b%20%C2%B7%20Validate%20IPv4%20headers%20and%20select%20routes%20by%20longest%20prefix) |
| Binary search | Algorithm | Halve a search range to locate a neighboring key or bisect a regression. | [06f](#06f%20%C2%B7%20Implement%20virtual%20memory%20range%20lookup%20and%20updates) · [K04 final](#K04%20final%20%C2%B7%20Add%20a%20per-CPU%20procfs%20report%20to%20Linux%20and%20prepare%20a%20patch%20series) · [D03a](#D03a%20%C2%B7%20Assign%20keys%20to%20shards%20with%20consistent%20hashing) |
| Binary search trees (BST) | Data structure | Order regions by start address and find a predecessor. | [06f](#06f%20%C2%B7%20Implement%20virtual%20memory%20range%20lookup%20and%20updates) · [06g](#06g%20%C2%B7%20Index%20virtual%20memory%20regions%20with%20a%20red-black%20tree%20%C2%B7%20Optional) |
| Binary syntax trees | Data structure | Represent operators as parents and commands as leaves. | [04i](#04i%20%C2%B7%20Build%20a%20shell%20syntax%20tree%20from%20postfix%20tokens%20%C2%B7%20Optional) · [04 final](#04%20final%20%C2%B7%20Combine%20shell%20built-ins%2C%20redirection%20and%20pipelines%20in%20msh) |
| Bitmaps and bitsets | Data structure | Pack membership or allocation state into individual bits. | [03c](#03c%20%C2%B7%20Allocate%20and%20reuse%20record%20slots%20with%20a%20bitmap) · [03 final](#03%20final%20%C2%B7%20Combine%20a%20hash%20table%20and%20a%20recency%20list%20for%20LRU%20eviction) · [K01a](#K01a%20%C2%B7%20Track%20physical%20page%20allocation%20with%20a%20bitmap) · [S01c](#S01c%20%C2%B7%20Implement%20block%20I%2FO%20on%20a%20disk%20image) · [S01 final](#S01%20final%20%C2%B7%20Implement%20file%20storage%20and%20hard%20links%20in%20a%20disk%20image) · [S02e](#S02e%20%C2%B7%20Filter%20key%20lookups%20with%20a%20Bloom%20filter) |
| Bloom filters | Data structure | Rule out absent keys cheaply and verify possible matches exactly. | [S02e](#S02e%20%C2%B7%20Filter%20key%20lookups%20with%20a%20Bloom%20filter) · [S02 final](#S02%20final%20%C2%B7%20Build%20a%20key-value%20store%20with%20journal%20replay%20and%20compaction) |
| Bounded output queues | Data structure | Pause reads when pending bytes reach a limit and resume as the queue drains. | [12f](#12f%20%C2%B7%20Implement%20a%20nonblocking%20TCP%20relay%20with%20poll%20and%20backpressure) · [12 final](#12%20final%20%C2%B7%20Multiplex%20framed%20TCP%20echo%20clients%20with%20poll) · [N03 final](#N03%20final%20%C2%B7%20Serve%20HTTP%20files%20with%20an%20event%20loop%20and%20worker%20threads) |
| Bounded work queues | Data structure | Coordinate producers and consumers when capacity runs out. | [09e](#09e%20%C2%B7%20Synchronize%20a%20bounded%20work%20queue%20with%20condition%20variables) · [09 final](#09%20final%20%C2%B7%20Search%20files%20in%20parallel%20with%20a%20worker%20pool%20and%20bounded%20queues) · [M01e](#M01e%20%C2%B7%20Bound%20concurrent%20sample%20processing%20with%20Grand%20Central%20Dispatch) |
| Breadth-first search (BFS) | Algorithm | Visit hosts in layers and reconstruct a minimum-hop path. | [N02e](#N02e%20%C2%B7%20Find%20reachable%20hosts%20and%20shortest%20paths%20with%20DFS%20and%20BFS) |
| Buddy allocation | Algorithm | Split power-of-two blocks and merge free buddies. | [K01b](#K01b%20%C2%B7%20Implement%20buddy%20allocation%20for%20contiguous%20pages) |
| Bump allocation | Algorithm | Move a cursor forward to reserve aligned space in an arena. | [05b](#05b%20%C2%B7%20Implement%20a%20bump%20allocator%20with%20arena%20reset) |
| Cache locality | Analysis | Measure how access order affects reuse of nearby bytes. | [06a](#06a%20%C2%B7%20Trace%20CPU%20loads%20and%20memory%20access%20patterns) · [A01b](#A01b%20%C2%B7%20Benchmark%20array%20access%20patterns%20and%20compiler%20optimizations) · [A01d](#A01d%20%C2%B7%20Simulate%20cache%20hits%2C%20misses%20and%20LRU%20eviction) · [09d](#09d%20%C2%B7%20Compare%20mutexes%20and%20atomic%20counters%20across%20threads) |
| Checksums | Algorithm | Detect corruption in IPv4 headers and persisted records. | [N02b](#N02b%20%C2%B7%20Validate%20IPv4%20headers%20and%20select%20routes%20by%20longest%20prefix) · [S02a](#S02a%20%C2%B7%20Encode%20and%20append%20binary%20journal%20records) · [S02b](#S02b%20%C2%B7%20Recover%20a%20journal%20after%20an%20interrupted%20write) |
| Consistent hashing | Algorithm | Find the next token on a ring to place keys on shards. | [D03a](#D03a%20%C2%B7%20Assign%20keys%20to%20shards%20with%20consistent%20hashing) · [D03b](#D03b%20%C2%B7%20Route%20key%20operations%20to%20replicated%20shard%20groups) · [D03c](#D03c%20%C2%B7%20Migrate%20a%20key%20range%20between%20shards) |
| Depth-first search (DFS) | Algorithm | Explore a branch before returning to another reachable neighbor. | [N02e](#N02e%20%C2%B7%20Find%20reachable%20hosts%20and%20shortest%20paths%20with%20DFS%20and%20BFS) |
| Dijkstra’s shortest path | Algorithm | Minimize total delay on a graph with nonnegative weights. | [N02f](#N02f%20%C2%B7%20Compute%20least-cost%20routes%20with%20Dijkstra%E2%80%99s%20algorithm) |
| Disjoint sets (union-find) | Data structure | Merge connected components using parent links and path compression. Optional. | [N02g](#N02g%20%C2%B7%20Track%20host%20connectivity%20with%20union-find%20%C2%B7%20Optional) |
| Dispatch tables | Data structure | Select a command implementation by name through a table of functions. | [01 final](#01%20final%20%C2%B7%20Combine%20seven%20Unix%20commands%20with%20a%20function%20pointer%20table) |
| Doubly linked lists | Data structure | Detach and move a known node using links in both directions. | [03a](#03a%20%C2%B7%20Reorder%20a%20playlist%20with%20an%20intrusive%20linked%20list) · [03 final](#03%20final%20%C2%B7%20Combine%20a%20hash%20table%20and%20a%20recency%20list%20for%20LRU%20eviction) · [K02b](#K02b%20%C2%B7%20Manage%20dynamically%20allocated%20records%20in%20a%20Linux%20kernel%20list) |
| Duplicate suppression | Algorithm | Match a request ID to a saved result so retries apply a change only once. | [D01a](#D01a%20%C2%B7%20Deduplicate%20retried%20counter%20updates%20with%20request%20IDs) |
| Dynamic arrays and byte buffers | Data structure | Grow storage while preserving the live bytes and their order. | [02a](#02a%20%C2%B7%20Implement%20a%20resizable%20byte%20array%20in%20C) · [02b](#02b%20%C2%B7%20Read%20arbitrary-length%20lines%20with%20a%20growable%20buffer) · [02 final](#02%20final%20%C2%B7%20Package%20libbytes%20and%20link%20a%20text-processing%20client) · [08b](#08b%20%C2%B7%20Transfer%20byte%20buffer%20ownership%20with%20C%2B%2B%20move%20semantics) · [09a](#09a%20%C2%B7%20Reverse%20input%20lines%20with%20std%3A%3Astring%20and%20std%3A%3Avector) |
| Dynamic programming (DP) | Algorithm | Compute Levenshtein edit distance by reusing results for shorter prefixes. | [09h](#09h%20%C2%B7%20Find%20approximate%20word%20matches%20with%20edit%20distance%20%C2%B7%20Optional) |
| FIFO and clock replacement | Algorithm | Compare page age with a second chance based on a reference bit. | [06e](#06e%20%C2%B7%20Compare%20FIFO%20and%20Clock%20page%20replacement) · [06 final](#06%20final%20%C2%B7%20Simulate%20address%20translation%2C%20page%20faults%20and%20eviction) |
| FIFO queues | Data structure | Process messages or runnable tasks in arrival order. | [07d](#07d%20%C2%B7%20Synchronize%20a%20shared%20ring%20buffer%20with%20semaphores) · [09c](#09c%20%C2%B7%20Implement%20a%20fixed-capacity%20circular%20queue%20with%20C%2B%2B%20templates) · [10a](#10a%20%C2%B7%20Simulate%20first-come%2C%20first-served%20and%20round-robin%20scheduling) · [N02e](#N02e%20%C2%B7%20Find%20reachable%20hosts%20and%20shortest%20paths%20with%20DFS%20and%20BFS) · [K03 final](#K03%20final%20%C2%B7%20Integrate%20blocking%20I%2FO%2C%20polling%20and%20a%20kernel%20byte%20queue) |
| Free lists | Data structure | Track reusable slots or variable-size blocks and merge adjacent space. | [05c](#05c%20%C2%B7%20Implement%20a%20fixed-size%20object%20pool%20with%20a%20free%20list) · [05d](#05d%20%C2%B7%20Implement%20a%20first-fit%20allocator%20with%20block%20coalescing) · [K01b](#K01b%20%C2%B7%20Implement%20buddy%20allocation%20for%20contiguous%20pages) |
| Free-list allocation and coalescing | Algorithm | Choose a free block, split it and combine neighbors when freed. | [05d](#05d%20%C2%B7%20Implement%20a%20first-fit%20allocator%20with%20block%20coalescing) |
| Graphs and adjacency lists | Data structure | Store neighboring hosts or directed build dependencies. | [N02e](#N02e%20%C2%B7%20Find%20reachable%20hosts%20and%20shortest%20paths%20with%20DFS%20and%20BFS) · [N02f](#N02f%20%C2%B7%20Compute%20least-cost%20routes%20with%20Dijkstra%E2%80%99s%20algorithm) · [K04e](#K04e%20%C2%B7%20Compute%20a%20rebuild%20order%20from%20a%20dependency%20graph) |
| Hash indexes and maps | Data structure | Map keys to subscriber lists, conversations or journal offsets. | [03b](#03b%20%C2%B7%20Count%20word%20frequencies%20with%20a%20hash%20table) · [03d](#03d%20%C2%B7%20Index%20cache%20entries%20with%20linear%20probing) · [07 final](#07%20final%20%C2%B7%20Route%20local%20messages%20by%20topic%20and%20handle%20slow%20subscribers) · [N02c](#N02c%20%C2%B7%20Group%20TCP%20and%20UDP%20packets%20into%20flows) · [S02 final](#S02%20final%20%C2%B7%20Build%20a%20key-value%20store%20with%20journal%20replay%20and%20compaction) |
| Hash tables and separate chaining | Data structure | Store colliding keys in a shared bucket and grow the index. | [03b](#03b%20%C2%B7%20Count%20word%20frequencies%20with%20a%20hash%20table) · [03 final](#03%20final%20%C2%B7%20Combine%20a%20hash%20table%20and%20a%20recency%20list%20for%20LRU%20eviction) |
| Histograms | Data structure | Count scheduler latency samples in ranges. | [13c](#13c%20%C2%B7%20Trace%20scheduler%20wakeups%20and%20build%20a%20latency%20histogram) |
| Insertion sort | Algorithm | Extend a sorted prefix and measure shifts on reversed input. | [13f](#13f%20%C2%B7%20Compare%20insertion%20sort%2C%20merge%20sort%20and%20quicksort%20on%20scheduler%20traces) |
| Interval overlap and gaps | Algorithm | Track which TCP byte ranges have appeared and which are missing. | [N02d](#N02d%20%C2%B7%20Reconstruct%20TCP%20byte%20ranges%20and%20retransmissions) |
| Interval trees | Data structure | Read about augmented search trees for overlapping ranges. | [06f](#06f%20%C2%B7%20Implement%20virtual%20memory%20range%20lookup%20and%20updates) |
| Intrusive lists | Data structure | Embed the links inside the record and recover the enclosing object. | [03a](#03a%20%C2%B7%20Reorder%20a%20playlist%20with%20an%20intrusive%20linked%20list) · [03 final](#03%20final%20%C2%B7%20Combine%20a%20hash%20table%20and%20a%20recency%20list%20for%20LRU%20eviction) · [K02b](#K02b%20%C2%B7%20Manage%20dynamically%20allocated%20records%20in%20a%20Linux%20kernel%20list) |
| Invariants | Analysis | Check the properties that must survive each update to a cache, tree, queue or heap. | [03 final](#03%20final%20%C2%B7%20Combine%20a%20hash%20table%20and%20a%20recency%20list%20for%20LRU%20eviction) · [06g](#06g%20%C2%B7%20Index%20virtual%20memory%20regions%20with%20a%20red-black%20tree%20%C2%B7%20Optional) · [09c](#09c%20%C2%B7%20Implement%20a%20fixed-capacity%20circular%20queue%20with%20C%2B%2B%20templates) · [09f](#09f%20%C2%B7%20Compare%20mutexes%20and%20reader-writer%20locks%20on%20a%20shared%20index%20%C2%B7%20Optional) · [10a](#10a%20%C2%B7%20Simulate%20first-come%2C%20first-served%20and%20round-robin%20scheduling) |
| Lazy deletion | Algorithm | Ignore stale deadlines when they reach the head of a timer heap. | [N03d](#N03d%20%C2%B7%20Schedule%20connection%20deadlines%20with%20a%20min-heap%20and%20timerfd) · [N03 final](#N03%20final%20%C2%B7%20Serve%20HTTP%20files%20with%20an%20event%20loop%20and%20worker%20threads) |
| Leader election and log replication | Algorithm | Use votes and matching log prefixes to reach consensus across replicas. | [D02a](#D02a%20%C2%B7%20Simulate%20Raft%20leader%20elections) · [D02b](#D02b%20%C2%B7%20Replicate%20and%20commit%20Raft%20log%20entries) · [D02c](#D02c%20%C2%B7%20Recover%20Raft%20state%20across%20crashes%20and%20leadership%20changes) |
| Log compaction | Algorithm | Keep the latest surviving value for each key in a snapshot. | [S02c](#S02c%20%C2%B7%20Compact%20a%20journal%20into%20an%20atomic%20snapshot) · [S02 final](#S02%20final%20%C2%B7%20Build%20a%20key-value%20store%20with%20journal%20replay%20and%20compaction) |
| Logical clocks | Algorithm | Use counters to record ordering constraints on messages. | [D04b](#D04b%20%C2%B7%20Inject%20network%20and%20node%20failures%20and%20compare%20clocks) |
| Longest prefix match | Algorithm | Choose the most specific route containing a destination address. | [N02b](#N02b%20%C2%B7%20Validate%20IPv4%20headers%20and%20select%20routes%20by%20longest%20prefix) |
| LRU eviction | Algorithm | Use recency to decide which cached entry to replace. | [03 final](#03%20final%20%C2%B7%20Combine%20a%20hash%20table%20and%20a%20recency%20list%20for%20LRU%20eviction) · [A01d](#A01d%20%C2%B7%20Simulate%20cache%20hits%2C%20misses%20and%20LRU%20eviction) |
| Merge sort | Algorithm | Divide a trace into runs and account for merge storage. | [13f](#13f%20%C2%B7%20Compare%20insertion%20sort%2C%20merge%20sort%20and%20quicksort%20on%20scheduler%20traces) |
| Min-heaps and priority queues | Data structure | Remove the earliest event or cheapest pending candidate first. | [10a](#10a%20%C2%B7%20Simulate%20first-come%2C%20first-served%20and%20round-robin%20scheduling) · [10 final](#10%20final%20%C2%B7%20Compare%20round-robin%20and%20feedback%20queue%20scheduling%20on%20task%20traces) · [N01c](#N01c%20%C2%B7%20Simulate%20UDP%20loss%2C%20delay%20and%20reordering%20with%20a%20relay) · [N02f](#N02f%20%C2%B7%20Compute%20least-cost%20routes%20with%20Dijkstra%E2%80%99s%20algorithm) · [N03d](#N03d%20%C2%B7%20Schedule%20connection%20deadlines%20with%20a%20min-heap%20and%20timerfd) · [D04a](#D04a%20%C2%B7%20Replay%20distributed%20events%20with%20a%20virtual%20clock) |
| MPMC queues | Data structure | Compare multiple producers and consumers with mutex and lock-free queues. Optional. | [09i](#09i%20%C2%B7%20Compare%20mutex%20and%20lock-free%20multi-producer%20queues%20%C2%B7%20Optional) |
| Multilevel feedback queues (MLFQ) | Algorithm | Adjust priorities as tasks run and boost waiting tasks. | [10b](#10b%20%C2%B7%20Simulate%20multilevel%20feedback%20queue%20scheduling) |
| Object pools and slab caches | Data structure | Recycle equal-size objects from a shared backing allocation. | [05c](#05c%20%C2%B7%20Implement%20a%20fixed-size%20object%20pool%20with%20a%20free%20list) · [K01c](#K01c%20%C2%B7%20Implement%20a%20slab%20cache%20for%20fixed-size%20objects) |
| Open addressing and linear probing | Data structure | Probe consecutive cells and preserve search paths after deletion. | [03d](#03d%20%C2%B7%20Index%20cache%20entries%20with%20linear%20probing) · [03 final](#03%20final%20%C2%B7%20Combine%20a%20hash%20table%20and%20a%20recency%20list%20for%20LRU%20eviction) |
| Percentiles and latency distributions | Analysis | Use response time cutoffs to compare slow requests across releases. | [Q01b](#Q01b%20%C2%B7%20Generate%20a%20repeatable%20TCP%20service%20workload) · [Q01 final](#Q01%20final%20%C2%B7%20Compare%20Linux%20kernel%20releases%20under%20a%20network%20service%20workload) |
| Quicksort | Algorithm | Partition around a pivot and test repeated timestamps. | [13f](#13f%20%C2%B7%20Compare%20insertion%20sort%2C%20merge%20sort%20and%20quicksort%20on%20scheduler%20traces) |
| Radix trees | Data structure | Use successive groups of address bits to navigate sparse page tables. | [06b](#06b%20%C2%B7%20Implement%20two-level%20page%20table%20translation) |
| Recursion | Algorithm | Reduce a problem to smaller instances and account for call stack depth. | [06f](#06f%20%C2%B7%20Implement%20virtual%20memory%20range%20lookup%20and%20updates) · [13f](#13f%20%C2%B7%20Compare%20insertion%20sort%2C%20merge%20sort%20and%20quicksort%20on%20scheduler%20traces) |
| Red-black trees | Data structure | Use rotations and recoloring to limit tree height on the kernel path. | [06g](#06g%20%C2%B7%20Index%20virtual%20memory%20regions%20with%20a%20red-black%20tree%20%C2%B7%20Optional) · [06 final](#06%20final%20%C2%B7%20Simulate%20address%20translation%2C%20page%20faults%20and%20eviction) |
| Ring buffers and circular queues | Data structure | Wrap head and tail positions in fixed storage. | [07d](#07d%20%C2%B7%20Synchronize%20a%20shared%20ring%20buffer%20with%20semaphores) · [09c](#09c%20%C2%B7%20Implement%20a%20fixed-capacity%20circular%20queue%20with%20C%2B%2B%20templates) · [09g](#09g%20%C2%B7%20Implement%20a%20single-producer%2C%20single-consumer%20ring%20with%20atomics%20%C2%B7%20Optional) · [13d](#13d%20%C2%B7%20Simulate%20network%20receive%20interrupts%20and%20NAPI%20polling%20%C2%B7%20Optional) |
| Round-robin scheduling | Algorithm | Rotate ready tasks through fixed time slices. | [10a](#10a%20%C2%B7%20Simulate%20first-come%2C%20first-served%20and%20round-robin%20scheduling) · [10 final](#10%20final%20%C2%B7%20Compare%20round-robin%20and%20feedback%20queue%20scheduling%20on%20task%20traces) |
| Singly linked lists | Data structure | Use one forward link per node and handle removal at the head. | [03a](#03a%20%C2%B7%20Reorder%20a%20playlist%20with%20an%20intrusive%20linked%20list) · [05c](#05c%20%C2%B7%20Implement%20a%20fixed-size%20object%20pool%20with%20a%20free%20list) |
| Skip lists | Data structure | Use sparse upper levels to accelerate ordered lookups and range scans. | [S02d](#S02d%20%C2%B7%20Index%20journal%20offsets%20with%20a%20skip%20list) · [S02 final](#S02%20final%20%C2%B7%20Build%20a%20key-value%20store%20with%20journal%20replay%20and%20compaction) |
| Slices and views | Data structure | Refer to part of a buffer without copying its contents. | [02c](#02c%20%C2%B7%20Split%20delimited%20text%20into%20zero-copy%20field%20views) · [08c](#08c%20%C2%B7%20Read%20a%20memory-mapped%20file%20through%20a%20bounded%20view) · [08d](#08d%20%C2%B7%20Parse%20length-prefixed%20binary%20records%20with%20C%2B%2B%20templates) · [09b](#09b%20%C2%B7%20Search%20a%20text%20file%20with%20C%2B%2B%20streams%20and%20predicates) · [N02a](#N02a%20%C2%B7%20Decode%20Ethernet%20and%20ARP%20records%20from%20a%20packet%20capture) |
| Sliding window retransmission | Algorithm | Track outstanding messages and retry missing ones as acknowledgements arrive. | [N01e](#N01e%20%C2%B7%20Simulate%20a%20sliding%20window%20with%20selective%20retransmission) · [N01 final](#N01%20final%20%C2%B7%20Transfer%20files%20over%20UDP%20with%20a%20sliding%20window%20and%20retransmissions) |
| SPSC queues | Data structure | Publish items between a single producer and a single consumer. | [09g](#09g%20%C2%B7%20Implement%20a%20single-producer%2C%20single-consumer%20ring%20with%20atomics%20%C2%B7%20Optional) |
| Stable merging | Algorithm | Combine ordered trace streams while preserving the chosen order of ties. | [13c](#13c%20%C2%B7%20Trace%20scheduler%20wakeups%20and%20build%20a%20latency%20histogram) · [13f](#13f%20%C2%B7%20Compare%20insertion%20sort%2C%20merge%20sort%20and%20quicksort%20on%20scheduler%20traces) |
| Stacks (LIFO) | Data structure | Work on the most recent pending item first, including nested interrupts. | [04i](#04i%20%C2%B7%20Build%20a%20shell%20syntax%20tree%20from%20postfix%20tokens%20%C2%B7%20Optional) · [N02e](#N02e%20%C2%B7%20Find%20reachable%20hosts%20and%20shortest%20paths%20with%20DFS%20and%20BFS) · [13e](#13e%20%C2%B7%20Trace%20Linux%20network%20interrupts%2C%20softirqs%20and%20NAPI%20%C2%B7%20Optional) |
| Streaming parsers and state machines | Algorithm | Track partial words, headers or records across input chunks. | [01d](#01d%20%C2%B7%20Implement%20wc%20with%20a%20word-counting%20state%20machine) · [12d](#12d%20%C2%B7%20Decode%20partial%20and%20consecutive%20length-prefixed%20frames) · [N03a](#N03a%20%C2%B7%20Parse%20incremental%20HTTP%2F1.1%20requests) · [S02a](#S02a%20%C2%B7%20Encode%20and%20append%20binary%20journal%20records) |
| Substring search | Algorithm | Find lines containing a byte sequence. | [01h](#01h%20%C2%B7%20Implement%20literal%20substring%20matching%20for%20grep) · [09b](#09b%20%C2%B7%20Search%20a%20text%20file%20with%20C%2B%2B%20streams%20and%20predicates) · [09 final](#09%20final%20%C2%B7%20Search%20files%20in%20parallel%20with%20a%20worker%20pool%20and%20bounded%20queues) |
| Topological sorting and cycle detection | Algorithm | Order a directed acyclic graph (DAG) of affected targets or report a cycle. | [K04e](#K04e%20%C2%B7%20Compute%20a%20rebuild%20order%20from%20a%20dependency%20graph) · [K04 final](#K04%20final%20%C2%B7%20Add%20a%20per-CPU%20procfs%20report%20to%20Linux%20and%20prepare%20a%20patch%20series) |
| Translation lookaside buffers (TLB) | Data structure | Cache virtual-to-physical page translations. | [06c](#06c%20%C2%B7%20Cache%20address%20translations%20in%20a%20simulated%20TLB) · [06 final](#06%20final%20%C2%B7%20Simulate%20address%20translation%2C%20page%20faults%20and%20eviction) |
| Tree traversal | Algorithm | Compare inorder and postorder walks, check sorted regions or visit directory entries. | [04i](#04i%20%C2%B7%20Build%20a%20shell%20syntax%20tree%20from%20postfix%20tokens%20%C2%B7%20Optional) · [06g](#06g%20%C2%B7%20Index%20virtual%20memory%20regions%20with%20a%20red-black%20tree%20%C2%B7%20Optional) · [S01a](#S01a%20%C2%B7%20Identify%20hard%20links%20by%20walking%20a%20directory%20tree) |
| Two pointers and sliding windows | Algorithm | Move both boundaries of a span while updating a running count. | [02d](#02d%20%C2%B7%20Find%20the%20most%20delimiters%20in%20a%20fixed-size%20sliding%20window) |
| Wait queues | Data structure | Track sleeping tasks and recheck the wakeup condition before consuming data. | [K03b](#K03b%20%C2%B7%20Implement%20blocking%20reads%20and%20polling%20with%20kernel%20wait%20queues) · [K03 final](#K03%20final%20%C2%B7%20Integrate%20blocking%20I%2FO%2C%20polling%20and%20a%20kernel%20byte%20queue) |
| Weighted scheduling | Algorithm | Measure how task weights change the share of CPU time in xv6. | [11d](#11d%20%C2%B7%20Implement%20weighted%20CPU%20scheduling%20in%20xv6) |

[All projects](#Projects) · [Books and editions](#Books%20and%20editions)
