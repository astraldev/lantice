import { ENGLISH } from '#shared/data/languages'
import type { LanguageCatalogEntry } from '#shared/data/languages'
import type { PlayableSentence, PlayableText, WordIndex } from '#shared/types/corpus'
import type { PracticeWord } from '#shared/types/word'
import { SentenceTokenizer } from '#shared/utils/tokenizer/sentence-tokenizer'

interface WordGapsOptions {
  /** Words to practice, in the order to ask for them. */
  words: Pick<PracticeWord, 'word' | 'gloss' | 'sourceSentence'>[]
  /** Language of the words. */
  language: LanguageCatalogEntry
  /** Story words of the language, with sentences that use them. */
  index: WordIndex
  /** Maximum number of sentences to return. */
  limit: number
}

/**
 * Find a story sentence for each word and leave the word out. Words that no story uses are
 * skipped.
 */
export function buildWordGaps(options: WordGapsOptions): PlayableText {
  const { code, dir } = options.language
  const tokenizer = new SentenceTokenizer({ language: code })
  const readKey = (word: string) => word.toLocaleLowerCase(code)
  const entries = new Map(options.index.words.map((entry) => [readKey(entry.word), entry]))
  const sentences: PlayableSentence[] = []

  for (const item of options.words) {
    if (sentences.length === options.limit) {
      break
    }
    const key = readKey(item.word)
    const examples = (entries.get(key)?.examples ?? []).flatMap(
      (position) => options.index.sentences[position] ?? [],
    )
    // Prefers a sentence other than the one the word was missed in, which the person may
    // remember.
    const example =
      examples.find((sentence) => sentence.source !== item.sourceSentence) ?? examples[0]
    if (!example) {
      continue
    }
    const tokens = tokenizer
      .tokenize(example.target)
      .map((token) =>
        readKey(token.text) === key && item.gloss ? { ...token, gloss: item.gloss } : token,
      )
    const gapIndex = tokens.findIndex((token) => readKey(token.text) === key)
    if (gapIndex < 0) {
      continue
    }
    sentences.push({
      index: sentences.length,
      sourceText: example.source,
      targetText: example.target,
      tokens,
      practiceTokens: tokens,
      gapIndex,
    })
  }

  return {
    language: code,
    read: { language: ENGLISH.code, dir: ENGLISH.dir },
    typed: { language: code, dir },
    sentences,
  }
}
