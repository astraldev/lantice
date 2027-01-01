---
name: token-extensions
description: How to add extra data to the words of a story, such as other wording that counts as correct, through the token extension registry. Use when adding or changing an extension in shared/data/corpus/token-extensions.ts, changing scripts/corpus/stories/token-points.ts, or reading token.ext in the app.
---

# Token extensions

A token extension is extra data on one word of a story. There are two:

- `alternatives` is other wording that counts as correct from that word on. The `alternative-answers`
  skill covers its data.
- `translates` is the word of the translated sentence that an English word translates. The build adds it
  from `scripts/corpus/links`. To correct a wrong one, pin a line with `translates` in `en.jsonl`.

## Add an extension

The build, the story types and the loader stay as they are.

1. Add an entry to `TOKEN_EXTENSIONS` in `shared/data/corpus/token-extensions.ts`. Use `v.strictObject`, so
   a misspelt field stops the build. The registry types `token.ext`.
2. Add `verify` when an entry can be valid on its own but wrong for the words it sits on. It returns
   why it is wrong, or `undefined`.
3. Write the data in `scripts/corpus/points`.
4. Add a case to `tests/integration/corpus/token-points.test.ts`, and one for each reason `verify` gives.
5. Read it in the app from `activeTokens` in `useTypingStore`.
6. Build the stories with `node scripts/corpus.ts`. It downloads the sources, so ask first.

## Points files

The file name is the language a person types, so `en.jsonl` holds the English side of every story.
`text` is the story's words without punctuation, and `ext` holds the entries by extension name.

```jsonl
{"story":"de-gasp-0067-cooking","sentence":4,"token":3,"text":"butternut","ext":{"alternatives":[{"words":"squash"}]}}
{"text":"color","ext":{"alternatives":[{"words":"colour"}]}}
```

- A pinned line holds at one place. `sentence` and `token` count from 0, and `token` counts words
  only. The build stops when `text` is not what it finds there.
- A shared line, with only `text`, holds wherever the words appear in that language, in any case. A
  phrase matches only with no punctuation inside it. No match is not an error.
- The build adds `span`, the number of story words a line covers.

## Where it goes

English words are split on the device and not stored, so their extensions sit in
`sentence.sourceExt` by word position, and `orientStory` puts them on the words. Other languages
have theirs on `token.ext`. `AnswerRoute` reads `alternatives`.
