# Block-based filesystem in a disk image

**Path** — OS and Kernels / Distributed Systems (optional)

**Builds on** — [LRU cache](../03-cache/README.md)

Treat a regular file as a miniature disk. Store names, contents and information about free space so that the files can be found after your program exits.

**Before you start** — Treat the image as ordinary scratch data. Sketch one directory entry, one inode and one data block. For each mutation list which records must agree on reopen.

**First pass** — Reuse [the slot bitmap](../03-cache/03c.md) to mark free blocks in one image file. A writable B-tree and crash recovery can wait.

1. [Identify hard links by walking a directory tree](S01a.md)
1. [Compare buffered file copying with memory-mapped copying](S01b.md)
1. [Implement block I/O on a disk image](S01c.md)
1. [Map directory entries to inodes and data blocks](S01d.md)

**[Final project · Implement file storage and hard links in a disk image](S01-final.md)**

**Read and investigate** — Find a page boundary in [SQLite’s file format][@sqlite-fileformat]. Truncate a disposable copy of your image by one block. Show which consistency check detects the missing data and keep the original intact.

<!-- Generated source links · npm run knowledge:sync -->

[@sqlite-fileformat]: https://www.sqlite.org/fileformat.html
