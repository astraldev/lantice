---
name: story-corpus
description: How stories are generated and how to add stories, a source or a language. Use when changing scripts/corpus.ts or scripts/corpus, the tokenizer, shared/data/languages.ts, story levels or word lists, or anything under public/corpus.
---

# Story corpus

`public/corpus/` is generated. The script deletes the folder and writes it again, so hand edits
are lost. Change the script or the tokenizer, then regenerate.

```sh
node scripts/corpus.ts
```

It downloads MeloLingua from Hugging Face and the Global Storybooks repositories from GitHub.
Ask before running anything that downloads. `--out <folder>` writes elsewhere, which is useful
to compare before replacing the real folder.

## Layout

- `manifest.json`: languages, counts and credits. `server/api/corpus.get.ts` reads it while the pages are built.
- `<lang>/<level>/index.json` and one JSON file per story, easiest first.
- `<lang>/words.json`: the dictionary's word list.

Levels are `A0` to `B2`. MeloLingua states its level. Global Storybooks levels come from
English length (`classifyLevel` in `scripts/corpus/global-storybooks.ts`).

## Add stories or a source

Only openly licensed text (CC BY, CC BY-NC, CC0). The parsers reject other licenses. Keep
attribution on each story and in the manifest, and update the credits in
`content/legal/terms.md` and `README.md` for a new source. A new source gets its own parser in `scripts/corpus/` that returns stories through
`buildStory`.

## Add a language

1. `shared/types/corpus.ts`: add the code to `LanguageCode`.
2. `shared/data/languages.ts`: add to `SUPPORTED_LANGUAGES` (name, direction, accents).
3. `shared/data/demo-phrases.ts`: translate every phrase. The type requires it.
4. `scripts/corpus.ts`: add to `STORYBOOK_FOLDERS` if it comes from Global Storybooks.
5. `shared/utils/tokenizer/language-rules.ts`: only what `Intl.Segmenter` does not know.
6. `scripts/corpus/word-index.ts`: letter grouping for a new script or alphabet.
7. `server/providers/free-dictionary.ts`: `LANGUAGE_CODES`, if the service uses another code.
8. Regenerate, and check that every level has stories.

## Long lines

A line longer than `STORY_LINE_MAX_CHARS` in `shared/data/story-lines.ts` splits into parts that are read
and typed one after another (`scripts/corpus/sentence-splitter.ts`). It splits only at sentence
ends, and only when the English and the translation have the same number of sentences, so a
line whose two sides don't line up stays whole. The split runs before the token points, so a
point's `sentence` counts the parts.

## Token points

`scripts/corpus/points/<language>.jsonl` adds extra data to words, such as other wording that
counts as correct. The build checks every line and stops on one that no longer matches its
words, which a tokenizer change can cause. The `token-extensions` skill covers the format, and
`alternative-answers` covers producing the alternatives.

## Tokenizer

`shared/utils/tokenizer/` splits sentences into the words people type. `Intl.Segmenter` finds
words, and `language-rules.ts` adds the exceptions:

```ts
de: {
  ...DEFAULT_RULES,
  stopWords: new Set('der die das den dem des ein eine'.split(' ')),
},
```

Add a case to `tests/unit/sentence-tokenizer.test.ts` for every rule. Tokens are stored in the
story files, so a tokenizer change needs a regeneration. Check the result across the whole
corpus, not only the sentence you were fixing.
