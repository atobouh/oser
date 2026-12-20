# 02 · C library for byte buffers and text parsing

**Path** — Foundation\
**Builds on** — [01](../01-unix-tools/README.md)

Build a command that prints a chosen field from each line. Give it a reusable library for storing bytes, reading long lines and finding fields. The same library can power `grep` from Project 01.

**First pass** — Ship the static library with two clients. Shared linking and CMake can wait.

- [02a · Implement a resizable byte array in C](02a.md)
- [02b · Read arbitrary-length lines with a growable buffer](02b.md)
- [02c · Split delimited text into zero-copy field views](02c.md)
- [02d · Find the most delimiters in a fixed-size sliding window](02d.md)
- [02e · Load a shared library at runtime with `dlopen` · Optional](02e.md)
- **[02 final · Package `libbytes` and link a text-processing client](02-final.md)**

**Read and investigate** — Follow a growth request in [Git’s strbuf](https://github.com/git/git/blob/master/strbuf.c). Predict what happens to the trailing zero. In your own program, force one growth failure and compare the original length and bytes with the result.
