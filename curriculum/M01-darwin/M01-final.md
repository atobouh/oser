# Combine memory sampling, `kqueue` and Dispatch in a macOS monitor

**Platform** — macOS · Xcode · C and Objective-C

## Description

Build a small app that samples its own memory on a timer or on demand. Use the kqueue loop off the main thread and a pipe for control. The main thread handles the display and writes a command byte on a button press. Bound formatting work with Dispatch. Ask the XPC service for summaries and show the most recent accepted result, skipped samples and connection errors.

## Expected behavior

Create and touch a temporary mapping, then release it. Compare the time series with `vmmap` and Instruments. Interrupt the helper and verify the app remains responsive, reports the gap and accepts a later sample.

## Concepts to learn

1. **Virtual memory sample interpretation**

   Stamp samples when collected. Keep the collection time separate from the reply time so a slow helper does not appear to delay the underlying memory change. Identify bookkeeping allocations made by the monitor.\
   **Book** — *Mac OS X Internals* · §§8.4, 8.7\
   **Also** — [Apple · Performance analysis](https://developer.apple.com/documentation/xcode/performance-and-metrics)

2. **Coordinated shutdown across dispatch queues**

   Stop event production before releasing the pipe, account for accepted work and invalidate the connection. Deliver display changes on the main queue and reject results belonging to a previous run.\
   **Book** — *Advanced Mac OS X Programming* · Ch. 22\
   **Also** — [Apple · Dispatch](https://developer.apple.com/documentation/dispatch), [Apple · XPC](https://developer.apple.com/documentation/xpc)

**Scope** — One local process plus its helper. Include [the Mach-O inspection](M01a.md) and [the XNU trace](M01g.md) in the design notes. Explain which message rights from [the Mach messaging exercise](M01b.md) the higher-level service abstracts away.
