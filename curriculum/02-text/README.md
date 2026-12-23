# C library for byte buffers and text parsing

**Path** — Foundation\
**Builds on** — [Unix tools](../01-unix-tools/README.md)

Build a command that prints a chosen field from each line. Give it a reusable library for storing bytes, reading long lines and finding fields. The same library can power `grep` from [the Unix tools project](../01-unix-tools/README.md).

**Before you start** — Draw a buffer holding three bytes with capacity eight. Mark the initialized range and where a borrowed field begins. Predict what must be recomputed when growth moves the buffer.

**First pass** — Ship the static library with two clients. Shared linking and CMake can wait.

1. [Implement a resizable byte array in C](02a.md)
1. [Read arbitrary-length lines with a growable buffer](02b.md)
1. [Split delimited text into zero-copy field views](02c.md)
1. [Find the most delimiters in a fixed-size sliding window](02d.md)
1. [Load a shared library at runtime with `dlopen` · Optional](02e.md)

**[Final project · Package `libbytes` and link a text-processing client](02-final.md)**

**Read and investigate** — Follow a growth request in [Git’s strbuf][@github-strbuf-c]. Predict what happens to the trailing zero. In your own program, force one growth failure and compare the original length and bytes with the result.

<!-- Generated source links · npm run knowledge:sync -->

[@github-strbuf-c]: https://github.com/git/git/blob/master/strbuf.c
