# Route local messages by topic and handle slow subscribers

**Platform** — Linux · C17

## Description

Build `broker`. A subscriber asks for messages by topic. A publisher sends a topic and text. Route matching messages over local sockets, limit each waiting queue and let another program read traffic totals from shared memory. Stop cleanly on a signal.

## Expected behavior

Two listeners follow `build` and one follows `music`. Publishing `build done` creates two deliveries. The status program reports one publication and two deliveries.

## Concepts to learn

1. **Subscription lifetime and disconnect cleanup** <!-- use subscription-lifetime-and-disconnect-cleanup | lifetime identity -->

   Tie subscriptions to the current connection and remove them when it closes, including after an unexpected exit.\
   **Book** — *The Linux Programming Interface* · §56.5.5, p. 1159 · §63.2.3, p. 1341\
   **Also** — [unix(7)][@unix], [poll(2)][@poll]

   <details><summary>Review questions</summary>
   <details><summary>A subscriber disconnects. Which references must be removed?</summary>All subscriptions and pending deliveries for that connection.</details>
   <details><summary>What can happen if its number is reused?</summary>A stale subscriber entry could deliver to another client.</details>
   <details><summary>Who releases queued message ownership?</summary>The queue or message owner according to its contract.</details>
   <p><strong>Common misconception</strong> “Closing a descriptor automatically removes application subscriptions.”</p>
   </details>

2. **Topic indexing and subscriber iteration** <!-- use topic-indexing-and-subscriber-iteration | hash -->

   An index maps topic names to subscribers. Updating membership while delivering a message needs an explicit iteration policy.\
   **Book** — *C Interfaces and Implementations* · §8.3, p. 125\
   **Also** — [Open Data Structures — Hash tables][@hash]

   <details><summary>Review questions</summary>
   <details><summary>How can the broker avoid scanning unrelated subscribers?</summary>Index subscribers by topic.</details>
   <details><summary>How many deliveries for three matching subscribers?</summary>Three if all accept the message.</details>
   <details><summary>Why save the next member before removing the current one?</summary>Removal can invalidate the traversal position.</details>
   <p><strong>Common misconception</strong> “A topic hash uniquely determines the exact topic.”</p>
   </details>

3. **Synchronized snapshots of shared counters** <!-- use synchronized-snapshots-of-shared-counters | shared semaphore -->

   Protect a snapshot spanning several counters so another process cannot combine two different updates.\
   **Book** — *The Linux Programming Interface* · §53.3, p. 1094 · §54.3, p. 1112\
   **Also** — [OSTEP — Semaphores][@sema], [shm_overview(7)][@posix]

   <details><summary>Review questions</summary>
   <details><summary>What ensures two related counters describe the same instant?</summary>Take a coordinated snapshot under shared synchronization.</details>
   <details><summary>Where must an interprocess mutex be accessible?</summary>In shared storage with process-shared configuration.</details>
   <details><summary>Why copy before formatting output?</summary>To release synchronization before slow I/O.</details>
   <p><strong>Common misconception</strong> “Two independent atomic loads always form a consistent snapshot.”</p>
   </details>

4. **Broker shutdown and resource cleanup** <!-- use broker-shutdown-and-resource-cleanup | signals fail -->

   Stop accepting new work, handle pending deliveries under a stated policy and unlink resources from ordinary control flow.\
   **Book** — *The Linux Programming Interface* · §21.1.3, p. 428 · §54.4, p. 1114\
   **Also** — [signal(7)][@sig], [signal-safety(7)][@man7-signal-safety-7]

   <details><summary>Review questions</summary>
   <details><summary>How should shutdown begin after a termination signal?</summary>Stop accepting work in the normal event loop.</details>
   <details><summary>What decision is needed for pending messages?</summary>Drain or discard them according to policy.</details>
   <details><summary>Which named resources may require unlinking?</summary>Owned socket paths and shared memory names.</details>
   <p><strong>Common misconception</strong> “A signal handler should tear down every queue.”</p>
   </details>

5. **Slow subscribers and nonblocking backpressure** <!-- use slow-subscribers-and-nonblocking-backpressure | bounded pressure -->

   A blocking write can make every other subscriber wait. On a nonblocking socket, a send that would have to wait returns control to the broker. Keep that message queued and try again when the socket is writable.\
   **Book** — *The Linux Programming Interface* · §5.9, p. 103 · *The Linux Programming Interface* · §63.2.2, p. 1337\
   **Also** — [poll(2)][@poll], [send(2)][@man7-send-2]

   <details><summary>Review questions</summary>
   <details><summary>What protects other subscribers from a stalled reader?</summary>Bound each queue and enforce an overflow policy.</details>
   <details><summary>What does the exercise count on a full queue?</summary>Drops for that subscriber.</details>
   <details><summary>How do you prove fairness?</summary>Keep one subscriber stalled and verify another receives timely messages.</details>
   <p><strong>Common misconception</strong> “Nonblocking writes alone bound application memory.”</p>
   </details>

**Scope** — Use a single broker with a fixed queue per subscriber. When a queue fills, reject further messages for that subscriber and count the drops. Store only the shared counters in shared memory.

**Boundary check** — Pause one subscriber and keep another reading the same topic. Account separately for pending, rejected and delivered messages. Disconnect the slow subscriber, reconnect and check that old deliveries stay gone.

<!-- Generated source links · npm run knowledge:sync -->

[@unix]: https://man7.org/linux/man-pages/man7/unix.7.html
[@poll]: https://man7.org/linux/man-pages/man2/poll.2.html
[@hash]: https://opendatastructures.org/ods-cpp/5_Hash_Tables.html
[@sema]: https://pages.cs.wisc.edu/~remzi/OSTEP/threads-sema.pdf
[@posix]: https://man7.org/linux/man-pages/man7/shm_overview.7.html
[@sig]: https://man7.org/linux/man-pages/man7/signal.7.html
[@man7-signal-safety-7]: https://man7.org/linux/man-pages/man7/signal-safety.7.html
[@man7-send-2]: https://man7.org/linux/man-pages/man2/send.2.html
