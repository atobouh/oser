# 01 · Unix command-line utilities in C

**Path** — Foundation\
**Builds on** — Basic functions, loops, arrays and structs

Build seven small commands that work on their own. Add a repeatable test for the first one before writing the second. Combine them into one program called `utils` that chooses a command from its first argument.

**First pass** — Run each command on small inputs. Stop at the shared command table and a working build.

- [01a · Implement `echo` using `argc` and `argv` in C](01a.md)
- [01b · Write regression tests and debug the `say` command](01b.md)
- [01c · Implement `cat` with standard input and output](01c.md)
- [01d · Implement `wc` with a word-counting state machine](01d.md)
- [01e · Implement `hexdump` with hexadecimal byte formatting](01e.md)
- [01f · Implement `head` with buffered file input](01f.md)
- [01g · Implement `cp` with POSIX file descriptors](01g.md)
- [01h · Implement literal substring matching for `grep`](01h.md)
- **[01 final · Combine seven Unix commands with a function pointer table](01-final.md)**

**Read and investigate** — Find a command in [BusyBox’s applet list](https://github.com/mirror/busybox/blob/master/include/applets.src.h) or its generated entries. Follow the name to its handler. Explain which part of your dispatch table would change to add an eighth command.
