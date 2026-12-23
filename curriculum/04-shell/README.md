# Unix shell with pipelines and job control

**Path** — Foundation

**Environment** — Linux

**Builds on** — [Unix tools](../01-unix-tools/README.md) · [Byte buffers](../02-text/README.md)

Build a shell that starts programs, redirects input and output and connects processes with pipes. Trace what happens when someone types `ls | wc -l`.

**Before you start** — Use [descriptor I/O](../01-unix-tools/01g.md) and [line input](../02-text/02b.md) as entry checks. Draw one pipe and two children. Label every inherited writer before drawing the parser.

**First pass** — Follow [process creation](04a.md) through [built-in commands](04e.md), inspect a process in [the ELF loading exercise](04g.md) and finish the foreground shell. Return later for [terminal job control](04f.md), [directory lookup tracing](04h.md) or [syntax trees](04i.md).

1. [Launch and wait for a child process with `fork` and `exec`](04a.md)
1. [Redirect file descriptors with `dup2`](04b.md)
1. [Connect two child processes with a Unix pipe](04c.md)
1. [Parse shell commands, pipelines and redirections](04d.md)
1. [Implement shell built-ins for directories and environment variables](04e.md)
1. [Implement foreground and background job control · Optional](04f.md)
1. [Inspect ELF loading and process memory maps on Linux](04g.md)
1. [Trace directory enumeration and path lookup in `ls` · Optional](04h.md)
1. [Build a shell syntax tree from postfix tokens · Optional](04i.md)

**[Final project · Combine shell built-ins, redirection and pipelines in `msh`](04-final.md)**

**Read and investigate** — Trace a pipe in [dash · eval.c][@git-eval-c]. On a local copy of your shell, leave one writer open. Use `strace -f` and the descriptor list to identify which process prevents EOF. Save the repaired case as a timeout test.

<!-- Generated source links · npm run knowledge:sync -->

[@git-eval-c]: https://git.kernel.org/pub/scm/utils/dash/dash.git/tree/src/eval.c
