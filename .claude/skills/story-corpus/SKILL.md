---
name: story-corpus
description: How stories are generated and how to add stories, a source or a language. Use when changing scripts/corpus.ts or scripts/corpus, the tokenizer, shared/data/languages.ts, story levels or word lists, or anything under public/corpus.
---

# Story corpus

`node scripts/corpus.ts` downloads the stories, deletes `public/corpus` and writes it again, so hand
edits are lost. Ask before running it. `--out <folder>` writes elsewhere, to compare first.

## Add stories or a source

`scripts/corpus/manifest.json` holds what the build reads: the sources, where their files are, and
the stories to leave out. Change data there, not in code.

Only openly licensed text (CC BY, CC BY-NC, CC0). A new source gets an entry in the manifest, its
shape in `corpus-source.ts`, and a class in `scripts/corpus/sources/` that returns stories through
`buildStory`. Keep the attribution on each story, and add the source to the credits in
`content/legal/terms.md` and `README.md`.

## Leave a story out

Add its id to `poorTranslations` in the manifest, and delete its lines from every file in
`scripts/corpus/points`, `en.jsonl` too. The build stops at an id or a point without a story.

## Add a language

1. `shared/types/corpus.ts`: `LanguageCode`.
2. `shared/data/languages.ts`: `SUPPORTED_LANGUAGES`.
3. `shared/data/demo-phrases.ts`: translate every phrase.
4. `scripts/corpus/manifest.json`: `translations`, if it comes from Global Storybooks.
5. `shared/utils/tokenizer/language-rules.ts`: only what `Intl.Segmenter` does not know.
6. `scripts/corpus/word-index.ts`: letter grouping for a new script or alphabet.
7. `server/providers/free-dictionary.ts`: `LANGUAGE_CODES`, if the service uses another code.
8. Build the stories, and check that every level has some.

## Long lines and tokens

- A line over `STORY_LINE_MAX_CHARS` splits at sentence ends. Sentences pair up by length and by the
  names and numbers they share, and one that a side leaves out joins its neighbour. A quote stays
  in one part. The split runs before the points in `scripts/corpus/points`, so a point's `sentence`
  counts the parts.
- Tokens are stored in the story files, so a tokenizer change needs a new build. It can also stop
  the build at a point that no longer matches its words.
- Add a case to `tests/unit/sentence-tokenizer.test.ts` for every tokenizer rule, and check the
  result across all stories, not only the sentence you were fixing.
