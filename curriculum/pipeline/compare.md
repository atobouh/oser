# Check retirement against a sequential CPU

**Platform** — C17 or C++20 · Workshop or a local compiler

## Description

Run the same image on both CPUs. Advance the sequential reference once per valid retirement. Compare the original PC, instruction, register or memory effect and stop reason. Report the first divergence, elapsed cycles, retired count, stalls and discarded branch fetches.

## Expected behavior

`1007 4003 3403 2500 5410 4409 f000` stores 14 at word 9. Seven retirements, one load stall and no taken branch require ten cycles. `5002 0000 f000` needs five.

## Concepts to learn

1. **Compare at a shared boundary** <!-- use oracle | pipeline testing -->

   The speculative fetch PC can legitimately differ from the next sequential PC. Compare completed events and committed state only. Keep a small window of stage traces around any mismatch.\
   **Read** — [EECS 370 · pipeline simulator testing][@eecs-pipe]

2. **Explain lost cycles** <!-- use account | measure squash forwarding -->

   Count fill and drain, load stalls and taken redirects separately. Divide cycles by retired instructions only when the denominator is positive. This model does not specify a hardware clock period.\
   **Read** — [Brown · pipeline performance and hazards][@brown-pipe]

<details><summary>Review questions</summary>
<details><summary>Why compare against the sequential CPU after each retirement?</summary>A later write can hide an earlier incorrect value in the final register dump.</details>
<details><summary>Does a lower cycle count guarantee lower elapsed time on different hardware?</summary>No. Clock period and work per cycle both matter.</details>
</details>

**Scope** — Share the binary format. Keep separate state transitions for the reference. Use a retirement limit and an independent cycle watchdog for loops.

**Boundary check** — Run `3000 5003 ffff f000` with zeroed memory. The branch waits for r0, skips the invalid word and halts in seven cycles. An invalid word on the taken path must fault instead.

## Workshop tests

Read a terminating image as space-separated hexadecimal words. Print the number of retired instructions and total cycles, separated by one space. For these optional checks, read one line from standard input and print only the expected line with a final newline. Exit successfully with no diagnostic output.

| Case | Standard input | Expected output |
| --- | --- | --- |
| Fill and drain | `f000` | `1 3` |
| No dependency | `1003 1404 f000` | `3 5` |
| Forward twice | `1003 2000 2000 4009 f000` | `5 7` |
| Load stall | `1007 4003 3403 2500 f000` | `5 8` |
| Squash | `5002 ffff f000` | `2 5` |
| Wait and redirect | `3000 5003 ffff f000` | `3 7` |

<!-- Generated source links · npm run knowledge:sync -->

[@eecs-pipe]: https://eecs370.github.io/project_3_spec/
[@brown-pipe]: https://cs.brown.edu/courses/csci1952y/2024/notes/pipelined_cpu.html
