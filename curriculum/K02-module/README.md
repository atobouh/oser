# K02 · Linux character device for system status snapshots

**Path** — OS and Kernels

**Environment** — Linux guest\
**Builds on** — [11](../11-xv6/README.md) · [09](../09-search/README.md)

Make a file under `/dev` whose contents come from kernel code you write. An ordinary program can read it like a text file. Each time a program opens it, the device records a fresh snapshot. Start in a disposable Linux virtual machine.

**First pass** — Follow a device read through an operations table before adding multiple writers.

- [K02a · Build, load and unload a Linux kernel module](K02a.md)
- [K02b · Manage dynamically allocated records in a Linux kernel list](K02b.md)
- [K02c · Implement a read-only Linux character device](K02c.md)
- **[K02 final · Expose per-open status snapshots through a Linux device](K02-final.md)**

**Read and investigate** — Follow [Linux · misc_open](https://github.com/torvalds/linux/blob/master/drivers/char/misc.c) to your installed operations table. Record when the meaning of `private_data` changes and check two independent opens.
