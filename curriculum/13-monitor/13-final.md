# Correlate process samples, TCP queues and scheduler latency

**Platform** — Linux · C++20 and Linux tracing

## Description

Build `syswatch PID`. Combine process samples, socket queues and a live or recorded distribution of scheduler delays. Compare a sleeping receiver with one waiting for processor time. For the optional networking extension, add a replay mode for the simulated bursts from [the NAPI simulation](13d.md) so you can compare the shape of a burst with the measurements. Include the [network interrupt summary](13e.md) beside the simulated counts when available. Mark simulated and measured intervals separately.

Use [trace sorting](13f.md) to prepare a saved two-CPU trace. Verify that both the ordered trace and a stable merge give the same paired-event counts.

## Expected behavior

In a captured interval with unread bytes and long wake-to-run delays, show both signals with their timestamps. Mark missing measurements explicitly.

## Concepts to learn

1. **Process CPU usage and system resource pressure**

   A task's CPU percentage and host-wide resource pressure answer different questions. Use pressure data where the guest exposes it.\
   **Book** — *Systems Performance* · §4.3.1, p. 140 · §2.5.9, p. 47\
   **Also** — [Linux — procfs](https://docs.kernel.org/filesystems/proc.html), [Linux — Pressure stall information](https://docs.kernel.org/accounting/psi.html)

2. **Timestamp correlation across data sources**

   Join only observations with compatible timestamps and thread identities. Mark missing or dropped events explicitly.\
   **Book** — *Systems Performance* · §14.4.3, p. 716 · §2.10.4, p. 83\
   **Also** — [Event tracing](https://docs.kernel.org/trace/events.html), [Linux — ftrace](https://docs.kernel.org/trace/ftrace.html)

3. **Application and kernel queueing delays**

   Separate application state from TCP queueing and possible batching below the socket layer.\
   **Book** — *Systems Performance* · §10.3.6, p. 507 · §10.6.1, p. 534\
   **Also** — [ss(8)](https://man7.org/linux/man-pages/man8/ss.8.html), [Linux — NAPI](https://docs.kernel.org/networking/napi.html)

4. **CPU profiling and off-CPU tracing**

   Use one targeted perf sample or an off-CPU trace to investigate a surprising observation. The monitor itself should work with ordinary procfs counters.\
   **Book** — *Systems Performance* · §§5.4.1–5.4.2, p. 187\
   **Also** — [Brendan Gregg — perf examples](https://www.brendangregg.com/perf.html), [Brendan Gregg — Off-CPU analysis](https://www.brendangregg.com/FlameGraphs/offcpuflamegraphs.html)

**Scope** — One Linux guest. If you add replay, label its data as simulated. Show missing data explicitly. Aggregate samples cannot establish exact delays for individual requests.
