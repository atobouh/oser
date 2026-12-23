# Knowledge migration report

This historical comparison records the initial move to shared concepts and citations. Counts, byte sizes and test results describe that snapshot. For current coverage see [the generated report](COVERAGE.md). For ongoing checks see [the authoring guide](AUTHORING.md).

## What changed

- The homepage explains who the roadmap serves, how a project breaks down and where to start. Existing project order, routes, platform labels and task identifiers remain. The local preview opens in the reader, with an editor link on each task.
- Each original lesson keeps its task, example, readings, questions and scope. Short prompts and failure cases add practice in context. Separate topic pages supply reusable explanations and link back to the relevant numbered item. Annotations in Markdown carry the relationship. The registry supplies shared URLs, with local reference definitions for ordinary Markdown readers.
- Beginner preparation and the three sets of language exercises moved from Workshop JavaScript into the same Markdown collection. Their existing addresses work in both views. Five original paths and three original goals keep their task references. The [CS additions](CS-PROJECTS.md) supply three more paths and a fourth goal. The selected route is local to the browser tab. It creates no new identity for an exercise.
- The build produces a single Markdown download and a ZIP with 461 linked Markdown files. The ZIP includes 277 curriculum pages, 180 topics and four goals. Third-party texts and the compiler remain separate.

## What was checked

The original preservation check compared the original Git archive and compiled catalogs with the new build. It resolves the shared source references and removed the new relationship markup, identified preparation and practice prompts, boundary cases and newly added review sections before comparing the original body text. It checks the new homepage separately.

| Evidence | Result |
| --- | --- |
| Original Markdown below the homepage | All 209 bodies retain the original text. Four reference pages also have new table entries or navigation, with every previous line checked in order. This covers 682 applications, 939 question and answer pairs and 1,351 HTTPS citations |
| Homepage and order | The original project lists through the end of the five paths and the closing reference section are intact. The five compiled path definitions also match |
| Workshop material | The language lists match. The old prerequisite and practice text, examples and reading suggestions survive the format change. Original external links still appear |
| Addresses and identity | 222 prior destinations below home have a reader page and a catalog entry. All 185 original task IDs remain at the same routes. With 45 new tasks, the Worker and roadmap now agree on 230 IDs. Each has a built split editor page |
| Graph, source and export checks | The [knowledge tests](../site/knowledge/model.test.mjs) exercise missing and cyclic references, shared citation edits, links in both directions, route changes and the portable downloads |
| Builds and tests | Astro, Svelte and Worker type checks passed. 14 site tests, 8 knowledge tests, 5 local API tests and 29 Workshop tests passed. The Worker bundles were dry runs only |

In the in-app browser I checked the first task at 390 pixels wide, searched for a topic in both interfaces, opened a concept and returned to the same assignment. I followed the network service goal from worker queues into TCP, and switched the scheduling final between OS and Kernels and Systems Performance. Those led to xv6 and SIMD respectively. The original project order remains available.

## Cost and limits

The Workshop catalog now includes the shared references and routes. The original language practice also moved into this file. These figures compare generated files using Node gzip defaults. The earlier catalog excluded the separate language JavaScript. Actual network transfer depends on caching and compression.

| Artifact | File bytes | Gzip bytes |
| --- | ---: | ---: |
| Previous Workshop catalog | 998,995 | 211,877 |
| First knowledge preview  | 1,722,203 | 339,137 |
| With nine additional CS projects | 2,013,342 | 395,194 |
| Reader search index, loaded on demand | 160,107 | 38,030 |
| Optional knowledge export for audits | 417,698 | 98,278 |

The initial migration added about 124 KiB compressed. The three new branches add about 55 KiB more. The reader can open a lesson without fetching the Workshop catalog. Measure cold and offline starts before deciding whether to split that catalog. This work adds no package dependency.

These checks establish preservation and navigation. They cannot show how well a learner understands a concept, whether every external source is current, or whether every native exercise works across all target platforms. Signed-in production accounts were outside this local test. GitHub edit links still target main. Review proposed changes here before any public rollout. See the [remaining coverage questions](SEQUENCE.md#what-the-matrix-still-misses).
