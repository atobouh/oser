# Contributing to OSER

Try an exercise and tell us where you got stuck. A precise correction to one sentence is a useful contribution.

## Edit a lesson

1. Select **Edit this page** below the lesson. On GitHub, edit the Markdown and use **Preview** to read it.
2. Describe what changed and why. Submit a pull request from your fork or branch. GitHub runs the checks automatically.
3. For a technical correction, give a small example or cite a specific reference. Keep complete project solutions out of the lesson.

You can also [file an issue](https://github.com/sampsn/oser/issues/new/choose) or [discuss a larger change](https://github.com/sampsn/oser/discussions). For sensitive reports use [private reporting](SECURITY.md).

## Where to edit

| Change | Source |
| --- | --- |
| Foundation and specialization membership and order | [Curriculum directory](curriculum/README.md) |
| Setup, prerequisites and learning path | [Study guide](curriculum/guide.md) |
| Project goal, prerequisites and exercise order | The project README, for example [Unix tools](curriculum/01-unix-tools/README.md) |
| Exercise, concepts, questions and reading | The exercise file, for example [the echo exercise](curriculum/01-unix-tools/01a.md) |
| Reference lists | [Books](curriculum/books.md), [techniques](curriculum/techniques.md) and [DSA](curriculum/dsa.md) |
| HTML, styles and automated checks | [Site](site/README.md) |

## Writing for learners

Assume basic programming experience. Explain a term when an exercise first needs it. Describe a concrete program, an observable result and a useful boundary on the work. Leave implementation decisions to the reader.

For example, “Implement the command” leaves output ambiguous. “Print the arguments separated by one space and end with a newline. With no arguments, print just the newline” gives the learner a testable target.

Give the book edition in the index and the chapter or section in the lesson. Link directly to freely readable material. Distinguish standard language behavior from compiler, architecture and operating system conventions. For a review question, test a decision or prediction. Keep it beside the relevant concept and use the existing disclosure format for the answer.

## Changing the sequence

Use descriptive lowercase folder and file names with hyphens. For example, a new project in `curriculum/dns/` would have a `README.md` at `/dns/` and an exercise named `resolver.md` at `/dns/resolver/`. Write plain titles. Keep file names stable when changing a title.

Link the project from [the roadmap](curriculum/README.md) in reading order. A shared project can appear in several paths. In its README, put each exercise on its own line starting with `1. `. Markdown and the site number them automatically. Leave a blank line before the separate final project.

```md
1. [Parse a query](query.md)
1. [Resolve a name](resolver.md)

**[Final project · Build a caching resolver](cache.md)**
```

Move links to change the order. Review prerequisites, study paths and indexes when adding material. In the DSA and techniques indexes use link text such as `DNS · resolve a name`. The website displays the current exercise number next to the project name. Use relative Markdown links throughout so the material works on GitHub and offline.

## Local checks and licensing

Local previews are optional. See [site instructions](site/README.md). Submit material you have the right to share. Contributions to the curriculum use [CC BY 4.0](LICENSES/CC-BY-4.0.txt). Code and developer documentation use [MIT](LICENSE). Credit adaptations and describe changes.
