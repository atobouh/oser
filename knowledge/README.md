# OSER knowledge base

[Edit a concept or source](AUTHORING.md) · [Browse the topics](topics/) · [Open the concept index](https://oser.cc/topics/)

Start with the [curriculum](../curriculum/README.md) when changing what a learner builds. Change the knowledge base when the same explanation, source or prerequisite should update in several places.

| File | What it owns |
| --- | --- |
| [Topic files](topics/) | Shared definitions, small experiments and prerequisite relationships |
| [Source registry](sources.md) | Stable names and URLs for readings reused in exercises |
| [Career paths](goals/) | Ordered selections of existing projects and exercises |
| [Coverage report](COVERAGE.md) | Generated list of applications and gaps across the roadmap |

## A small edit

To fix a broken reading, find its key in [sources.md](sources.md), verify the replacement and update that entry. Run `npm run knowledge:sync` and inspect the Markdown changes. To update which exercises use a concept, follow the [authoring examples](AUTHORING.md), regenerate coverage with `npm run knowledge:report` and run `npm run knowledge:test`.

Preserve existing concept identifiers. Exercise authors explain a particular use in context, while the shared definition stays in its topic file. The [published knowledge data](https://oser.cc/knowledge.json) exposes the relationships used by the site.

## Editorial decisions

Read [how OSER organizes knowledge](ARCHITECTURE.md) for ownership, depth and splitting rules. [Research](RESEARCH.md), [project reviews](REVIEW.md), [sequencing](SEQUENCE.md) and [the additional CS projects](CS-PROJECTS.md) record the reasoning behind the current order. [The migration report](MIGRATION.md) describes the initial conversion and its limitations.
