import { sumBy } from 'es-toolkit'

import { SUPPORTED_LANGUAGES } from '#shared/data/languages.ts'
import type { AlignedSentence, Story } from '#shared/types/corpus.ts'
import type { VocabGlossEntry } from '#shared/utils/tokenizer/gloss-lookup.ts'
import { SentenceTokenizer } from '#shared/utils/tokenizer/sentence-tokenizer.ts'

interface SentencePair {
  /** English sentence. */
  sourceText: string
  /** Translation. */
  targetText: string
  /** Meanings that belong to this sentence. */
  vocab?: VocabGlossEntry[]
}

interface BuildStoryOptions extends Omit<Story, 'dir' | 'wordCount' | 'sentences'> {
  /** Sentences in reading order. */
  pairs: SentencePair[]
  /** Meanings from anywhere in the story. */
  storyVocab?: VocabGlossEntry[]
}

/** Split a translated story into typing tokens. Returns `null` when nothing can be typed. */
export function buildStory(options: BuildStoryOptions): Story | null {
  const { pairs, storyVocab, ...details } = options
  const tokenizer = new SentenceTokenizer({ language: details.language, vocab: storyVocab })
  const sentences: AlignedSentence[] = []

  for (const pair of pairs) {
    const tokens = tokenizer.tokenize(pair.targetText, pair.vocab)
    if (tokens.length === 0) {
      continue
    }
    sentences.push({
      index: sentences.length,
      sourceText: cleanText(pair.sourceText),
      targetText: cleanText(pair.targetText),
      tokens,
    })
  }
  if (sentences.length === 0) {
    return null
  }

  return {
    ...details,
    dir: SUPPORTED_LANGUAGES.find((entry) => entry.code === details.language)?.dir ?? 'ltr',
    wordCount: sumBy(sentences, (sentence) => sentence.tokens.length),
    sentences,
  }
}

/** Normalize Unicode and trim the ends. */
export function cleanText(text: string): string {
  return text.normalize('NFC').trim()
}
