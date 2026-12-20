# 04 · Unix shell with pipelines and job control

**Path** — Foundation

**Environment** — Linux

**Builds on** — [01](../01-unix-tools/README.md) · [02](../02-text/README.md)

Build a shell that starts programs, redirects input and output and connects processes with pipes. Trace what happens when someone types `ls | wc -l`.

**First pass** — Follow 04a through 04e, inspect a process in 04g and finish the foreground shell. Return to 04f for terminal job control, 04h for filesystem tracing or 04i for syntax trees.

- [04a · Launch and wait for a child process with `fork` and `exec`](04a.md)
- [04b · Redirect file descriptors with `dup2`](04b.md)
- [04c · Connect two child processes with a Unix pipe](04c.md)
- [04d · Parse shell commands, pipelines and redirections](04d.md)
- [04e · Implement shell built-ins for directories and environment variables](04e.md)
- [04f · Implement foreground and background job control · Optional](04f.md)
- [04g · Inspect ELF loading and process memory maps on Linux](04g.md)
- [04h · Trace directory enumeration and path lookup in `ls` · Optional](04h.md)
- [04i · Build a shell syntax tree from postfix tokens · Optional](04i.md)
- **[04 final · Combine shell built-ins, redirection and pipelines in `msh`](04-final.md)**

**Read and investigate** — Trace a pipe in [dash · eval.c](https://git.kernel.org/pub/scm/utils/dash/dash.git/tree/src/eval.c). On a local copy of your shell, leave one writer open. Use `strace -f` and the descriptor list to identify which process prevents EOF. Save the repaired case as a timeout test.
