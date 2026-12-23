# IDE migration measurements

Five paired reloads of the same C exercise (`/split/unix/wc/`) in the in-app browser on December 21, 2026. The comparison uses the archived preview at `7943ad8` on port 4331 and the first Astro + Svelte preview at `f44f7c7` on port 4332. These numbers predate account sync and the new notebook and Rust service.

| Median or total per load | Previous preview | Astro + Svelte |
| --- | ---: | ---: |
| Reload to visible active main.c tab | 199 ms | 168 ms |
| Reload to first successful compiler check | 2,071 ms | 2,056 ms |
| Script execution time | 17 ms | 18 ms |
| Requests | 19 | 12 |
| Transferred bytes excluding compiler | 2,004,885 | 488,278 |
| Transferred compiler bytes | 39,868,581 | 33,999,586 |
| Total bytes | 41,873,466 | 34,487,864 |

The tab appeared 16% sooner. The previews used different HTTP servers. Vite compression explains much of the 76% reduction in non-compiler transfer and the 18% reduction overall. The same compiler ran in both previews. There was no clear change in check time or scripting time. The small sample and local network limit what we can conclude about production.

## Repeating the test

Build the two commits in separate worktrees. Open both previews with the same exercise and settings, disable the HTTP cache through the browser debugging protocol, then reload each in turn, alternating which runs first. Time from reload until the main.c button is pressed and visible, then until the first successful check. Sum Network.loadingFinished encodedDataLength by URL and read Performance.getMetrics ScriptDuration for each navigation. The tab timings include automation overhead. Disabling the HTTP cache does not guarantee a cold WebAssembly compilation cache.

| Pair | Old tab / check / script (ms) | New tab / check / script (ms) |
| --- | --- | --- |
| 1 | 246 / 2071 / 20 | 176 / 2077 / 18 |
| 2 | 199 / 1991 / 17 | 157 / 2050 / 16 |
| 3 | 194 / 2084 / 17 | 168 / 2056 / 17 |
| 4 | 222 / 2049 / 17 | 163 / 2039 / 18 |
| 5 | 193 / 2169 / 16 | 170 / 2126 / 18 |

## Same compression, including the new features

For a fairer size comparison, I recorded the resources requested for the same signed-out C exercise in the archived build and the staging candidate (including the new notes editor, sync client and optional Rust service). I fetched the same resource lists from the local servers without compression, then applied Node gzip level 6 to each response body individually. These totals exclude headers and the identical C/C++/Zig compiler. The Rust toolchain and analyzer were absent from both request lists.

| Application response bodies | Archived | Staging candidate | Change |
| --- | ---: | ---: | ---: |
| Uncompressed | 1,998,677 B | 1,899,890 B | −4.9% |
| Same gzip level | 504,837 B | 486,876 B | −3.6% |

The current candidate still makes 12 HTTP requests including the compiler, down from 19. The primary download on a cold C visit remains the compiler at about 34 MB compressed. These size measurements and the earlier timing runs cover signed-out visits. A signed-in visit also retrieves a revision list and any changed account records.
