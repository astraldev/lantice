---
name: writing
description: Rules for prose that does not read as machine-generated. Load before writing or editing docs, guides, READMEs, release notes, changelogs, announcements, chat replies, commit messages, PR descriptions or code comments, and when asked to tighten, reword, shorten, make text "less AI" or review writing. Covers the work order for a page, sentence rules, banned words, docs and sample shape, changelog entries, reply voice, and the checklist to run before handing text back.
---

# Writing

Write like a developer explaining what they built to a colleague who asked how
it works. Not copy that sells it, and not a spec sheet.

## Rules that apply to every piece of text

1. **Write for a cold reader.** The reader lands on the page from search, with
   no context from the rest of the site or this conversation.
2. **Cut statements that do nothing.** A statement that adds no fact, or changes
   nothing the reader does, is deleted whole.
3. **Expand the statements that stay.** Each one gets the subject, the
   connective, the value and the consequence a cold reader needs. A short
   sentence that makes the reader ask "what?", "which?" or "why?" has failed.
4. **Word count is never the goal.** Shortening by going abstract, or by dropping
   the words that link a cause to its effect, is a regression, not an edit.
5. **No banned words**, from the list below.
6. **No em dashes and no semicolons** in published prose. A sentence that needs
   one is holding two thoughts, so split it. A colon before a list is fine.
7. **No claim without a source.** Read the code or the doc before stating how
   something behaves. Write "not checked" when it was not checked.

When two rules seem to collide, take the reading that lets a cold reader follow
and act.

## Pick the reference for the task

Read the file for the task before writing. Read
[`sentences.md`](./references/sentences.md) for any task that produces prose.

| Task | Read |
| --- | --- |
| Any prose | [`sentences.md`](./references/sentences.md): sentence rules and shapes to avoid |
| Docs, guides, READMEs, reference pages, dev notes | [`pages.md`](./references/pages.md): page structure, samples, callouts, citations |
| Changelogs, release notes, announcements | [`changelogs.md`](./references/changelogs.md): entry shape, technical vs user-facing |
| Chat replies, plans, commit messages, PR text, code comments | [`replies.md`](./references/replies.md): reply shape, channel rules, word choices |
| Unsure what the accepted shape looks like | [`before-after.md`](./references/before-after.md): rejected sentences and the replacement that passed |
| Before handing any page back | [`checklist.md`](./references/checklist.md): the check to run on the whole page |

## Banned words

This is the only list. Every other file points here.

| Kind | Words | Instead |
| --- | --- | --- |
| Hype adjectives | powerful, seamless, effortless, robust, comprehensive, holistic | the measured property |
| Filler | just, really, actually, simply, obviously | delete the word |
| Ceremony | It is important to note, It's worth noting, Keep in mind, As you can see | delete the phrase |
| LLM tells | delve, dive in, embark on a journey, leverage, utilize, unlock, In this guide we will explore | the plain verb |
| Verbs that hide the mechanism | ensures, allows for | say what happens |
| Reply ceremony | Great question, Certainly, Happy to, I'll go ahead and, In summary, That's it | delete the phrase |

Emoji do not appear in replies or docs.

One exception: a blog post in the user's own voice may open a sentence with
"Just..." or "Or...". That is a sentence lead, not the filler adverb, and it
stays out of docs.

## Work order for editing a page

Do these four steps in order without asking. Only splitting a page or moving
content to another page needs the user's approval first.

1. **Structure.** Name the page's job in one sentence. A page that mixes jobs,
   repeats another page, or buries the answer is restructured before any
   sentence is edited. Rewording a badly shaped page leaves the reader lost.
2. **Cut.** Delete every statement that adds no fact beyond its heading, table,
   sample or neighbouring sentence, and every fact that changes no decision the
   reader makes. Do this unprompted. Waiting for the user to point at each
   sentence is the failure this step prevents.
3. **Reword.** Reorder for a cold reader and add the words each remaining
   statement is missing. Keep concrete images and comparisons. A task passage
   runs instruction, sample, one line of why. A concept passage runs one
   concrete case, then the general rule.
4. **Verify.** Run [`checklist.md`](./references/checklist.md) on the whole page,
   not only the changed lines, and report each item with its evidence. Never
   call a page done before this step.

Unless a project's own rules allow it, restructuring is in scope only for a page
the user asked you to improve.

## Hand back

- Report what changed, what was cut, and what is still open. Do not describe
  the page back to the user.
- Apply a correction across the whole page. When the user names one instance,
  finding the others is your job.
- Leave wording the user wrote or approved unchanged.
- Never present events from pasted source material (an essay, a colleague's
  notes, another codebase) as the user's own experience. Ask for the real
  event, or write the piece without the anecdote.
- Omit a template section that does not apply, rather than filling it with
  "Not applicable".
- When the work is substantial, a second agent reviews it. Name that review, or
  say it did not happen.

## Delegating an editorial pass

State the intent and the limits, not a list of sentences. The delegate reads the
page itself.

- Name the page's job and its reader.
- Name what must not appear: no new sections, no new examples, no restructure
  beyond the one named, no hype.
- Point the delegate at this skill and at the project's own prose rules.
- Ask for relevance and structure, not only accuracy: does a reader need this
  passage here, and does the page keep API and concepts apart? A brief that
  asks only about accuracy gets an audit of accuracy only.
- Require the checklist back item by item, with the grep or line that proves
  each one. A checklist answered with "done" was not run.
- Read the delegate's diff yourself before reporting it.

## Project rules come first

A project's own writing rules outrank this skill on person, form of address,
vocabulary and component syntax. Follow them and flag the conflict. The sentence
rules here apply everywhere. Internal rule and spec files follow the register of
the file they are in, so em dashes and semicolons already there stay.
