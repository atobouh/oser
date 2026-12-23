# Combine seven Unix commands with a function pointer table

**Platform** — macOS or Linux · C17 and POSIX

## Description

Combine the seven commands into `utils`. The first word after `utils` selects the command. The remaining words are arguments for that command. Give each command a function and keep its input and output behavior intact. Start with two direct calls. Then look up each command in a table and call its handler through a function pointer. An unknown name should print the available commands and return a failure status.

For a separate linkage experiment, give the dispatcher and a help command access to one read-only command count defined in a single source file. Declare it in a shared header with `extern`. Compare the two object files with `nm`. Try file-local copies instead and compare the addresses in one process. Keep private state private in the finished program.

Run the checks from your first command against the corresponding subcommand in the suite. Use a single test target for all seven commands and keep a regression input for one bug.

## Example

```console
$ ./utils echo red blue | ./utils wc
1 2 9
$ printf 'red\nblue\ngreen\n' > colors.txt
$ ./utils head 2 colors.txt | ./utils grep blue
blue
```

**Try first** — Before adding the table, declare one handler with the signature `int run(int, char **)`. Assign it to `int (*handler)(int, char **) = run` inside a function. Call both with the same arguments and compare their status. The parentheses make handler a pointer to a function.

## Concepts to learn

1. **Header files and separate compilation** <!-- use header-files-and-separate-compilation | linkage -->

   A header lists functions that other files may call. A source file after its includes and macros are processed is called a translation unit. Compiling it produces an object file. The linker combines these files into the executable.\
   **Books** — *CS:APP* · §§7.1–7.3, p. 671 · *C Interfaces and Implementations* · §2.1, p. 15\
   **Also** — [Clang stages][@clang]

   <details><summary>Review questions</summary>
   <details><summary>Where should a shared function prototype live?</summary>In a header included by callers and implementation.</details>
   <details><summary>What gets compiled independently?</summary>Each translation unit after preprocessing.</details>
   <details><summary>Why include the header in the defining file?</summary>To catch type mismatches with the public declaration.</details>
   <p><strong>Common misconception</strong> “Each caller should include the implementation file.”</p>
   </details>

2. **External and internal linkage with `static`** <!-- use external-and-internal-linkage-with-static | linkage -->

   Linkage determines whether another source file can refer to a name. Keep helpers used by just one file private with `static`. Put the declarations that commands share in a header.\
   **Book** — *CS:APP* · §7.5, p. 675\
   **Also** — [C storage duration and linkage][@en-storage-duration]

   <details><summary>Review questions</summary>
   <details><summary>What does file-scope static give a helper function?</summary>Internal linkage.</details>
   <details><summary>Can two source files each define a static helper called run?</summary>Yes, the two names can identify different functions.</details>
   <details><summary>What connects a public declaration to its definition?</summary>Compatible declarations with external linkage.</details>
   <p><strong>Common misconception</strong> “File-scope static exports a symbol to other files.”</p>
   </details>

3. **Makefile targets, prerequisites and recipes** <!-- use makefile-targets-prerequisites-and-recipes | macros -->

   A target is a file to build, its prerequisites are the files it depends on and its recipe is the command that builds it. Changing only `wc.c` should rebuild its object file and relink `utils`.\
   **Book** — *Managing Projects with GNU Make* · §§1.1–1.3, 1.5\
   **Also** — [GNU Make manual][@gnu-html-node]

   <details><summary>Review questions</summary>
   <details><summary>Which Make rule component describes how to generate a target?</summary>The recipe.</details>
   <details><summary>What usually triggers rebuilding an existing object?</summary>A newer prerequisite.</details>
   <details><summary>Why separate compiling from linking?</summary>An edit can rebuild one object and relink the program.</details>
   <p><strong>Common misconception</strong> “Listing prerequisites specifies the shell commands automatically.”</p>
   </details>

4. **Function pointers and command dispatch** <!-- use function-pointers-and-command-dispatch | callbacks -->

   A function pointer holds the address of a callable function. Give every handler the same signature, meaning the same parameter and return types. Use `typedef` to give the pointer type a short name. Use the same parameters as `main` for each handler and an `int` result. Pair each name with a handler in an array of records. When commands already have numeric IDs, an array of function pointers alone can serve as the table, as in xv6 later. Pass the command name as argument zero and return the handler’s status. This choice of function at run time is dynamic dispatch.\
   **Book** — [*Beej’s Guide to C* · §10.2.3][@beej-typedef-making-new-types#typedef-and-pointers] · [*Beej’s Guide to C* · §23.7][@callbacks]\
   **Also** — [C function pointers][@en-pointer]

   <details><summary>Review questions</summary>
   <details><summary>How does a dispatch table choose a handler?</summary>Look up a name and call its stored function pointer.</details>
   <details><summary>What must every handler match?</summary>The declared return and parameter types.</details>
   <details><summary>How should an unknown command behave?</summary>Report an error without calling an absent handler.</details>
   <p><strong>Common misconception</strong> “A cast makes any function compatible with the callback type.”</p>
   </details>

5. **Header dependencies and incremental builds** <!-- use header-dependencies-and-incremental-builds | macros -->

   If two commands include a shared header, editing it can require both to be recompiled. A compiler can write these dependencies for Make. Try this after your first simple Makefile works.\
   **Book** — *Managing Projects with GNU Make* · §2.7\
   **Also** — [Automatic prerequisites][@gnu-automatic-prerequisites]

   <details><summary>Review questions</summary>
   <details><summary>What can a missing header dependency cause?</summary>A stale object linked against an old declaration.</details>
   <details><summary>How can the compiler help?</summary>Generate dependency files during compilation.</details>
   <details><summary>How do you test the dependency graph?</summary>Change a shared header and check that affected objects rebuild.</details>
   <p><strong>Common misconception</strong> “Make always discovers included headers automatically.”</p>
   </details>

6. **Storage duration and header guards** <!-- use storage-duration-and-header-guards | lifetime macros -->

   Scope determines where a name is visible. Storage duration determines how long an object exists. A file-level `static const` command table lasts throughout the run and stays private to its source file. The `const` qualifier makes the entries read-only. Use a header guard, a conditional directive such as `#ifndef` paired with a macro definition, to process a header only once per translation unit.\
   **Books** — [*Beej’s Guide to C* · §§16.2.2–16.2.3][@beej-types-iv-qualifiers-and-specifiers#static] · [*Beej’s Guide to C* · §19.3.2][@macros#if-not-defined-ifndef]\
   **Also** — [C11 draft · §§6.2.1–6.2.4][@cc], [Conditional compilation][@en-conditional]

   <details><summary>Review questions</summary>
   <details><summary>What does a header guard prevent?</summary>Repeated inclusion of its contents in one translation unit.</details>
   <details><summary>How long does a static local object live?</summary>For the execution of the program.</details>
   <details><summary>Can other functions refer directly to its block-local name?</summary>No, scope and storage duration differ.</details>
   <p><strong>Common misconception</strong> “Header guards prevent duplicate external definitions across object files.”</p>
   </details>

7. **Declarations, definitions and `extern`** <!-- use declarations-definitions-and-extern | linkage -->

   At file scope, `extern int count` without an initializer normally declares an object defined elsewhere. `int count` is a tentative definition. An initializer makes either form a definition. A header guard cannot stop multiple source files from defining the same object. File-scope `static` gives a name internal linkage. Inside a function, a local `static` object keeps its value across calls while its name stays in the block.\
   **Books** — *CS:APP* · §§7.5–7.6.1 · [*Beej’s Guide to C* · §§16.2.2–16.2.3][@beej-types-iv-qualifiers-and-specifiers#static]\
   **Also** — [C11 draft · §§6.2.1–6.2.4, 6.9.2][@cc], [GNU nm][@sourceware-nm]

   <details><summary>Review questions</summary>
   <details><summary>Which declaration usually refers to an int defined elsewhere?</summary>extern int count with no initializer.</details>
   <details><summary>What does an initialized file-scope extern declaration do?</summary>It defines the object.</details>
   <details><summary>Where should a shared global have its single definition?</summary>In one source file.</details>
   <p><strong>Common misconception</strong> “Every extern declaration allocates a new object.”</p>
   </details>

**Scope** — Start with `echo` and `wc` in one file. Add `cat`, `head`, `cp`, `hexdump` and `grep`. Finish by splitting the functions into files and building `utils` with `make`. Use one shared declaration for the handler type. Automatic header dependencies are optional.

**Boundary check** — Give a command one empty argument between two words. Compare the combined command with the standalone one byte for byte, including the last newline. Try an unknown command and check the status separately.

<!-- Generated source links · npm run knowledge:sync -->

[@clang]: https://clang.llvm.org/docs/CommandGuide/clang.html
[@en-storage-duration]: https://en.cppreference.com/w/c/language/storage_duration.html
[@gnu-html-node]: https://www.gnu.org/software/make/manual/html_node/
[@beej-typedef-making-new-types#typedef-and-pointers]: https://beej.us/guide/bgc/html/split/typedef-making-new-types.html#typedef-and-pointers
[@callbacks]: https://beej.us/guide/bgc/html/split/pointers-iii-pointers-to-pointers-and-more.html
[@en-pointer]: https://en.cppreference.com/w/c/language/pointer.html
[@gnu-automatic-prerequisites]: https://www.gnu.org/software/make/manual/html_node/Automatic-Prerequisites.html
[@beej-types-iv-qualifiers-and-specifiers#static]: https://beej.us/guide/bgc/html/split/types-iv-qualifiers-and-specifiers.html#static
[@macros#if-not-defined-ifndef]: https://beej.us/guide/bgc/html/split/the-c-preprocessor.html#if-not-defined-ifndef
[@cc]: https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf
[@en-conditional]: https://en.cppreference.com/w/c/preprocessor/conditional.html
[@sourceware-nm]: https://sourceware.org/binutils/docs/binutils/nm.html
