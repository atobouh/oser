# Linux process, TCP and scheduler monitor

**Path** — Networking / Systems Performance

**Environment** — Linux\
**Builds on** — [Parallel search](../09-search/README.md) · [TCP server](../12-tcp/README.md)

Build a display for one network service. Compare a program that chooses to stop reading with a program that is ready but waiting for processor time.

**Before you start** — Start with one process identity, two timestamps and one cumulative counter. Confirm the clock and units before correlating samples from different subsystems.

**First pass** — A runnable thread is ready to execute but may be waiting for a CPU. Measure that wait with the TCP service and a saved trace if needed. Use [the NAPI simulation](13d.md) and [the network interrupt exercise](13e.md) for networking or kernel work.

1. [Sample Linux process CPU, memory and context switches](13a.md)
1. [Measure TCP socket queues under receiver load](13b.md)
1. [Trace scheduler wakeups and build a latency histogram](13c.md)
1. [Simulate network receive interrupts and NAPI polling · Optional](13d.md)
1. [Trace Linux network interrupts, softirqs and NAPI · Optional](13e.md)
1. [Compare insertion sort, merge sort and quicksort on scheduler traces](13f.md)

**[Final project · Correlate process samples, TCP queues and scheduler latency](13-final.md)**

**Read and investigate** — Use the stalled connection from [the TCP server](../12-tcp/README.md) or [the HTTP server](../N03-http/README.md). Compare a CPU profile with a scheduler trace. Estimate how much delay a CPU-only profile misses. Provide the raw counts alongside a flame graph if you use one.
