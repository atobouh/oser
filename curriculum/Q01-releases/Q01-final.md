# Compare Linux kernel releases under a network service workload

**Platform** — ARM64 Linux guests · C, C++ and shell

## Description

Build `qualify baseline candidate`. A small Python or shell program can coordinate runs, preserve command lines and collect summaries. Alternate runs of both kernels using the same service, guest files and workload. Compare correctness, failures, throughput and response times. Report an improvement, regression or inconclusive result. Restore the baseline after a failed trial and verify recovery.

## Expected behavior

A candidate with faster successful responses but missing replies fails the correctness test. Two runs within normal baseline variation can remain inconclusive.

## Concepts to learn

1. **Kernel, configuration and workload identity** <!-- use kernel-configuration-and-workload-identity | regression -->

   The comparison needs the actual booted releases, effective configurations and workload identities, even when the supplied filenames look correct.\
   **Books** — [*Site Reliability Engineering* · Ch. 8 · Hermetic Builds][@sre-release-engineering] · *Systems Performance* · §12.3.5, p. 662\
   **Also** — [Linux Kconfig][@docs-kconfig-language], [uname(2)][@man7-uname-2]

2. **Correctness and performance acceptance criteria** <!-- use correctness-and-performance-acceptance-criteria | measure testing -->

   Separate unsupported tests, boot failures and service errors. A low percentile cannot compensate for discarded failed requests.\
   **Book** — [*The Site Reliability Workbook* · Ch. 16 · Selecting and Evaluating Metrics][@sre-canarying-releases]\
   **Also** — [Linux · kselftest][@docs-kselftest], [HdrHistogram — Coordinated omission][@github-hdrhistogram]

3. **Run-to-run variation and decision uncertainty** <!-- use run-to-run-variation-and-decision | measure -->

   Compare baseline against itself to estimate noise. Reserve a decision for ambiguous runs instead of promoting on insufficient evidence.\
   **Book** — *Systems Performance* · §12.3.9, p. 665 · §2.8.4, p. 76\
   **Also** — [Benchmark guide][@perf]

4. **Rollback verification and failure logs** <!-- use rollback-verification-and-failure-logs | regression -->

   Keep the original failing logs and verify the service contract again after restart, including any required persistent state.\
   **Books** — [*The Site Reliability Workbook* · Ch. 16 · Canary Implementation][@sre-canarying-releases] · [*Site Reliability Engineering* · Ch. 8 · Deployment][@sre-release-engineering]\
   **Also** — [Linux bug reports][@docs-reporting-issues], [fsync(2)][@sync]

<details><summary>Review questions</summary>
<details><summary>If run-to-run noise is larger than the apparent gain, what conclusion is justified?</summary>The evidence is inconclusive. Preserve the runs and investigate variance before accepting a performance claim.</details>
</details>

**Scope** — Use two local kernels and one fixed workload. Keep a small results table with the booted releases, configuration, measurements and recovery outcome. The simple echo service from [the TCP echo exercise](../12-tcp/12b.md) is enough if you adapt the workload to sequential connections.

**Boundary check** — Compare the baseline with itself before testing a candidate. Use that spread to challenge the decision threshold. After rollback verify the actual running version and rerun the correctness check.

<!-- Generated source links · npm run knowledge:sync -->

[@sre-release-engineering]: https://sre.google/sre-book/release-engineering/
[@docs-kconfig-language]: https://docs.kernel.org/kbuild/kconfig-language.html
[@man7-uname-2]: https://man7.org/linux/man-pages/man2/uname.2.html
[@sre-canarying-releases]: https://sre.google/workbook/canarying-releases/
[@docs-kselftest]: https://docs.kernel.org/dev-tools/kselftest.html
[@github-hdrhistogram]: https://github.com/HdrHistogram/HdrHistogram
[@perf]: https://github.com/google/benchmark/blob/main/docs/user_guide.md
[@docs-reporting-issues]: https://docs.kernel.org/admin-guide/reporting-issues.html
[@sync]: https://man7.org/linux/man-pages/man2/fsync.2.html
