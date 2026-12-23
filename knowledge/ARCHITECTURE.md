# How OSER organizes knowledge

**What should I learn next, why, and where can I use it?** A reader who knows loops and functions should be able to answer that question for one small program today. A reader building a kernel should be able to trace a missing prerequisite without repeating a whole course.

## One home for each fact

| Item | Identity and home | What belongs here |
| --- | --- | --- |
| Area | File under [topics](topics/) | A shelf for browsing related questions. Order within a file is editorial |
| Concept | Permanent descriptive key in that file | A transferable idea, one thing to try with an observable result, first reading and prior concepts |
| Application | Stable local key within a mini-project | The particular constraint, instructions, detailed sources, misconceptions and questions in that setting. One application may use several concepts |
| Source | Stable key in [sources](sources.md) | One HTTPS document. Section and page locators, reading order and advice about what to look for stay at the point of use |
| Mini-project | One lesson Markdown file, existing workspace ID and route | A useful change to a program, example, scope, required environment and applications. Position is a display number |
| Project | One project README | Final artifact, motivation, suggested preparation, first pass, ordered mini-project references, integration test |
| Path | Section of [the roadmap](../curriculum/README.md) | A suggested sequence of project references. A project can appear more than once |
| Goal | File under [goals](goals/) | Assumed background, outcome and a subset of existing steps in a useful order, with a reason for each |
| Learner work | Existing Workshop stores, keyed independently of path | Code, notes, completion and discussions stay attached to a task. Looking up a topic conveys no mastery |

Relationships have different meanings. **Needs** means the reader needs that idea to explain or try this concept. List the closest dependencies. A missed prerequisite can be studied on its own. **Part of** is a browsing relationship. A parent can introduce a family in plain terms without requiring mastery of every child. Both graphs are separately acyclic. **Uses** links local applications to concepts. The inverse links, project membership, appearances in paths and later practice are derived. **Builds on** in a project overview summarizes helpful preparation. It does not force every item in a preceding project. Order is a recommendation. No edge locks content.

## When to split a concept

Start with a small question and a way to check the answer. Give an idea a key when it has a separately testable prediction **and** either its own prerequisites, a second independent use, or value as an entry point to a deeper subject. A single use can justify a key if it meets that test. Prefer the smallest useful explanation over an arbitrary word count or maximum depth. Keep an example, spelling, platform switch or local policy inside its application. Extract a new child when readers need to follow that idea elsewhere. Do not add empty headings just to fill a taxonomy.

- A pointer can designate an object. Deciding whether the object is still alive and deciding whether an offset is in range require different evidence. Lifetime and bounds deserve separate destinations. The variable name in one command does not.
- A queue describes order. A bounded queue adds an admission decision. Backpressure describes slowing the producer. A full queue might instead reject work. Waiting on a predicate, pausing a socket and dropping a delivery are different policies. A TCP watermark belongs to the connection using it.
- A page about CPU scheduling can mention a named kernel policy and link the kernel documentation. Split the policy out when there is a standalone calculation or comparison worth revisiting. Grouping it with CPU scheduling creates no prerequisite for writing a command.

## What counts as coverage

Begin with capabilities and sources before counting existing headings. Keep a topic when it helps reason about representation, resources, execution, boundaries, failures or performance. Include enough CS and language material to make those predictions possible. General mathematics, tooling trivia and career checklists need a concrete use to enter the recommended sequence. Keep optional depth findable. A new language can demonstrate a familiar concept with a different constraint.

1. **Recognize** — explain a mechanism and predict a tiny result. Link a readable introduction or a precise section.
2. **Apply** — make a change, test a boundary and explain a failure. Keep a way to run it with local tools.
3. **Transfer** — in another program or environment, use that explanation to choose between alternatives and show evidence. A second mention alone proves nothing.
4. **Investigate** — consult a primary reference, measure or reproduce, and identify where the model stops working. Reserve deeper detours for people who need them.

Review the final artifact backward. Look for a prerequisite introduced after use, a missing transition, repetition with no new decision, a hidden platform assumption and a failure a happy-path example cannot expose. Keep the smallest intervention that changes what the reader can do. Treat both source selection and sequencing as proposals. A count of references measures discoverability. Only a learner can show that they understand.

## Boundaries

Plain Markdown is the source of truth. A small build step resolves keys and checks links. Astro produces static reader pages and exports. Workshop consumes the same content alongside its learning tools. No database, live dependency on the compiler, account, completion gate or third-party embed is necessary to read. Published URLs, discussion IDs, personal work and old downloads must survive an editorial change. Preserve originals in version control and compare the generated material with a clean build before adopting a migration.
