# Open Systems Engineering Roadmap

Start with Unix tools in C, then build a shell, a memory allocator and a TCP server. Read the [study guide](guide.md) or go straight to [the first exercise](01-unix-tools/01a.md).

## Foundation

### C and data structures

- [01 · Unix command-line utilities in C](01-unix-tools/README.md)
- [02 · C byte buffers and text parsing](02-text/README.md)
- [03 · Least recently used (LRU) cache](03-cache/README.md)

### Processes, memory and IPC

- [04 · Unix shell and pipelines](04-shell/README.md)
- [05 · Memory allocators in C](05-allocators/README.md)
- [06 · Virtual memory simulator](06-memory/README.md)
- [07 · Publish-subscribe message broker](07-broker/README.md)

### C++, concurrency and TCP

- [08 · C++ binary record library](08-records/README.md)
- [09 · Parallel file search in C++](09-search/README.md)
- [12 · Multi-client TCP echo server](12-tcp/README.md)

## OS and Kernels

Implement scheduling policies, trace xv6 system calls and build Linux device drivers.

- [10 · CPU scheduling simulator](10-scheduler/README.md)
- [11 · xv6 process monitor](11-xv6/README.md)
- [K01 · Buddy and slab allocator simulator](K01-pages/README.md)
- [S01 · Disk image filesystem](S01-filesystem/README.md)
- [K02 · Linux status character device](K02-module/README.md)
- [K03 · Linux byte queue driver](K03-driver/README.md)
- [K04 · Linux per-CPU statistics patch](K04-kernel/README.md)
- [M01 · macOS virtual memory monitor](M01-darwin/README.md) · Optional
- [Q01 · Linux kernel regression testing](Q01-releases/README.md) · Optional

## Networking

Build network protocols and diagnose why traffic stalls.

- [N01 · Reliable UDP file transfer](N01-udp/README.md)
- [N02 · Offline packet and flow analyzer](N02-packets/README.md)
- [N03 · Event-driven HTTP server](N03-http/README.md)
- [13 · Linux performance monitor](13-monitor/README.md)

## Distributed Systems

Replicate and partition data while preserving consistency across failures.

- [S02 · Journaled key-value store](S02-storage/README.md)
- [D01 · Primary-backup replication](D01-replica/README.md)
- [D02 · Raft key-value store](D02-consensus/README.md)
- [D03 · Sharding and range migration](D03-shards/README.md)
- [D04 · Distributed fault simulation](D04-simulation/README.md)
- [S01 · Disk image filesystem](S01-filesystem/README.md) · Optional

## Systems Performance

Measure how memory access, instruction choice and CPU scheduling affect a workload.

- [10 · CPU scheduling simulator](10-scheduler/README.md)
- [A01 · SIMD word counter optimization](A01-cpu/README.md)
- [13 · Linux performance monitor](13-monitor/README.md)

## Reference

[Books and editions](books.md) · [Techniques](techniques.md) · [Data structures and algorithms](dsa.md)

[OSER](https://oser.cc/) · © 2026 Gabriel Sampson and OSER contributors · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Linked third-party material retains its own terms.
