# Pages

Rules for docs, guides, READMEs, reference pages and dev notes. Sentence rules
are in [`sentences.md`](./sentences.md).

## Structure the page

- **One page, one job.** Name it, then outline sections by what the reader does
  or sees, not by bare nouns. Keep API and concepts in separate sections even
  before a page split is approved.
- **Guides are procedures. Reference is facts.** Where a project separates them,
  a guide opens with what the reader builds and why, then numbered steps written
  as instructions ("Add `role="list"` to `<VirtualGrid>`."), each with its code,
  and ends with how to check it works. A table of roles or a list of API facts
  inside a guide moves to Reference.
- **A step earns its number.** A step that carries code, a decision or a check
  stays numbered. A run of menu clicks with none of those collapses to one path:
  "Settings → Deployment → Branch settings".
- **Most important first.** Order sections by how much they matter to the
  reader. A one-line setting that saves the most work goes first, even if it is
  the simplest.
- **Headings say what the section covers.** Rename a heading only after grepping
  for inbound links to its anchor.

## Who the page talks to

- **Guides, tutorials and READMEs instruct.** They address the reader as "you"
  and use imperative steps.
- **Reference pages, dev notes, changelogs and PR descriptions describe the
  artifact.** Body copy is third person and declarative. Headers may be
  imperative.
  - "Preferred over X", not "use this instead of X".
  - "For Y cases", not "reach for this when Y".
- **No narrator words anywhere:** "reach for", "we", "please", "if you're...",
  "action item:".
- **No bold-title framing on bullets** in published prose.

## Cut what the reader cannot act on

- A fact that changes no decision is deleted, not reworded. A bundler detail on
  a usage page is the common case.
- A fact already stated on the page is not repeated, in any section, including
  the returns table.
- A fact about a dependency that this page does not own points at the
  dependency's docs.
- A list of per-API details where most items say "same as the rule" collapses to
  the exceptions.
- Do not document sections the codebase does not have, such as a Testing section
  where no tests are committed.

## Ground every claim in source

- Read the implementation and its consumers for every claim about an API, one
  symbol at a time. Never infer from a name.
- Describe behaviour, not intent. "Fired by `applyFilters`. Existing callers
  pass `() => {}`.", not "used to refetch the page's data".
- Add a warning only where the source enforces the constraint.
- When one wrong claim is caught, audit the whole page line by line against
  source before asking for review again.
- Retrieve API definitions from canonical docs. Never write them from memory.

## Samples

- **One example before the API.** Extra examples are cut or demoted, not kept
  for variety.
- **Valid for its fence.** Markup in a `vue` fence sits inside `<template>`, and
  script inside `<script setup>`, or the highlighter breaks.
- **Short.** Past about 20 visible lines, fold the parts that are not the point.
  In a guide, show only what the step adds. A long runnable example is linked,
  not pasted.
- **Every name is defined.** `grid.value.measurement` means nothing until the
  sample shows `const grid = useTemplateRef("grid")` and `ref="grid"`. A name
  defined in an earlier step of the same guide counts.
- **Real, not runnable.** A real component, real imports, no undefined helper
  like `log`. Unrelated setup may be elided.
- **Wrong form as a comment above the right line:**
  `// wrong: onComplete: props.onDone` above `onComplete: () => props.onDone()`.
- **A code comment names what it is about.** "// created once and reused" left
  the reader asking what is created once.
- **A reason the reader must act on is in the prose**, not only in a code
  comment. Put it in the line of why, or in a note under the sample.
- **A known limit of a sample** (a case where it is wrong) is on the page in a
  note, not only in the review.

## Demos

- A demo shows its own section's claim, not the dependency's feature.
- One sentence says what the reader sees: "In the demo, the popover keeps
  following the item."
- Never write that a demo "proves" something.

## Notes and callouts

- The instruction and its one line of why stay inline. A caveat, a side fact or
  mechanism beyond that line goes into the project's note component.
- Pick the kind by content: a pointer or advice is a tip, a fact about something
  that throws or breaks is a warning.
- Consecutive callouts stack directly, with no paragraph between them.

## Tables, links and signatures

- Table headers name what the column answers. "Fits the grid's DOM" needed a
  question to decode.
- Long type signatures go in a code block under a heading, then a field list,
  not in a field header.
- A link sits on the phrase that needs it: "Use the helper for data in memory,
  or [write your own provider for an API](#write-your-own)".
- Never describe a table in prose. The headers already say it.

## Sources and citations

- Add a source only where the page makes that claim and the source supports it.
  Never add one to reach a count.
- Name the author as the subject with an active verb, tied to what they built or
  tested. No end-of-sentence parenthetical, no "recent assessments echo this".
- Drop a weak citation rather than force it.
