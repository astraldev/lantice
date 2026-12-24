---
name: token-extensions
description: How to add extra data to the words of a story, such as other wording that counts as correct, through the token extension registry. Use when adding or changing an extension in shared/data/token-extensions.ts, changing scripts/corpus/token-points.ts, or reading token.ext in the app.
---

# Token extensions

A token extension is extra data on one word of a story. `alternatives` is the first one: other
wording that counts as correct from that word on, such as `colour` for `color`.

Each extension has one entry in `TOKEN_EXTENSIONS` in `shared/data/token-extensions.ts`. Its
data comes from JSON lines files in `scripts/corpus/points/`, which the corpus build checks and
writes into the story files. The app reads it from `token.ext`, typed by the registry. A new
extension needs a registry entry, its data and the code that reads it. The build, the story
types and the loader stay as they are.

## Add an extension

This adds a made-up `note` extension, a short remark shown under a word.

1. Add an entry to `TOKEN_EXTENSIONS`. `entry` is the valibot schema of one entry. Use
   `v.strictObject`, so a misspelt field stops the build instead of being dropped.

   ```ts
   /** A remark shown under the word, such as why it is spelt this way. */
   note: defineExtension({
     entry: v.strictObject({ text: v.pipe(v.string(), v.minLength(1)) }),
   }),
   ```

   `TokenExtensionName` now includes `'note'`, and `token.ext?.note` is typed as
   `{ text: string; span: number }[]`.

2. Add `verify` when an entry can be valid on its own but wrong at the words it sits on. It gets
   the entry and the words of the line, and returns why it is wrong, or `undefined`.
   `alternatives` rejects an alternative that starts with the same word as the story, because
   typing the first word could not tell the two apart.

3. Write the data in `scripts/corpus/points/<language>.jsonl`, as described under
   [Points files](#points-files). One line can hold several extensions.

   ```jsonl
   {"text":"color","ext":{"alternatives":[{"words":"colour"}],"note":[{"text":"US spelling."}]}}
   ```

4. Add a case to `tests/unit/token-points.test.ts`, and one for each reason `verify` rejects an
   entry. Its `readPoints` helper runs lines through the build's own parser.

5. Read it where it is used. `session.activeTokens` from `useTranslationSession` holds the words
   being typed, each with the extensions for that side.

   ```ts
   const notes = computed(() => session.activeTokens[session.wordIndex]?.ext?.note ?? [])
   ```

6. Regenerate the corpus with `node scripts/corpus.ts`. It downloads the story sources, so ask
   the owner first.

`pnpm test --changed` runs the new cases. `node scripts/corpus.ts --out /tmp/corpus` builds into
another folder and stops on the first bad line.

## Points files

The file name is the language the learner types: `en.jsonl` for the English side, `fr.jsonl`
for the French side of French stories. Every line has `text`, the story's words as typed with
no punctuation, and `ext`, the entries by extension name.

```jsonl
{"story":"de-gasp-0067-cooking","sentence":4,"token":3,"text":"butternut","ext":{"alternatives":[{"words":"squash"}]}}
{"text":"color","ext":{"alternatives":[{"words":"colour"}]}}
```

- A line with `story`, `sentence` and `token` holds at one place. `sentence` and `token` count
  from 0, and `token` counts words only, so in `I like the color.` `color` is 3. `text` must be
  the words found there, so a corpus change cannot move the line onto other words.
- A line with only `text` holds wherever those words appear in that language, in any story,
  in any case. A phrase matches only with no punctuation between its words.
- `span` is the number of story words a line covers. The build adds it to every entry. A line
  written twice is stored once.

The `alternative-answers` skill covers drafting and checking the alternatives data.

## What stops the build

Each throws before anything is written, naming the line number, or the story and sentence:

- a line that is not JSON or has neither shape
- an extension name the registry doesn't know
- an entry that fails its schema, or that `verify` rejects
- a pinned line whose story or sentence doesn't exist, or whose `text` differs from the words at `token`

A shared line that matches nothing is not an error.

## Where the data goes

- `TokenPoints` in `scripts/corpus/token-points.ts` writes a story language's extensions onto
  `token.ext`. English words are split on the device and not stored, so English extensions go
  in `sentence.sourceExt`, keyed by word position.
- `orientStory` in `shared/utils/orient-story.ts` puts `sourceExt` on the English words when
  English is the side being typed.
- `AnswerRoute` in `app/utils/practice/answer-route.ts` reads `ext.alternatives`. The words an
  alternative puts in carry only the alternatives that can still follow, not other extensions.
