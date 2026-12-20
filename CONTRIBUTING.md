# Contributing to the Open Systems Engineering Roadmap

For a first contribution, try an exercise and report an ambiguous instruction, an inaccessible reference or a test case that changes the expected answer.

- [Issues](https://github.com/sampsn/oser/issues/new/choose) track reproducible bugs and curriculum corrections.
- [Discussions](https://github.com/sampsn/oser/discussions) is the place for study questions, proposals and demos. Include the exercise code and what you tried.
- [Private reporting](SECURITY.md) is available for security and privacy concerns.

## Submit a change

Fork the repository, create a branch from main and open a focused pull request. Describe the learning problem, your change and how you checked it. Keep personal information and deployment credentials out of commits. Follow the [community guidelines](CODE_OF_CONDUCT.md).

Use Node 26 and Python 3.9 or newer. From `website/`, run `npm ci`, then `npm run dev` for the curriculum or `npm run cf:dev` for a local Worker and D1. Run `npm run verify` before submitting. No Cloudflare login is needed. See [development notes](website/README.md).

## Licensing contributions

Submit work you have the right to share. By contributing, you agree to license your code and developer documentation under [MIT](LICENSE) and your original curriculum and knowledge checks under [CC BY 4.0](LICENSES/CC-BY-4.0.txt). Credit any adapted material and describe changes. See [licensing](README.md#licensing).

## Curriculum

Edit [the Markdown roadmap](systems-engineering-roadmap.md). The website, standalone reading index and ZIP are generated from it. Preserve existing anchors and legacy IDs. Use a project, independently testable mini-projects and a final project that combines them. Introduce a concept when it solves a concrete problem. Give the learner a scope boundary and an observable result without writing their solution.

Cite the book edition and verified section when possible. Link only freely readable material. Distinguish portable C, implementation-specific behavior and kernel conventions. Keep debugging, testing and build tools in support of the systems work.

## Knowledge checks

The next content milestone is [specialization coverage](ROADMAP.md). One project is a good PR size. Use [the Unix utilities questions](website/questions/unix-tools.json) as a small example.

1. Create `website/questions/<project-slug>.json`. Use the exercise anchor without its `build-` prefix as the property name. Include every exercise in the project, including optional work and the final project.
2. Supply one entry per concept in lesson order. Match its heading without markup and choose a unique, stable lowercase `key` with hyphens. The site reuses the explanation and reading from that exact concept.
3. Write three to five distinct questions in plain text. Start with a concrete choice between the expected answer and a plausible incorrect alternative. Explain the common misconception. Follow with short prediction, debugging or application questions and expected answers. Verify each answer against the reading.
4. Preserve existing question positions and keys because saved review history uses them. For a replacement that tests a different skill, use a fresh concept key. Check the exercise, reveal each answer, rate a question and inspect Review.

The tests check structure, links, IDs, feedback coverage and scheduling. Human reviewers should also check accuracy, distractors, clarity and whether someone can answer from the assigned material.
