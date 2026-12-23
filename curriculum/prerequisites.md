# Beginner prerequisites

New to programming? Begin with the first step. If you can already write a loop and call a function, start with C. Try each checkpoint in the editor or a local terminal.

## 1 · Run a small program

Watch the first two weeks of [Harvard’s CS50x][@cs50-2026] for the ideas behind variables, branches, loops and functions. Start with [Week 1][@cs50-1] if you are ready for C.

**Try it** · In a C draft, put this inside `main` and press Run. Change the loop so it prints only the even numbers from 2 to 10.

```
for (int i = 1; i <= 5; i++) {
    printf("%d\n", i);
}
```

## 2 · Learn enough C to read a program

Use [Beej’s Guide to C Programming][@beej] as your main text. Work through functions, [pointers][@pointers], [arrays][@arrays] and [strings][@strings]. Save the later chapters for when you need them.

**Try it** · Write a function that counts characters up to the terminating zero byte. Compare it with [strlen(3)][@man7-strlen-3] on an empty string and on “hello”.

## 3 · Development toolchain

[Work through the toolchain →](toolchain.md)

Set up a compiler, use the shell, follow environment variables, compile and link files, read warnings, debug with GDB or LLDB, automate tests with Make and save your changes with Git. Use one small program throughout.

### Quick check

Follow [MIT’s shell lesson][@shell]. Practice moving between directories and redirecting input and output. On your computer, compile a C file with warnings enabled.

```
cc -Wall -Wextra main.c -o hello
./hello > output.txt
cat output.txt
```

## 4 · Debug and save a working version

Remove a semicolon. Read the first diagnostic, find its line and fix it. Make a small change and predict the output before running again.

Use [Pro Git on recording changes][@git] to practice `git status`, `git diff`, staging and committing in a local practice folder.

## Ready for the roadmap?

Before starting, try a tiny problem in a language you already know. Given an array of words, write a function that counts nonempty strings. A list containing an empty string, cat and dog gives two. An empty list gives zero. Try a simple record holding a name and a count. If that feels new, pause for [Beej’s C introduction][@hello] and read about variables, control flow, functions, arrays and structs in the [free book][@beej]. Pointers and manual memory management come later.

If you can explain the loop, pass a string to a function and fix a compiler error, try [the first Unix exercise](01-unix-tools/01a.md). Keep [the roadmap guide](guide.md) handy as you go.

<!-- Generated source links · npm run knowledge:sync -->

[@cs50-2026]: https://cs50.harvard.edu/x/2026/
[@cs50-1]: https://cs50.harvard.edu/x/2026/weeks/1/
[@beej]: https://beej.us/guide/bgc/html/split/
[@pointers]: https://beej.us/guide/bgc/html/split/pointers.html
[@arrays]: https://beej.us/guide/bgc/html/split/arrays.html
[@strings]: https://beej.us/guide/bgc/html/split/strings.html
[@man7-strlen-3]: https://man7.org/linux/man-pages/man3/strlen.3.html
[@shell]: https://missing.csail.mit.edu/2020/course-shell/
[@git]: https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository
[@hello]: https://beej.us/guide/bgc/html/split/hello-world.html
