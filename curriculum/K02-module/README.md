# Linux character device for system status snapshots

**Path** — OS and Kernels

**Environment** — Linux guest\
**Builds on** — [xv6](../11-xv6/README.md) · [Parallel search](../09-search/README.md)

Make a file under `/dev` whose contents come from kernel code you write. An ordinary program can read it like a text file. Each time a program opens it, the device records a fresh snapshot. Start in a disposable Linux virtual machine.

**Before you start** — Use a disposable Linux guest with matching build files. Save its kernel release and a recovery snapshot. Write down which objects exist before registration, after open and after the last close.

**First pass** — Follow a device read through an operations table before adding multiple writers.

1. [Build, load and unload a Linux kernel module](K02a.md)
1. [Manage dynamically allocated records in a Linux kernel list](K02b.md)
1. [Implement a read-only Linux character device](K02c.md)

**[Final project · Expose per-open status snapshots through a Linux device](K02-final.md)**

**Read and investigate** — Follow [Linux · misc_open][@github-misc-c] to your installed operations table. Record when the meaning of `private_data` changes and check two independent opens.

<!-- Generated source links · npm run knowledge:sync -->

[@github-misc-c]: https://github.com/torvalds/linux/blob/master/drivers/char/misc.c
