# Unix command-line utilities in C

**Path** — Foundation\
**Builds on** — Basic functions, loops, arrays and structs

Build seven small commands that work on their own. Add a repeatable test for the first one before writing the second. Combine them into one program called `utils` that chooses a command from its first argument.

**Before you start** — Write a function with two integer parameters and call it in a loop. If that feels unfamiliar, try the [beginner checkpoints](../prerequisites.md). For the first command, treat the argument list as an array of words. Inspect the bytes later in [hexdump](01e.md).

**First pass** — Run each command on small inputs. Stop at the shared command table and a working build.

1. [Implement `echo` using `argc` and `argv` in C](01a.md)
1. [Write regression tests and debug the `say` command](01b.md)
1. [Implement `cat` with standard input and output](01c.md)
1. [Implement `wc` with a word-counting state machine](01d.md)
1. [Implement `hexdump` with hexadecimal byte formatting](01e.md)
1. [Implement `head` with buffered file input](01f.md)
1. [Implement `cp` with POSIX file descriptors](01g.md)
1. [Implement literal substring matching for `grep`](01h.md)

**[Final project · Combine seven Unix commands with a function pointer table](01-final.md)**

**Read and investigate** — Find a command in [BusyBox’s applet list][@github-applets-src-h] or its generated entries. Follow the name to its handler. Explain which part of your dispatch table would change to add an eighth command.

<!-- Generated source links · npm run knowledge:sync -->

[@github-applets-src-h]: https://github.com/mirror/busybox/blob/master/include/applets.src.h
