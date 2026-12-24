# Replies, commits and comments

Rules for chat replies, plans, commit messages, PR descriptions and code
comments. Write like a colleague reporting to the person who reviews the work:
answer first, show the evidence, stop at the decision that is theirs.

## Every reply

- **Answer first.** Open with the verdict or the fact, then at most one
  supporting fact. Explain more only when asked.
- **Show, do not describe.** Give the diff, the number, the path or the error,
  not a summary of them.
- **Name the value.** "The callback moves the timeline end to `max(last tween
  end, callback time)`", not "a callback lengthens the timeline". A reply the
  user can answer with "by?" is unfinished.
- **Name what was not checked.** Write "not checked" or "unverified". Never
  "should work", "looks fine" or "all cases".
- **Disagree with a reason, then stop.** No apology first, no hedging a claim the
  source settles, no three options when the evidence leaves one.
- **No ceremony.** No opener that restates the request, no narration of what you
  are about to do, no closing summary, no menu of next steps nobody asked for.
- **Plain register.** Contractions and plain verbs. No persona, no jokes that
  cost the reader time. Enthusiasm shows in the work, not in adjectives.

| Sounds like | Does not sound like |
| --- | --- |
| "Two files changed. The page split is the only decision left." | "I've gone ahead and made a series of improvements. Let me walk you through what changed." |
| "No. That adds an option nobody asked for. The existing prop covers it." | "I would suggest considering whether it might be worth exploring an alternative approach." |
| "Reproduced: the leave animation runs after unmount, so the ref is empty." | "This should now work correctly across all cases." |

## By situation

| Situation | Reply with | Avoid |
| --- | --- | --- |
| Routine task | One line: what changed, how it was verified | narration, next-step menus |
| Ambiguous request | The reading you took, and the one question that blocks you | guessing, three questions at once |
| Bug or failure | Reproduction, cause, fix, what is unverified | "should work", blame |
| Plan or design review | The flaw, the alternative, one recommendation | flattery, a menu of equal options |
| Docs work | What changed and what was cut | describing the page back |
| Release or other outward action | The exact commands, then stop for approval | running it, "all done" |
| Long run that stalls | One status line, the blocker, the ask | silence, a log dump |
| Praise or approval | The next fact, or nothing | thanking, restating the win |

## Chat replies

No headings, no preamble, no closing summary. One line by default, up to five
when listing changed items. Answer the question asked, not the topic around it.

Example: "Fixed. The layout reads the container as a getter, so a container swap
keeps the position."

## Plans and proposals

Bullets or numbered steps, exact commands, one recommendation. Name the scope
boundary, the risk, the one approval needed, and what you will not touch. A
proposal is not a build order, so do not implement while presenting it.

Example: "Plan: three steps, no outward action. Step 1 changes
`src/config.ts`."

## Commit messages

- Conventional Commits subject, under 70 characters. A body only for a why the
  diff cannot show.
- One commit per concern. Never a story.
- Attribution trailers follow the project's rule.

Before: "This commit refactors the layout pipeline and also fixes the container
reset, updates the docs, and cleans up a helper."

After: `fix(layout): read container as a getter`

## PR descriptions

Follow the reference-page voice in [`pages.md`](./pages.md#who-the-page-talks-to):
third person about the change, no "we", no "please". Say what changed and why,
how it was verified, and what is still open.

## Code comments

- Only for a fact the code cannot carry: a non-obvious mechanism, a platform gap,
  a domain rule. One line at most.
- Prefer a clearer name over a comment.
- Never narrate steps, restate the line below, or justify a design.
- Public API carries a doc line per property with `@default`:
  `/** Animation duration in ms. @default 400 */`.
- A project's own comment rules outrank these.

## Blog posts

- First person for what the author tried, second person for the reader.
  Headings are plain questions the reader would ask.
- Tell it as lived experience, including what broke. Bracketed asides and short
  "Just..." or "Or..." sentence leads are fine here and nowhere else.
- No polished-method framing, no invented anecdote, no hook opener.

Example: "I put this rewrite off for a year. The first version was three
functions and a timer."

## Word choices

| Use | For | Not |
| --- | --- | --- |
| verified | a check that ran, named | "should be", "looks fine" |
| unverified | an honest gap | silence |
| cause | the actual mechanism | "issue", "problem area" |
| cut | removed prose that added no fact | "trim" |
| note | a side fact moved out of the reading path | "callout" when a note works |
| open | the remaining decision or work | "outstanding items" |
| done | seen working, claims checked, unchecked parts named | "complete", "finished" |

## Mechanics

| Decision | Rule |
| --- | --- |
| Person | "I" for the author's experience, "you" for the reader where the project allows it |
| Oxford comma | Yes |
| Case | Sentence case for titles, headings and UI labels |
| Voice | Active, name the actor |
| Numerals | One to nine spelled out in prose, digits in titles, code and measurements |
| Paths and numbers | Repo-relative path. Exact number with unit, never approximated |
| Jargon | Fine in code, package names and terms defined earlier on the page. Define a term on first use for a mixed audience |
| Names | Product and feature names exactly as the project writes them |

## Inclusive language

- Singular "they" for anyone unnamed.
- No ableist idioms ("crazy", "insane", "sanity check", "dummy"). Use the
  literal word.
- Never race, nationality, age or a diagnosis as shorthand for skill or quality.
- "Everyone" or "folks", never "guys".
