# Contribute knowledge

A spelling correction needs one Markdown edit. If a passage applies to one exercise, change that exercise. If a statement should change everywhere, edit the [topic](topics/) once. Keep the existing keys. None of these steps require installing a compiler, accessing accounts or working on the IDE.

## Fix or add a reading

A citation in a mini-project looks like this in Markdown.

```md
[OSTEP · Producer and consumer][@cv#page=6]
```

The identifier after @ names an entry in [sources.md](sources.md). The part after # points to the section or page that the specific reader needs. If the whole document moves, edit the address in the registry once. If only one reference should point at a different section or edition, change the locator or use a different key at that citation. Keep named print books, page numbers and editions in the existing bibliography and lesson text.

Run `npm run knowledge:sync`. It updates the reference definitions at the bottoms of the affected files. These copies let GitHub and plain Markdown tools resolve links without our build. Commit the updated definitions with the registry change. The website always resolves the source from the registry. The checks catch outdated Markdown definitions. For a new document pick a stable short name and add one line using the existing registry format. Search by address first.

Prefer a chapter with a clear experiment before a long standard. Explain which part matters. Check the edition, operating system and relevant language version. Ensure a reader can get started without buying a book.

## Connect an application

The real [bounded queue task](../curriculum/09-search/09e.md) uses its own names, shutdown rules and review questions. A local heading can refer to more than one shared concept.

```md
1. **Mutexes and predicate waits** <!-- use mutexes-and-predicate-waits | wait bounded -->
```

The first key identifies this use within the file. It remains stable when the text changes or the list moves. The keys to the right refer to [shared definitions](topics/07-concurrency.md). The build generates the links in both directions, including the exact list-item anchor. Keep the explanation and a relevant reading below the heading. Use the existing three-space indentation. A heading with a typo in a key fails the build. Add a concrete example, scope and review question to a new exercise using an existing one as a template. List it once in the relevant project README.

## Write a definition

Choose an [area](topics/). Use one paragraph per field with blank lines between them. This example illustrates the shape of an entry. The actual wording lives in the topic file.

```md
## Bounded queues

**Key** bounded · **Needs** queue · **Part of** queue

A full queue forces a decision about the next item.

**Try it** — Offer three items to a queue with room for two. Account for all three.

**Start with** — [OSTEP · Producer and consumer][@cv#page=6]
```

Use a unique lowercase key with optional digits and hyphens. Omit **Needs** for an entry point. Separate several direct prerequisites with a comma and space. Omit **Part of** for a root concept. One browsing parent is enough. Any exercise can use any number of concepts across areas. Do not use a parent as a list of prerequisites. Add at least one example in the roadmap. The [split rule](ARCHITECTURE.md#when-to-split-a-concept) explains when to create a child.

## Propose a path

For a whole specialization, change links in the [directory](../curriculum/README.md). For a career path, copy the format of [the kernel engineer path](goals/memory.md). Name the role, describe the work, state the assumed skills and list existing exercises in the order someone would need them. Small experiments belong in a topic or a mini-project. Put the reason for selecting each exercise after the dash. Link existing files with relative paths. The site takes step titles and IDs from these files. Do not make a copy of an exercise, allocate another workspace or create a separate progress key for a goal.

## Verify a change

```sh
npm run knowledge:sync
npm run knowledge:report
npm run knowledge:test
```

Use Node 24 or later and Python 3, with dependencies installed via `npm ci`. The commands refresh link definitions, build the site, update [the matrix](COVERAGE.md) and check the generated graph. Review that diff. For UI or navigation changes also run `npm run check` and `npm test`. Full Workshop builds additionally need the local compiler assets described in [the lab notes](../lab/README.md).

When a direct prerequisite is introduced too late, first check whether it is actually required. If it is, make the minimum prior idea explicit, give it a test and connect the explanation at the point of use. Avoid adding a tag merely to silence a sequence check. Think through whether an optional step is doing work the main path assumes.

## Optional Workshop tests

For a task that can be checked with one line of input and one line of output, put a section like this after scope in the exercise Markdown. The rows appear in the reader and downloads. They also populate the Workshop Tests tab. [The adder](../curriculum/cpu/adder.md) shows the full format.

```md
## Workshop tests

Read two decimal integers on one line. Print their sum followed by a newline. Exit successfully without writing to standard error.

| Case | Standard input | Expected output |
| --- | --- | --- |
| Zero | `0 0` | `0` |
| Across ten | `8 3` | `11` |
```

Keep the heading, one paragraph and table headers as shown. Use a unique plain name for each case. Put each nonempty input and expected line between single backticks. Avoid pipes, backticks and leading or trailing whitespace inside these cells. The runner supplies one newline on both sides. Match exit status zero and empty standard error. Unix exercises that rely on file fixtures or argument handling still use their own suites.
