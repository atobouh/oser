# Search files in parallel with a worker pool and bounded queues

**Platform** — macOS or Linux · C++20

## Description

Build `pfind needle file...`. Reuse the owners from [the binary record library](../08-records/README.md) or the file class from [file search](09b.md). Queue owned results so the reporter never reads an expired view. Put filenames into a bounded queue. A fixed group of workers searches files and sends matches to one reporting thread. Print the path, line number and total count. Report failed opens separately.

Try [edit distance](09h.md) as an alternate matcher on short words. For the optional [multi-producer queue comparison](09i.md), exchange work indexes into a stable list of filenames.

Publish a consistent summary of counts at shutdown. Run the same files with one, two and four workers. Check that the matches agree regardless of output order. Repeat each run and report elapsed time and input bytes searched per second.

## Expected behavior

If `a.txt` contains two matches and `b.txt` cannot be opened, print both matches, an error for `b.txt` and a total of 2. Doubling the worker count must preserve that result. A speedup is optional.

**Try first** — Time a fixed batch with a monotonic clock. Record the count before and after the interval. Divide completed searches by elapsed seconds, then compare this with the wait for one result. Keep the inputs, match count and output destination the same across runs.

## Concepts to learn

1. **Queued job ownership and cancellation** <!-- use queued-job-ownership-and-cancellation | shutdown move -->

   A queued file or path must remain valid until its worker finishes, including during early cancellation.\
   **Books** — *C++ Concurrency in Action* · §2.2 · *A Tour of C++* · §6.2, p. 74\
   **Also** — [C++ Core Guidelines][@cpp], [std::optional][@en-cpp-utility-optional]

   <details><summary>Review questions</summary>
   <details><summary>What must a queued path guarantee?</summary>Its bytes stay valid until the worker finishes.</details>
   <details><summary>What should cancellation do with unprocessed jobs?</summary>Release their owned resources under the queue contract.</details>
   <details><summary>Why join before destroying the queue?</summary>A running worker may still access it.</details>
   <p><strong>Common misconception</strong> “A view into a reused input line is safe once enqueued.”</p>
   </details>

2. **Shared work queues and per-worker result queues** <!-- use shared-work-queues-and-per-worker | bounded queue -->

   A shared work queue has several readers. A separate results channel per worker gives each ring exactly one writer and reader.\
   **Book** — *C++ Concurrency in Action* · §4.1.2 · §6.2.2\
   **Also** — [condition_variable::wait][@en-wait], [Linux — Circular buffers][@docs-circular-buffers]

   <details><summary>Review questions</summary>
   <details><summary>When can an SPSC result ring serve several workers safely?</summary>Give each worker its own ring and one reader.</details>
   <details><summary>What synchronization fits a shared job queue?</summary>A mutex and condition variables are a straightforward option.</details>
   <details><summary>What bounds queued result memory?</summary>Limits on queue length and per-result storage.</details>
   <p><strong>Common misconception</strong> “All producers can share one unmodified SPSC ring.”</p>
   </details>

3. **Publishing search results and atomic counts** <!-- use publishing-search-results-and-atomic-counts | publish atomic -->

   Publishing a match with a path and line number requires stronger reasoning than incrementing a scalar counter.\
   **Book** — *C++ Concurrency in Action* · §5.2.5 · §5.3.6\
   **Also** — [C++ fetch_add][@en-fetch-add], [std::memory_order][@en-memory-order]

   <details><summary>Review questions</summary>
   <details><summary>Does incrementing a relaxed counter publish a matching file path?</summary>No, the payload needs its own synchronization.</details>
   <details><summary>How can complete results reach the reporter safely?</summary>Transfer owned records through a synchronized queue.</details>
   <details><summary>When can the final count be checked reliably?</summary>After all work is finished and results are drained.</details>
   <p><strong>Common misconception</strong> “An atomic count automatically protects associated strings.”</p>
   </details>

4. **Queue draining and thread shutdown order** <!-- use queue-draining-and-thread-shutdown-order | shutdown -->

   A reporter that stops draining too soon can leave a worker blocked and the main thread waiting forever.\
   **Book** — *C++ Concurrency in Action* · §2.1.2 · §4.1.1\
   **Also** — [std::jthread][@en-jthread], [OSTEP — Common concurrency problems][@bugs]

   <details><summary>Review questions</summary>
   <details><summary>Why keep the reporter running while workers finish?</summary>Producers can block on a full result queue.</details>
   <details><summary>What tells the reporter no more items will arrive?</summary>Closing the results queue after the last producer finishes.</details>
   <details><summary>When should the reporter exit?</summary>After closure and drainage.</details>
   <p><strong>Common misconception</strong> “Joining all workers before draining results is always safe.”</p>
   </details>

5. **Elapsed time and search throughput** <!-- use elapsed-time-and-search-throughput | timers measure counters -->

   Measure the interval from the first queued file through the last reported result with a steady clock. Divide the bytes searched by that interval to get throughput. A worker waiting on an empty queue is blocked. A runnable worker is ready but may still be waiting for a CPU. Keep the output destination fixed and consider which stage limits the rate.\
   **Book** — *Systems Performance* · §12.3.5, p. 662 · §12.3.9, p. 665\
   **Also** — [C++ steady_clock][@en-steady-clock], [Benchmark guide][@perf]

   <details><summary>Review questions</summary>
   <details><summary>How is search throughput computed?</summary>Bytes processed divided by elapsed time.</details>
   <details><summary>Which clock suits elapsed intervals?</summary>A steady monotonic clock.</details>
   <details><summary>Why compare matches before timing conclusions?</summary>A version skipping work may appear faster.</details>
   <p><strong>Common misconception</strong> “Adding workers guarantees a proportional speedup.”</p>
   </details>

**Scope** — Use literal text and regular files. Start with a protected results queue from [the work queue](09e.md). To use [the atomic ring buffer](09g.md) instead, give each worker its own ring and the reporter sole responsibility for reading those rings. The memory limit must hold even when reporting is slow.

**Boundary check** — Run the same small files with one worker and several workers. Compare sorted matches with the serial result, including duplicates. Stop with one full queue and verify all accepted jobs reach the documented terminal state.

<!-- Generated source links · npm run knowledge:sync -->

[@cpp]: https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines
[@en-cpp-utility-optional]: https://en.cppreference.com/w/cpp/utility/optional
[@en-wait]: https://en.cppreference.com/w/cpp/thread/condition_variable/wait
[@docs-circular-buffers]: https://docs.kernel.org/core-api/circular-buffers.html
[@en-fetch-add]: https://en.cppreference.com/w/cpp/atomic/atomic/fetch_add.html
[@en-memory-order]: https://en.cppreference.com/w/cpp/atomic/memory_order
[@en-jthread]: https://en.cppreference.com/w/cpp/thread/jthread
[@bugs]: https://pages.cs.wisc.edu/~remzi/OSTEP/threads-bugs.pdf
[@en-steady-clock]: https://en.cppreference.com/w/cpp/chrono/steady_clock.html
[@perf]: https://github.com/google/benchmark/blob/main/docs/user_guide.md
