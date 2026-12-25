---
name: alternative-answers
description: How to draft, proofread and check the alternative answers in scripts/corpus/points, the other wordings that count as correct. Use when generating or extending that data, or when learners report a fair answer marked wrong.
---

# Alternative answers

Each story has one wording per sentence, with the English in US spelling. Someone who types British
or Nigerian English, or another fair wording, would be marked wrong. The alternatives in
`scripts/corpus/points` fix that. The `token-extensions` skill covers the line format.

## What counts

Wording a careful translator of the other side could write at that spot: spelling (`colour`),
vocabulary (`film` for `movie`), contractions both ways, or another phrasing over several words.

- After a quote, both orders count: `asks the baker` and `the baker asks`. Leave out pronouns and
  verbs that do not introduce the quote.
- Leave out a looser meaning, a word the other side does not support, and punctuation.
- Never start with the same word as the story, because typing it could not tell the two apart. The
  build rejects this.
- Use lower case except for names and `I`.
- Use a shared line only for a swap that is right in any sentence. Everything else is pinned.

Common mistakes in drafts:

- **The word before no longer agrees.** `im Stoffbeutel` cannot take `Stofftasche`, and `a huge`
  cannot take `enormous`. Replace the article too, or drop the line.
- **Half of a verb is left over.** In `stand langsam auf`, `erhob sich` cannot replace `stand`,
  because `auf` stays behind.
- **A Japanese word in kana was split.** The tokenizer cuts `こたえた` into letters. Write one word
  without spaces.

## Draft

Print each sentence with both sides and its numbered words, from `SentenceTokenizer` for English and
from `sentence.tokens` for the story's language. Draft from the other side, not by rewriting the
wording that is already there. Then build the stories with `node scripts/corpus.ts`.

## Proofread

The build checks shape and place, never meaning, so read every pinned line in its sentence:

```sh
node scripts/review-points.ts next --notes /tmp/notes.jsonl
node scripts/review-points.ts next --notes /tmp/notes.jsonl --batch 1 --strike "de12.0 wrong article"
node scripts/review-points.ts apply --notes /tmp/notes.jsonl
```

The first prints a batch, the second saves its strikes (or `none`) and prints the next, and the last
removes everything struck. Do not edit the points in between, because the ids are line numbers. Build
the stories again afterwards.

Agents can do the reading. Use two on different models, neither seeing the other's strikes: over all
stories, Haiku found 125 real mistakes and Sonnet 237, and only 52 were the same. Check every strike
before `apply`, because a fifth of Haiku's were fair answers. When only the grammar is wrong, correct
the line after `apply` by covering the article or adjective too.
