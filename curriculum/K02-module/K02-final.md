# K02 final · Expose per-open status snapshots through a Linux device

**Platform** — Disposable Linux VM · kernel C and userspace C

## Description

Combine the record list and character device. Whenever a program opens the device, save a sequence number, timestamp and record count for that open file. Write a C program that alternates short reads from two opens and prints both complete reports. Tie the snapshot to `file->private_data` in `.open`, read it through `.read` and release it in `.release`. Duplicate one descriptor and show that its copies share progress. Closing the first copy must leave the other usable.

## Expected behavior

Open A gets sequence 8 and B gets 9. Finishing A after opening B still returns the rest of snapshot 8.

## Concepts to learn

1. **Snapshot consistency at open time**

   Save a sequence number, a timestamp and the record count together when opening the file. A monotonic clock measures elapsed time independently of changes to the calendar. Giving the sequence number an atomic increment alone cannot make the entire report consistent.\
   **Books** — *The Linux Programming Interface* · §23.5.1, p. 491 · [*Linux Device Drivers* · §5.7.2](https://lwn.net/images/pdf/LDD3/ch05.pdf)\
   **Also** — [Linux — Timekeeping](https://docs.kernel.org/core-api/timekeeping.html), [Linux — Atomic types](https://docs.kernel.org/core-api/wrappers/atomic_t.html)

2. **Device initialization and registration order**

   Make the interface visible only when its state is usable. Undo acquired resources if registration fails.\
   **Book** — [*Linux Device Drivers* · §2.7.3](https://lwn.net/images/pdf/LDD3/ch02.pdf)\
   **Also** — [Kbuild](https://docs.kernel.org/kbuild/modules.html), [init_module(2)](https://man7.org/linux/man-pages/man2/init_module.2.html)

3. **Per-open state and partial reads**

   Keep a snapshot valid across partial reads on one file description while a second open obtains a different record.\
   **Books** — [*Linux Device Drivers* · §§3.5.1–3.5.2](https://lwn.net/images/pdf/LDD3/ch03.pdf) · [*Kernel Module Guide* · §6.2](https://sysprog21.github.io/lkmpg/)\
   **Also** — [open(2)](https://man7.org/linux/man-pages/man2/open.2.html), [Linux · libfs.c](https://github.com/torvalds/linux/blob/master/fs/libfs.c)

4. **Module references and device teardown**

   An active operation needs live data and live module code. The module owner reference keeps the code available. The last reference to an open file description determines when its release callback runs. Keep one snapshot per description and unwind a failed open locally. Account for both before permitting ordinary removal.\
   **Books** — *Linux Kernel Development* · Ch. 17, pp. 353–354 · [*Linux Device Drivers* · §14.1.1.3](https://lwn.net/images/pdf/LDD3/ch14.pdf)\
   **Also** — [Linux — Reference counts](https://docs.kernel.org/core-api/kref.html), [delete_module(2)](https://man7.org/linux/man-pages/man2/delete_module.2.html)

**Scope** — Use a clock that moves forward independently of wall-clock adjustments. Protect concurrent opens. Close both files before normal removal.
