# Maintaining OSER

[Architecture](architecture.md) · [Contributor guide](../CONTRIBUTING.md) · [Runtime preparation](../lab/README.md) · [Security reports](../SECURITY.md)

## Reviewing a pull request

- For a lesson change, read the task, run the smallest example and check its result against the named language or platform. Inspect a citation in context and check the answer explanations. Watch for changes to exercise identity, ordering and prerequisites.
- For a UI change, try both a phone and a wide screen. On a fresh visit the introduction should be visible above the project list. Open an exercise, move to another exercise and return through history. Verify keyboard access, the theme switch and links between Docs and Workshop.
- For persistence changes, use local accounts and synthetic data. Verify anonymous isolation, two independent sessions, offline retries, conflict choices and logout. Keep PDFs, credentials and real learner data out of fixtures and logs.
- For a compiler change, review the matching bridge and WebAssembly together. Retest Firefox with a cold browser, all four languages, man pages, completion, debugging and exercise tests. Preserve third-party attribution.

### Check a clean checkout

```sh
npm ci --ignore-scripts
npm run check
npm test
npm run test:workshop
npm audit
```

The first three checks cover types, the Directory, Markdown links and exports, the knowledge graph and the API running with local D1. The Workshop suite builds the editor and docs without downloading a compiler. For a full integration run, build the [public preview](../lab/README.md) and run `npm run test:lab`. Builds share `dist/`, so run them sequentially.

## Releasing

Pushing to `main` runs CI and builds the fallback Pages site. The public Workshop and API run on a Worker and have a separate release step. Publishing the repository alone does not update the Workshop.

1. Build with the [reviewed runtime](../lab/README.md#prepare-the-pinned-workshop-compiler). The public preview can reuse the published runtime when those bytes have not changed. Keep the pinned hashes in [core.mjs](../lab/core.mjs) and [runtime.json](../lab/runtime.json) in sync with any release that replaces those files.
2. Follow the [staging procedure](../lab/README.md#staging-and-account-sync). Record the previous deployment version, verify the target D1 database and check pending migrations. Credentials and databases are separate for each environment.
3. Check the staged homepage, a discussion, a real compile, account sync, Daily Review, the PDF reader, downloads and a legacy bookmark. Verify response headers, including isolation and content encodings. Use test accounts and delete them afterwards.
4. Promote the same build using the [production procedure](../lab/README.md#production-release). Keep the previous assets, route configuration, Worker version and D1 recovery bookmark together in private storage. Recheck the public URLs after propagation.

The small [HTTPS redirect Worker](../worker/https.mjs) has [its own configuration](../worker/wrangler.https.jsonc). It only handles `http://oser.cc/*`. Check that HTTP requests preserve the path and query over HTTPS. The standalone compiler subdomain has a separate deployment and is outside this release.

## Traffic and abuse

Static reading pages, scripts and images are served from Cloudflare assets. Program execution runs on the visitor’s computer. The API and large compiler downloads use Worker code. Review the live request volume, error rates, D1 latency, rows read and written, and service quotas before a traffic event. A passing local test does not establish production capacity.

[Worker bindings](../worker/wrangler.jsonc) separate account attempts, registration, reads, writes, sync and compiler traffic. Keep distinct namespaces for staging and production. A shared network can represent a classroom. Watch for legitimate 429 responses before reducing IP allowances. [Cloudflare rate limits](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/) operate per location and are approximate. The browser honors sync backoff and keeps pending edits locally.

Review firewall, bot and crawler controls separately in the zone dashboard. Keep the scope on `oser.cc`. Check that API calls and WASM downloads receive their expected content types. A challenge page in those responses breaks the app. The [crawler policy](../public/robots.txt) signals preferences to compliant bots. It cannot enforce request limits.

## Referral traffic

In Cloudflare Web Analytics, open **oser.cc → Visits**. Set **Host** to **equals** `oser.cc` to leave out the standalone compiler. Keep **Exclude bots** on and choose a time range. Under **Visits by source**, look at **Referers**. To see Hacker News alone, add a **Referer** filter for `news.ycombinator.com`. Browsers can omit the referrer or block analytics, so these figures only cover recorded visits. Server requests include assets and automated traffic.

Cloudflare injects its [analytics beacon](https://developers.cloudflare.com/web-analytics/data-metrics/data-origin-and-collection/) into production HTML. Keep the production-only script allowance in [the release script](../lab/stage.mjs). After a release, follow a link from the GitHub README in a fresh browser session. Check that one beacon script loads and a POST to `/cdn-cgi/rum` succeeds on the same host. Check Web Analytics for the GitHub referral after processing. Avoid adding a second script to the app.

[Moderation](../site/README.md#moderation) covers report handling. Keep reports and account identifiers private. For a service incident, record the time, release version and affected feature, then verify recovery with a synthetic account.
