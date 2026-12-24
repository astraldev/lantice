# Checklist

Run this on the whole page before handing it back, not only on the lines you
changed. Report every item with its evidence: the grep and its output, the line,
or the diff hunk. An item that does not apply is reported "not applicable" with
the reason. Never add text so that an item has something to pass.

Each section names the file that holds its rules.

## 1. Greps

Run these first. Each must return nothing outside code fences.

- [ ] Em and en dashes: `—`, `–`.
- [ ] Semicolons: `;`.
- [ ] Every entry in the [banned words](../SKILL.md#banned-words) table.
- [ ] Figurative verbs: buys, unlocks, powers, hands you, reach for, fight.

The greps are one section of this checklist. Reporting the checklist as run when
only the greps ran is the most common failure.

## 2. Structure ([`pages.md`](./pages.md))

- [ ] The page's job is stated in one sentence, and every section serves it.
- [ ] A page that mixed jobs was restructured before any sentence was edited.
- [ ] Headings say what the reader does or sees. Renamed headings had their
      inbound anchor links checked.
- [ ] Sections are ordered by importance to the reader.
- [ ] In a guide: goal, why, numbered steps with code, a check at the end. No
      reference facts inside it.
- [ ] Each numbered step carries code, a decision or a check.

## 3. Cuts ([`pages.md`](./pages.md#cut-what-the-reader-cannot-act-on))

Read every statement, list item, heading and sample, and ask:

- [ ] Does it add a fact beyond its heading, table, sample or neighbour?
- [ ] Would the reader act differently because of it?
- [ ] Is it stated only once on the page?
- [ ] Is it a fact this page owns, not the dependency's?
- [ ] Is a dense paragraph of separate facts split into one fact per item?

A statement that fails one of the first four is deleted.

## 4. Sentences ([`sentences.md`](./sentences.md))

Read each sentence as a reader with no context.

- [ ] Any "what?", "which?", "for what?" or "why?" it raises is answered in that
      sentence or the one before.
- [ ] One idea per sentence. No sentence was shortened by dropping its subject,
      connective or consequence.
- [ ] Every pronoun has one obvious referent.
- [ ] Every condition has the step that sets it up.
- [ ] Sentences side by side share a context.
- [ ] Every change verb answers "by how much, or to what".
- [ ] No bare adjective. An unintroduced product gets one clause saying what it is.
- [ ] Skippable advice states the cost it avoids. A mechanism appears only after
      the instruction, and only where it changes what the reader does.
- [ ] Every "check", "verify" or "test" names the action, where to look, and the
      passing result.
- [ ] No reveal sentence, closing tail, rhetorical hook or announcement sentence.
- [ ] A parameter whose name does not say what it holds is explained or renamed.

## 5. Samples and callouts ([`pages.md`](./pages.md#samples))

- [ ] One example before the API.
- [ ] Every sample is valid for its fence, under about 20 unfolded lines, and
      does not repeat an earlier step.
- [ ] Every name a sample uses is defined in it or in an earlier step.
- [ ] Samples use real components and imports, with no undefined helper.
- [ ] The wrong form is a `// wrong:` comment above the right line.
- [ ] Every code comment names its subject. A reason the reader must act on is
      in the prose or a note.
- [ ] A known limit of a sample is on the page in a note.
- [ ] Every demo shows its section's claim, with one sentence on what the reader
      sees. No demo "proves" anything.
- [ ] Callout kind matches its content. Consecutive callouts stack directly.
- [ ] Table headers explain themselves. Long signatures are in a code block.
- [ ] Links sit on the phrase that needs them.

## 6. Changelog entries ([`changelogs.md`](./changelogs.md))

- [ ] Each entry was checked against the base branch, not the diff surface.
- [ ] One fact per entry, affected API named in the sentence or on its own line.
- [ ] Breaking changes first, then fixes.
- [ ] Technical: fixes open with "Resolved", quote the error, name a regression.
- [ ] User-facing: "improved", never "fixed", and no internals.

## 7. Hand-off ([`SKILL.md`](../SKILL.md#hand-back))

- [ ] Each changed passage was read cold: would a stranger call it an advert or
      generated text?
- [ ] Each correction was applied across the whole page.
- [ ] Wording the user wrote or approved is unchanged.
- [ ] The report says what changed, what was cut, and what is still open.
- [ ] A second reviewer is named, or its absence is stated.
