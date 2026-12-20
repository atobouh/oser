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
| Exercise, concepts, questions and reading | The exercise file, for example [01a](curriculum/01-unix-tools/01a.md) |
| Reference lists | [Books](curriculum/books.md), [techniques](curriculum/techniques.md) and [DSA](curriculum/dsa.md) |
| HTML, styles and automated checks | [Site](site/README.md) |

## Writing for learners

Assume basic programming experience. Explain a term when an exercise first needs it. Describe a concrete program, an observable result and a useful boundary on the work. Leave implementation decisions to the reader.

For example, “Implement the command” leaves output ambiguous. “Print the arguments separated by one space and end with a newline. With no arguments, print just the newline” gives the learner a testable target.

Give the book edition in the index and the chapter or section in the lesson. Link directly to freely readable material. Distinguish standard language behavior from compiler, architecture and operating system conventions. For a review question, test a decision or prediction. Keep it beside the relevant concept and use the existing disclosure format for the answer.

## Changing the sequence

Add a topic to the exercise that first needs it. If it needs independent practice, copy the structure of a nearby exercise, give it a unique code and link it from the project README. List exercises as Markdown bullets in reading order. Keep the integrated final project last.

To move an exercise, reorder the links. To move a project between paths, edit the project links in the curriculum directory. Reference shared work from each path using the same folder. Review the study guide, earlier prerequisites, later exercises and relevant indexes. When removing material, check what still depends on it. Update or redirect old links in [the older URL map](site/legacy.json) when a page code is retired.

Preserve existing codes when rewording titles. The part before the middle dot in a heading such as `# 01a · Write a command` determines its URL. Link to relative Markdown files so links work on GitHub and offline.

## Local checks and licensing

Local previews are optional. See [site instructions](site/README.md). Submit material you have the right to share. Contributions to the curriculum use [CC BY 4.0](LICENSES/CC-BY-4.0.txt). Code and developer documentation use [MIT](LICENSE). Credit adaptations and describe changes.
