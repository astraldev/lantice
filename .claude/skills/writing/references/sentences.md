# Sentences

Rules for each sentence that stays on the page. The banned words and the
punctuation rule are in [`SKILL.md`](../SKILL.md#banned-words).

## Make each sentence followable

- **One idea per sentence.** Split at the second "and". About 25 words is the
  ceiling, not a target. Never drop the subject, the connective or the
  consequence to get under it.

  Short and hard to follow: "The grid does not catch a rejected promise, and
  page loading stops after one."

  Longer and clear: "The virtual grid does not handle a rejected promise. If
  your provider throws or rejects, the grid stops loading pages."

- **Name what every word points at.** Readers asked "matches what?", "write one
  what?", "keep which items?". Each was a noun or condition the sentence never
  named. Write "the item whose index equals `focusedIndex`", not "the matching
  item".
- **Resolve every pronoun.** Each "it", "this" and "the same" has one obvious
  referent in the same sentence or the one before. If it needs resolving, name
  the thing.
- **Set up every condition.** A step that starts "On an arrow key" needs the
  earlier step that listens for keys.
- **Keep one context per paragraph.** "The grid does not handle keys. A roving
  tabindex works with virtualized items." puts two contexts side by side. Give
  the second its own paragraph, note or step, or cut it.
- **State the consequence in the reader's terms.** "The grid sets its own
  height, and the page scrolls instead of the grid" beats "which overrides
  yours". The reader recognises the symptom they will see.
- **Name the actor and the value.** "The panel grows 80px" beats "the container
  expands to fit". A change verb that cannot answer "by how much, or to what" is
  unfinished.
- **No bare adjective.** "Fast", "free" or "safe" says for what, with what, or
  compared to what. A product the page has not introduced gets one clause saying
  what it is.
- **Every "check", "verify" or "test" names the action, where to look, and the
  result that passes.**
- **Name positions and things, not directions.** "The tab above", "as above" and
  "the other two" make the reader hunt.

## Order the parts

- **A task: instruction first**, then the sample, then one line of why.
- **A concept: example first**, then the general rule it shows.
- **A mechanism comes after the instruction, and only when the reader needs it.**
  - It changes nothing the reader does: leave it out.
  - The instruction makes no sense without it: state it in plain words in the
    one line of why. "Reading a position right after changing a style makes the
    browser recompute the layout on the spot. Read every position first, then
    write every style."
  - It is a side detail or a caveat: put it in a note.
- **Advice the reader could skip states the cost it avoids.** This covers
  performance, ordering and correctness advice, where the code works either way.
  "Use a writable object" needs its reason: the handler runs on every scroll
  event, and a new object per event is garbage the browser collects while the
  user scrolls. An instruction that is the only way to do the task needs no cost.
- **A rule gets its reason in one line.** "Always use template refs" alone
  transfers nothing.

## Shapes that read as generated

| Shape | Example | Fix |
| --- | --- | --- |
| Reveal sentence | "X is what turns Y into Z" | state the fact plainly |
| Closing tail | a last line that restates the section or congratulates the reader | end on the last real point |
| Figurative verb | buys, unlocks, powers, hands you, reach for, fight, live on | say what to do or what happens |
| Rhetorical hook | an opening negation, italics for drama, a rhetorical question | open on the instruction or the fact |
| Announcement sentence | "X cannot do this alone." before the reason | keep the reason, cut the announcement |
| Subject switch | one sentence with two causes or two effects | one cause, one effect, one sentence |
| Passive nominalization | "The scroll being read is the panel's own" | name the actor: "It reads the panel's own scroll" |
| Gerund subject | "Handling the event here means..." | name who handles it |

## Name parameters and types

- **Explain a parameter whose name does not say what it holds.** For `out`, say
  it is the object the result is written into, and why the API works that way
  (no new object per call). Better, name it for what it holds (`rect`, `cell`). A
  parameter that names itself (`index`, `length`) gets no sentence.
- **Point at the type instead of reproducing it.** A returns table that repeats
  the prose is repetition. Link the type.
