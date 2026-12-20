# Compare Linux kernel releases under a network service workload

**Platform** — ARM64 Linux guests · C, C++ and shell

## Description

Build `qualify baseline candidate`. A small Python or shell program can coordinate runs, preserve command lines and collect summaries. Alternate runs of both kernels using the same service, guest files and workload. Compare correctness, failures, throughput and response times. Report an improvement, regression or inconclusive result. Restore the baseline after a failed trial and verify recovery.

## Expected behavior

A candidate with faster successful responses but missing replies fails the correctness test. Two runs within normal baseline variation can remain inconclusive.

## Concepts to learn

1. **Kernel, configuration and workload identity**

   The comparison needs the actual booted releases, effective configurations and workload identities, even when the supplied filenames look correct.\
   **Books** — [*Site Reliability Engineering* · Ch. 8 · Hermetic Builds](https://sre.google/sre-book/release-engineering/) · *Systems Performance* · §12.3.5, p. 662\
   **Also** — [Linux Kconfig](https://docs.kernel.org/kbuild/kconfig-language.html), [uname(2)](https://man7.org/linux/man-pages/man2/uname.2.html)

2. **Correctness and performance acceptance criteria**

   Separate unsupported tests, boot failures and service errors. A low percentile cannot compensate for discarded failed requests.\
   **Book** — [*The Site Reliability Workbook* · Ch. 16 · Selecting and Evaluating Metrics](https://sre.google/workbook/canarying-releases/)\
   **Also** — [Linux · kselftest](https://docs.kernel.org/dev-tools/kselftest.html), [HdrHistogram — Coordinated omission](https://github.com/HdrHistogram/HdrHistogram)

3. **Run-to-run variation and decision uncertainty**

   Compare baseline against itself to estimate noise. Reserve a decision for ambiguous runs instead of promoting on insufficient evidence.\
   **Book** — *Systems Performance* · §12.3.9, p. 665 · §2.8.4, p. 76\
   **Also** — [Benchmark guide](https://github.com/google/benchmark/blob/main/docs/user_guide.md)

4. **Rollback verification and failure logs**

   Keep the original failing logs and verify the service contract again after restart, including any required persistent state.\
   **Books** — [*The Site Reliability Workbook* · Ch. 16 · Canary Implementation](https://sre.google/workbook/canarying-releases/) · [*Site Reliability Engineering* · Ch. 8 · Deployment](https://sre.google/sre-book/release-engineering/)\
   **Also** — [Linux bug reports](https://docs.kernel.org/admin-guide/reporting-issues.html), [fsync(2)](https://man7.org/linux/man-pages/man2/fsync.2.html)

**Scope** — Use two local kernels and one fixed workload. Keep a small results table with the booted releases, configuration, measurements and recovery outcome. The simple echo service from [the TCP echo exercise](../12-tcp/12b.md) is enough if you adapt the workload to sequential connections.
