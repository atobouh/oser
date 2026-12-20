# Open Systems Engineering Roadmap

Start with Unix tools in C, then build a shell, a memory allocator and a TCP server. Read the [study guide](guide.md) or go straight to [the first exercise](01-unix-tools/01a.md).

## Foundation

### C and data structures

- [Unix command-line utilities in C](01-unix-tools/README.md)
- [C byte buffers and text parsing](02-text/README.md)
- [Least recently used (LRU) cache](03-cache/README.md)

### Processes, memory and IPC

- [Unix shell and pipelines](04-shell/README.md)
- [Memory allocators in C](05-allocators/README.md)
- [Virtual memory simulator](06-memory/README.md)
- [Publish-subscribe message broker](07-broker/README.md)

### C++, concurrency and TCP

- [C++ binary record library](08-records/README.md)
- [Parallel file search in C++](09-search/README.md)
- [Multi-client TCP echo server](12-tcp/README.md)

## OS and Kernels

Implement scheduling policies, trace xv6 system calls and build Linux device drivers.

- [CPU scheduling simulator](10-scheduler/README.md)
- [xv6 process monitor](11-xv6/README.md)
- [Buddy and slab allocator simulator](K01-pages/README.md)
- [Disk image filesystem](S01-filesystem/README.md)
- [Linux status character device](K02-module/README.md)
- [Linux byte queue driver](K03-driver/README.md)
- [Linux per-CPU statistics patch](K04-kernel/README.md)
- [macOS virtual memory monitor](M01-darwin/README.md) · Optional
- [Linux kernel regression testing](Q01-releases/README.md) · Optional

## Networking

Build network protocols and diagnose why traffic stalls.

- [Reliable UDP file transfer](N01-udp/README.md)
- [Offline packet and flow analyzer](N02-packets/README.md)
- [Event-driven HTTP server](N03-http/README.md)
- [Linux performance monitor](13-monitor/README.md)

## Distributed Systems

Replicate and partition data while preserving consistency across failures.

- [Journaled key-value store](S02-storage/README.md)
- [Primary-backup replication](D01-replica/README.md)
- [Raft key-value store](D02-consensus/README.md)
- [Sharding and range migration](D03-shards/README.md)
- [Distributed fault simulation](D04-simulation/README.md)
- [Disk image filesystem](S01-filesystem/README.md) · Optional

## Systems Performance

Measure how memory access, instruction choice and CPU scheduling affect a workload.

- [CPU scheduling simulator](10-scheduler/README.md)
- [SIMD word counter optimization](A01-cpu/README.md)
- [Linux performance monitor](13-monitor/README.md)

## Reference

[Books and editions](books.md) · [Techniques](techniques.md) · [Data structures and algorithms](dsa.md)

[OSER](https://oser.cc/) · © 2026 Gabriel Sampson and OSER contributors · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Linked third-party material retains its own terms.
