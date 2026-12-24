---
name: alternative-answers
description: How to draft, proofread and check the alternative answers in scripts/corpus/points, the other wordings that count as correct. Use when generating or extending that data, or when learners report a fair answer marked wrong.
---

# Alternative answers

Each story has one English line per sentence, in US English. Learners who write British or
Nigerian English, or a different fair wording, get marked wrong. The alternatives in
`scripts/corpus/points/en.jsonl` fix that. The line format and the build checks are in the
`token-extensions` skill. This skill covers what goes in the file and how to produce it.

## What counts as an alternative

Wording a careful translator of the story's own sentence could write, in place of the English
words at that spot.

- Spelling: `colour` for `color`, `travelled` for `traveled`.
- Vocabulary: `film` for `movie`, `mum` for `mom`.
- Contractions both ways: `haven't` for `have not`.
- A different phrasing of the same meaning, spanning several words when needed: `am answering`
  may take `answer`.

Leave out a looser meaning, a word the source sentence doesn't support, and anything with
punctuation. An alternative that starts with the same word as the story's wording is rejected
by the build, because typing that first word could not tell the two apart. Write words in lower
case except names and `I`. The app capitalizes the first word of a sentence itself.

## Two kinds of line

- **Shared lines** hold everywhere their words appear. Use them for swaps that are right in
  any sentence: spelling, plain vocabulary, contractions. Write them by hand.
- **Pinned lines** hold at one story, sentence and word. Use them for wording that depends on
  the sentence. Draft these from the stories.

## Draft pinned lines

1. Dump each story language from `public/corpus` to a text file: for each sentence, the story's own text, the English
   text, and the English words numbered the way the build counts them.

   ```ts
   const english = new SentenceTokenizer({ language: 'en' })
   for (const sentence of story.sentences) {
     const words = english
       .tokenize(sentence.sourceText)
       .map((token, n) => `${n}:${token.text}`)
     lines.push(`${story.id} ${sentence.index}`, sentence.targetText, words.join(' '))
   }
   ```

2. Give each language's file to a separate agent, with the rules above and the pinned line
   format. Each agent reads the story's own sentence, not only the English, so its alternatives
   are translations and not rewrites of the English.

3. Proofread every line beside its sentence. Drop anything a teacher would mark wrong. The build
   checks shape and placement, never meaning.

4. Join the shared and pinned lines into `en.jsonl`, one compact JSON object per line.

## Check it

```sh
node scripts/corpus.ts --out /tmp/corpus
```

The build stops on the first line whose words don't match the story and names it. Fix or drop
that line and run it again. A clean run means every pinned line found its words.

For scale, about 3,200 lines gave 246 of 257 stories alternatives and added about 756 KB to the
story files, about 69 KB compressed. The file is build input only and never reaches the app.
