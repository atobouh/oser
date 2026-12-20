# S01 · Block-based filesystem in a disk image

**Path** — OS and Kernels / Distributed Systems (optional)

**Builds on** — [03](../03-cache/README.md)

Treat a regular file as a miniature disk. Store names, contents and information about free space so that the files can be found after your program exits.

**First pass** — Reuse the slot bitmap from 03c to mark free blocks in one image file. A writable B-tree and crash recovery can wait.

- [S01a · Identify hard links by walking a directory tree](S01a.md)
- [S01b · Compare buffered file copying with memory-mapped copying](S01b.md)
- [S01c · Implement block I/O on a disk image](S01c.md)
- [S01d · Map directory entries to inodes and data blocks](S01d.md)
- **[S01 final · Implement file storage and hard links in a disk image](S01-final.md)**

**Read and investigate** — Find a page boundary in [SQLite’s file format](https://www.sqlite.org/fileformat.html). Truncate a disposable copy of your image by one block. Show which consistency check detects the missing data and keep the original intact.
