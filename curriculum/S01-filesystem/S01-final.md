# Implement file storage and hard links in a disk image

**Platform** — Linux · C17

## Description

Build `imgfs` with format, list, put, get, link and remove commands. Save the directory, inode table, free-space bitmap and data blocks in the image. Open it again for every command. Run the directory operations against the memory implementation first. For the persistent version encode each field with a fixed width and byte order and reject an unknown format version on reopen.

## Expected behavior

Store a file as `a`. Add name `b`, remove `a`, exit and retrieve `b`. Its bytes should match the original.

## Concepts to learn

1. **Superblock and on-disk layout** <!-- use superblock-and-on-disk-layout | blocks -->

   Record the block size, region offsets and format version in a superblock. Specify field widths without relying on C struct padding.\
   **Book** — [*OSTEP* · §§40.2–40.3][@file#page=2]\
   **Also** — [SQLite file format][@sqlite-fileformat]

2. **Inode and block allocation consistency** <!-- use inode-and-block-allocation-consistency | blocks bitmap -->

   A live inode must reference only allocated data blocks. Reclaim blocks when the final name disappears in this closed-file model.\
   **Books** — [*xv6* · §10.7, p. 95][@pdos-book-riscv-rev5#page=95] · [*OSTEP* · §40.5][@file#page=10]\
   **Also** — [xv6 · fs.c][@github-fs-c], [Linux — Bitmap operations][@docs-kernel-api]

3. **Filename, hard link and unlink semantics** <!-- use filename-hard-link-and-unlink-semantics | paths -->

   The directory owns names while inodes own metadata. A hard link should not silently duplicate the data.\
   **Books** — *The Linux Programming Interface* · §§18.1–18.4, p. 339 · [*OSTEP* · §40.4][@file#page=8]\
   **Also** — [Linux — Virtual filesystem][@vfs], [link(2)][@man7-link-2]

4. **Crash consistency during filesystem updates** <!-- use crash-consistency-during-filesystem-updates | log durable -->

   Trace which blocks change during one create or unlink. Identify the interruption points where a future journal would need to protect the update.\
   **Books** — [*xv6* · §§10.4–10.6, p. 92][@pdos-book-riscv-rev5#page=92] · [*OSTEP* · §42.1][@journal#page=2]\
   **Also** — [xv6 · log.c][@github-log-c]

<details><summary>Review questions</summary>
<details><summary>The bitmap marks a referenced block as free. What can the next insertion do?</summary>It can reuse the block and corrupt the original file. Reconcile reachability with allocation before trusting the image.</details>
</details>

**Scope** — Use one fixed-size image and one flat directory. Compare the recovered file with the original using the two reading methods from [the file copy exercise](S01b.md). Require consistency after a clean close. Mounting and crash recovery can wait.

**Boundary check** — Link a file twice, remove one name and reopen the image. Confirm the other name still reaches the same bytes. Remove the last name and compare the free bitmap with a fresh scan of reachable blocks.

<!-- Generated source links · npm run knowledge:sync -->

[@file#page=2]: https://pages.cs.wisc.edu/~remzi/OSTEP/file-implementation.pdf#page=2
[@sqlite-fileformat]: https://www.sqlite.org/fileformat.html
[@pdos-book-riscv-rev5#page=95]: https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=95
[@file#page=10]: https://pages.cs.wisc.edu/~remzi/OSTEP/file-implementation.pdf#page=10
[@github-fs-c]: https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/fs.c
[@docs-kernel-api]: https://docs.kernel.org/core-api/kernel-api.html
[@file#page=8]: https://pages.cs.wisc.edu/~remzi/OSTEP/file-implementation.pdf#page=8
[@vfs]: https://docs.kernel.org/filesystems/vfs.html
[@man7-link-2]: https://man7.org/linux/man-pages/man2/link.2.html
[@pdos-book-riscv-rev5#page=92]: https://pdos.csail.mit.edu/6.828/2025/xv6/book-riscv-rev5.pdf#page=92
[@journal#page=2]: https://pages.cs.wisc.edu/~remzi/OSTEP/file-journaling.pdf#page=2
[@github-log-c]: https://github.com/mit-pdos/xv6-riscv/blob/riscv/kernel/log.c
