# Processes, files and IPC

## Library calls and system calls

**Key** syscall · **Needs** functions, fail

A library function can finish in user space or ask the kernel for a service. A system call crosses a privilege boundary and must validate arguments and return a result.

**Try it** — Predict the number of kernel writes for two buffered prints. On a local system trace writes with and without a flush between them.

**Start with** — [MIT · xv6 RISC-V book, rev. 5][@xv6] · Chapter 4

## File descriptors and open files

**Key** fd · **Needs** syscall, streams

A descriptor is a process-local handle. Several handles can refer to the same open file description, including its offset. Closing one releases that reference.

**Try it** — Compare two independent opens with duplicating one descriptor. Read one byte through each handle and explain why the second byte can differ.

**Start with** — [Linux · open(2)][@open] · Open file descriptions

## Short reads and partial writes

**Key** partial · **Needs** fd, bounds · **Part of** fd

A successful transfer reports how many bytes moved. Keep an offset into the remaining range. End of input, retryable interruption and permanent errors need separate decisions.

**Try it** — Script a writer that accepts two bytes, pauses and then accepts three. Check the five-byte output for omissions and duplicates.

**Start with** — [Linux · write(2)][@write] · Return value and interruptions

## Processes, environment and exit

**Key** process · **Needs** terminal, streams

A process has execution state and resources. A shell can start a child with inherited state. A later change to the child’s working directory does not change the parent’s directory.

**Try it** — Print a working directory before, inside and after a subshell that changes directory. Capture the exit status separately.

**Start with** — [OSTEP · Process API][@proc]

## Fork, exec and wait

**Key** spawn · **Needs** process, fd · **Part of** process

Fork creates a child. Successful exec replaces a process image. Wait lets a parent collect termination information. Descriptor inheritance crosses these steps unless explicitly limited.

**Try it** — Draw a parent and one child before and after exec. Label process IDs and inherited descriptors. Repeat the trace for a missing executable.

**Start with** — [OSTEP · Process API][@proc]

## Pipes, blocking and EOF

**Key** pipes · **Needs** fd, process · **Part of** fd

A pipe is a bounded byte stream. Reading an empty pipe can block while a writer remains. End of input follows when buffered data is exhausted and all write ends are closed.

**Try it** — Draw both ends after a fork. Keep an extra write end in the reader, predict the stalled read and identify the close that allows EOF.

**Start with** — [Linux · pipe(7)][@pipe]

## Signals and interruption

**Key** signals · **Needs** process, fail · **Part of** process

Signals notify processes of events and can interrupt a wait. Handlers have a restricted set of safe operations. Keep complex updates in the normal control path.

**Try it** — Trace a stop request arriving just before a wait. Identify how the main loop notices it and which work must stay outside a handler.

**Start with** — [Linux · signal(7)][@sig]

## Sessions and job control

**Key** jobs · **Needs** signals, spawn · **Part of** signals

A job can have several processes sharing a process group. The controlling terminal has one foreground group. Terminal-generated signals are directed according to that relationship.

**Try it** — Launch a small pipeline in a practice shell. Compare process IDs, group IDs and the terminal’s foreground group before and after moving the job.

**Start with** — [Linux · credentials(7)][@term]

## File and anonymous mappings

**Key** mapping · **Needs** address, fd, lifetime · **Part of** address

A mapping associates a range of virtual addresses with backing storage. Its lifetime can exceed that of the descriptor used to create it. Shared and private changes have different visibility.

**Try it** — Map a scratch file, close the descriptor and read within the mapped range. Compare a private edit with a shared one using a second reader.

**Start with** — [Linux · mmap(2)][@map]

## Shared memory

**Key** shared · **Needs** mapping · **Part of** mapping

Several processes can map the same storage at different addresses. Store offsets into that region and define an explicit synchronization rule for publishing data.

**Try it** — Draw two different base addresses for the same region. Locate record two by offset in both processes and explain why an absolute pointer fails.

**Start with** — [Linux · shm_overview(7)][@posix]

## Paths, directories and inodes

**Key** paths · **Needs** fd

A pathname walks directory entries to reach an object. Multiple names can identify one inode. A directory entry, an open reference and the underlying data can have different lifetimes.

**Try it** — Make a second hard link in a scratch directory. Remove one name, then check the other name and a previously opened descriptor.

**Start with** — [Linux · Virtual filesystem][@vfs] · Directory entry cache and inodes

## Authority and confinement

**Key** authority · **Needs** paths · **Part of** paths

A handle gives access to a particular object. A string names a path that can change during lookup. Decide which directory, links and operations are allowed while resolving a request.

**Try it** — Inside an isolated fixture compare a regular file and a link outside the permitted subtree. Require the resolver to refuse the latter under your policy.

**Start with** — [Linux · openat2(2)][@openat] · Linux resolution options

<!-- Generated source links · npm run knowledge:sync -->

[@xv6]: https://pdos.csail.mit.edu/6.1810/2025/xv6/book-riscv-rev5.pdf
[@open]: https://man7.org/linux/man-pages/man2/open.2.html
[@write]: https://man7.org/linux/man-pages/man2/write.2.html
[@proc]: https://pages.cs.wisc.edu/~remzi/OSTEP/cpu-api.pdf
[@pipe]: https://man7.org/linux/man-pages/man7/pipe.7.html
[@sig]: https://man7.org/linux/man-pages/man7/signal.7.html
[@term]: https://man7.org/linux/man-pages/man7/credentials.7.html
[@map]: https://man7.org/linux/man-pages/man2/mmap.2.html
[@posix]: https://man7.org/linux/man-pages/man7/shm_overview.7.html
[@vfs]: https://docs.kernel.org/filesystems/vfs.html
[@openat]: https://man7.org/linux/man-pages/man2/openat2.2.html
