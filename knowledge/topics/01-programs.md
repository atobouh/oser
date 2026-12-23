# Programs and tools

## Values, branches and loops

**Key** control

A program transforms values. A branch chooses a path. A loop repeats a change while its condition holds. Keep track of what must be true at the start of each turn.

**Try it** — Count from zero while the counter is less than three. Record the three values and the value that stops the loop.

**Start with** — [Beej’s Guide to C][@beej] · Chapters 2–3

## Functions and contracts

**Key** functions · **Needs** control

A function names a computation. Its contract describes valid inputs, side effects and how to interpret the result. C passes argument values by copy.

**Try it** — Pass an integer to a function that increments its parameter. Print the caller’s value afterward and explain why it stayed the same.

**Start with** — [Beej’s Guide to C][@beej] · Chapter 4

## Shell commands and redirection

**Key** terminal

A shell interprets quoting and arranges input and output before a command starts. A program usually sees the resulting arguments and streams.

**Try it** — Redirect the output of a command to a scratch file. Check which text reached the terminal and which reached the file.

**Start with** — [MIT · The shell][@shell]

## From source to executable

**Key** build · **Needs** functions

Translation checks source and produces machine-level artifacts. Linking resolves references between them. An error at one stage calls for a different experiment than an error at another.

**Try it** — Compile one source file with cc -c. Then link the object and run the result. Point to the first file you could execute directly.

**Start with** — [Clang · Stages of compilation][@clang]

## Declarations, symbols and loading

**Key** linkage · **Needs** build · **Part of** build

A declaration describes a name. A definition supplies the object or implementation. External references need matching definitions. A loader maps the executable and required libraries into a process.

**Try it** — Call a declared helper, leave its object out of the link and predict which command reports the missing symbol. Restore it.

**Start with** — [Beej’s Guide to C · Multifile projects][@headers]

## Preprocessing and build dependencies

**Key** macros · **Needs** build · **Part of** build

Preprocessing transforms tokens before type checking. A changed header can affect several translation units. A build rule should capture those dependencies.

**Try it** — Change one constant in a shared header and compare a clean build with an incremental one. Check which objects rebuilt.

**Start with** — [Beej’s Guide to C · Preprocessor][@macros]

## Repeatable tests and regression cases

**Key** testing · **Needs** functions

An example becomes a test when it has a precise expected result and a repeatable way to compare. Save the smallest case that exposes a defect alongside the fix.

**Try it** — Write down expected bytes for an empty input. Make one change that removes a newline and confirm your check fails, then undo it.

**Start with** — [Google SRE · Testing for reliability][@sre-testing-reliability] · Start with unit and regression tests

## Diagnostics and debugging

**Key** debug · **Needs** build · **Part of** testing

A compiler can locate some inconsistencies before execution. A debugger lets you stop a running program and examine the transition that first breaks a prediction.

**Try it** — Set a breakpoint before a loop. Predict the first two counter values, step twice and compare them with what the debugger reports.

**Start with** — [GDB · Breakpoints and watchpoints][@gdb]

## Runtime checking and undefined behavior

**Key** sanitize · **Needs** testing, bounds · **Part of** testing

Some operations fall outside the rules of the language. The compiler may assume they never occur. Instrumentation checks selected operations on paths you actually execute.

**Try it** — Run an existing boundary test under a sanitizer. Name one path the test never takes and add an input that reaches it.

**Start with** — [Clang · UndefinedBehaviorSanitizer][@ubsan] · Check which diagnostics the selected flags enable

## Arguments to a program

**Key** args · **Needs** terminal, arrays

The host passes a count and an array of argument strings to main. In a typical shell invocation the program name occupies the first slot. The pointer after the last argument is null.

**Try it** — Run a command with one quoted pair of words and an empty quoted string. Predict three argument slots including the command and inspect their lengths.

**Start with** — [Beej’s Guide to C · Outside environment][@args] · §18.1

## Standard streams and exit status

**Key** streams · **Needs** terminal, functions

Input, output and diagnostics can travel independently. A status reports success or failure separately. Buffered output can still fail after an apparently successful print.

**Try it** — Capture output and diagnostics in different files. Print the exit status immediately. Check a successful empty result as well as an error.

**Start with** — [Beej’s Guide to C · Outside environment][@args] · §18.2

## Buffered I/O and EOF

**Key** stdio · **Needs** streams · **Part of** streams

Library streams may combine many small operations. End of input, an error and a valid byte all need distinct interpretations. Keep the full return type until checking it.

**Try it** — Read a file whose last byte is 0xff on an eight-bit-byte system. Check that you count that byte before testing the end and error indicators.

**Start with** — [Beej’s Guide to C · Files][@io]

## Failure contracts and cleanup

**Key** fail · **Needs** functions

A fallible operation must say what changed on failure. Track acquired resources and release only those still owned. Preserve the error that explains the failure.

**Try it** — List the states after acquiring zero, one or two handles. Simulate failure at the second acquisition and check the first is released once.

**Start with** — [Beej’s Guide to C · Cleanup][@cleanup#multi-level-cleanup]

<!-- Generated source links · npm run knowledge:sync -->

[@beej]: https://beej.us/guide/bgc/html/split/
[@shell]: https://missing.csail.mit.edu/2020/course-shell/
[@clang]: https://clang.llvm.org/docs/CommandGuide/clang.html
[@headers]: https://beej.us/guide/bgc/html/split/multifile-projects.html
[@macros]: https://beej.us/guide/bgc/html/split/the-c-preprocessor.html
[@sre-testing-reliability]: https://sre.google/sre-book/testing-reliability/
[@gdb]: https://sourceware.org/gdb/current/onlinedocs/gdb.html/Breakpoints.html
[@ubsan]: https://clang.llvm.org/docs/UndefinedBehaviorSanitizer.html
[@args]: https://beej.us/guide/bgc/html/split/the-outside-environment.html
[@io]: https://beej.us/guide/bgc/html/split/file-inputoutput.html
[@cleanup#multi-level-cleanup]: https://beej.us/guide/bgc/html/split/goto.html#multi-level-cleanup
