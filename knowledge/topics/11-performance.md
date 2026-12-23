# Measurement and diagnosis

## Benchmark design and reproducibility

**Key** measure · **Needs** testing, timers

A comparison needs a correctness check, a representative input, stable units and a recorded environment. Warmup, repetition and varying run order help reveal noise and bias.

**Try it** — Run two versions in alternating order with the same input and observable result. Report the spread as well as the midpoint. State what would make the comparison inconclusive.

**Start with** — [Google Benchmark · User guide][@perf] · Repetitions and optimization barriers

## Sampling and counter deltas

**Key** counters · **Needs** measure, identity · **Part of** measure

A cumulative counter needs two samples of the same entity and an elapsed interval to estimate a rate. Resets, wrap and reused identifiers can invalidate the calculation.

**Try it** — Measure a change from 100 to 160 events in three seconds. Record twenty per second. Change the process identity at the second sample and reject that interval.

**Start with** — [Brendan Gregg · The USE method][@use] · Choose a resource and units

## Latency distributions and missing samples

**Key** latency · **Needs** measure · **Part of** measure

A percentile describes a position in a distribution. Averages can obscure slow requests. Timeouts and omitted requests can bias the set of recorded observations.

**Try it** — Record 98 fast responses, one very slow response and a timeout. Compare the reported tail with and without the timeout count and state how it was handled.

**Start with** — [Prometheus · Histograms and summaries][@hist] · Quantiles and buckets

## Throughput, saturation and waiting

**Key** saturation · **Needs** counters, bounded · **Part of** measure

Throughput counts completed work per unit of time. Saturation appears when demand exceeds available service and work waits or is rejected. Busy time alone cannot identify who is waiting.

**Try it** — Increase offered work while holding service capacity fixed. Record completions, queue depth and rejections. Mark when throughput stops increasing.

**Start with** — [Brendan Gregg · The USE method][@use]

## Tracing and profiling

**Key** tracing · **Needs** measure · **Part of** measure

A trace records selected events. A sampled profile estimates where time went. Correlation requires compatible clocks and identities. Missing events can invalidate a timeline.

**Try it** — Trace one slow request. Separate time blocked, ready and running. Check for dropped records before attributing a gap to the scheduler.

**Start with** — [Linux · ftrace][@trace] · Trace clocks and buffer statistics

## Regression isolation and rollback

**Key** regression · **Needs** measure · **Part of** measure

A regression claim needs a known good version, a reproducible failure and a way back. A noisy test can misclassify a candidate and send a bisection in the wrong direction.

**Try it** — Record a baseline, change one variable and repeat. Restore the baseline and verify the running version and behavior. Label overlapping results uncertain.

**Start with** — [Linux · KUnit][@kunit] · Combine a small functional test with repeated measurements

<!-- Generated source links · npm run knowledge:sync -->

[@perf]: https://github.com/google/benchmark/blob/main/docs/user_guide.md
[@use]: https://www.brendangregg.com/usemethod.html
[@hist]: https://prometheus.io/docs/practices/histograms/
[@trace]: https://docs.kernel.org/trace/ftrace.html
[@kunit]: https://docs.kernel.org/dev-tools/kunit/index.html
