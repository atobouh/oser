# Implement file storage and hard links in a disk image

**Platform** — Linux · C17

## Description

Build `imgfs` with format, list, put, get, link and remove commands. Save the directory, inode table, free-space bitmap and data blocks in the image. Open it again for every command. Run the directory operations against the memory implementation first. For the persistent version encode each field with a fixed width and byte order and reject an unknown format version on reopen.

## Expected behavior

Store a file as `a`. Add name `b`, remove `a`, exit and retrieve `b`. Its bytes should match the original.

## Concepts to learn

1. **Superblock and on-disk layout**

   Record the block size, region offsets and format version in a superblock. Specify field widths without relying on C struct padding.\
   **Book** — [*OSTEP* · §§40.2–40.3](https://pages.cs.wisc.edu/~remzi/OSTEP/file-implementation.pdf#page=2)\
   **Also** — [SQLite file format](https://www.sqlite.org/fileformat.html)

2. **Inode and block allocation consistency**

   A live inode must reference only allocated data blocks. Reclaim blocks when the final name disappears in this closed-file model.\
   **Books** — [*xv6* · §10.7, p. 95](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=95) · [*OSTEP* · §40.5](https://pages.cs.wisc.edu/~remzi/OSTEP/file-implementation.pdf#page=10)\
   **Also** — [xv6 · fs.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/fs.c), [Linux — Bitmap operations](https://docs.kernel.org/core-api/kernel-api.html)

3. **Filename, hard link and unlink semantics**

   The directory owns names while inodes own metadata. A hard link should not silently duplicate the data.\
   **Books** — *The Linux Programming Interface* · §§18.1–18.4, p. 339 · [*OSTEP* · §40.4](https://pages.cs.wisc.edu/~remzi/OSTEP/file-implementation.pdf#page=8)\
   **Also** — [Linux — Virtual filesystem](https://docs.kernel.org/filesystems/vfs.html), [link(2)](https://man7.org/linux/man-pages/man2/link.2.html)

4. **Crash consistency during filesystem updates**

   Trace which blocks change during one create or unlink. Identify the interruption points where a future journal would need to protect the update.\
   **Books** — [*xv6* · §§10.4–10.6, p. 92](https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=92) · [*OSTEP* · §42.1](https://pages.cs.wisc.edu/~remzi/OSTEP/file-journaling.pdf#page=2)\
   **Also** — [xv6 · log.c](https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/log.c)

**Scope** — Use one fixed-size image and one flat directory. Compare the recovered file with the original using the two reading methods from [the file copy exercise](S01b.md). Require consistency after a clean close. Mounting and crash recovery can wait.
