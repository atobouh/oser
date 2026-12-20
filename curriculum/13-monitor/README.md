# 13 · Linux process, TCP and scheduler monitor

**Path** — Networking / Systems Performance

**Environment** — Linux\
**Builds on** — [09](../09-search/README.md) · [12](../12-tcp/README.md)

Build a display for one network service. Compare a program that chooses to stop reading with a program that is ready but waiting for processor time.

**First pass** — A runnable thread is ready to execute but may be waiting for a CPU. Measure that wait with the TCP service and a saved trace if needed. Use 13d and 13e for networking or kernel work.

- [13a · Sample Linux process CPU, memory and context switches](13a.md)
- [13b · Measure TCP socket queues under receiver load](13b.md)
- [13c · Trace scheduler wakeups and build a latency histogram](13c.md)
- [13d · Simulate network receive interrupts and NAPI polling · Optional](13d.md)
- [13e · Trace Linux network interrupts, softirqs and NAPI · Optional](13e.md)
- [13f · Compare insertion sort, merge sort and quicksort on scheduler traces](13f.md)
- **[13 final · Correlate process samples, TCP queues and scheduler latency](13-final.md)**

**Read and investigate** — Use the stalled connection from 12 or N03. Compare a CPU profile with a scheduler trace. Estimate how much delay a CPU-only profile misses. Provide the raw counts alongside a flame graph if you use one.
