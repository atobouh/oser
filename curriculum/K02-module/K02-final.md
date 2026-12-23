# Expose per-open status snapshots through a Linux device

**Platform** — Disposable Linux VM · kernel C and userspace C

## Description

Combine the record list and character device. Whenever a program opens the device, save a sequence number, timestamp and record count for that open file. Write a C program that alternates short reads from two opens and prints both complete reports. Tie the snapshot to `file->private_data` in `.open`, read it through `.read` and release it in `.release`. Duplicate one descriptor and show that its copies share progress. Closing the first copy must leave the other usable.

## Expected behavior

Open A gets sequence 8 and B gets 9. Finishing A after opening B still returns the rest of snapshot 8.

## Concepts to learn

1. **Snapshot consistency at open time** <!-- use snapshot-consistency-at-open-time | device mutex -->

   Save a sequence number, a timestamp and the record count together when opening the file. A monotonic clock measures elapsed time independently of changes to the calendar. Giving the sequence number an atomic increment alone cannot make the entire report consistent.\
   **Books** — *The Linux Programming Interface* · §23.5.1, p. 491 · [*Linux Device Drivers* · §5.7.2][@lwn-ch05]\
   **Also** — [Linux — Timekeeping][@docs-timekeeping], [Linux — Atomic types][@docs-atomic-t]

2. **Device initialization and registration order** <!-- use device-initialization-and-registration-order | module device -->

   Make the interface visible only when its state is usable. Undo acquired resources if registration fails.\
   **Book** — [*Linux Device Drivers* · §2.7.3][@lwn-ch02]\
   **Also** — [Kbuild][@kbuild], [init_module(2)][@man7-init-module-2]

3. **Per-open state and partial reads** <!-- use per-open-state-and-partial-reads | device partial -->

   Keep a snapshot valid across partial reads on one file description while a second open obtains a different record.\
   **Books** — [*Linux Device Drivers* · §§3.5.1–3.5.2][@lwn-ch03] · [*Kernel Module Guide* · §6.2][@sysprog21-lkmpg]\
   **Also** — [open(2)][@open], [Linux · libfs.c][@github-libfs-c]

4. **Module references and device teardown** <!-- use module-references-and-device-teardown | lifetime module -->

   An active operation needs live data and live module code. The module owner reference keeps the code available. The last reference to an open file description determines when its release callback runs. Keep one snapshot per description and unwind a failed open locally. Account for both before permitting ordinary removal.\
   **Books** — *Linux Kernel Development* · Ch. 17, pp. 353–354 · [*Linux Device Drivers* · §14.1.1.3][@lwn-ch14]\
   **Also** — [Linux — Reference counts][@docs-kref], [delete_module(2)][@man7-delete-module-2]

<details><summary>Review questions</summary>
<details><summary>How can two successful short reads form a report that never existed?</summary>Generating fresh values on every read can splice two moments together. Retain one consistent snapshot per open.</details>
</details>

**Scope** — Use a clock that moves forward independently of wall-clock adjustments. Protect concurrent opens. Close both files before normal removal.

**Boundary check** — Open twice and alternate one-byte reads. Each concatenated report must contain one coherent snapshot. Close both and verify ordinary unload releases the registered device.

<!-- Generated source links · npm run knowledge:sync -->

[@lwn-ch05]: https://lwn.net/images/pdf/LDD3/ch05.pdf
[@docs-timekeeping]: https://docs.kernel.org/core-api/timekeeping.html
[@docs-atomic-t]: https://docs.kernel.org/core-api/wrappers/atomic_t.html
[@lwn-ch02]: https://lwn.net/images/pdf/LDD3/ch02.pdf
[@kbuild]: https://docs.kernel.org/kbuild/modules.html
[@man7-init-module-2]: https://man7.org/linux/man-pages/man2/init_module.2.html
[@lwn-ch03]: https://lwn.net/images/pdf/LDD3/ch03.pdf
[@sysprog21-lkmpg]: https://sysprog21.github.io/lkmpg/
[@open]: https://man7.org/linux/man-pages/man2/open.2.html
[@github-libfs-c]: https://github.com/torvalds/linux/blob/master/fs/libfs.c
[@lwn-ch14]: https://lwn.net/images/pdf/LDD3/ch14.pdf
[@docs-kref]: https://docs.kernel.org/core-api/kref.html
[@man7-delete-module-2]: https://man7.org/linux/man-pages/man2/delete_module.2.html
