import type { TargetWordToken } from '#shared/types/corpus.ts'

import { GlossLookup } from './gloss-lookup.ts'
import type { VocabGlossEntry } from './gloss-lookup.ts'
import { findLanguageRules } from './language-rules.ts'
import type { LanguageRules } from './language-rules.ts'
import { TokenList } from './token-list.ts'

interface SentenceTokenizerOptions {
  /** ISO 639-1 language code of the sentences. */
  language: string
  /** Meanings that apply to every sentence. */
  vocab?: VocabGlossEntry[]
}

const CURLY_APOSTROPHE = /(?<=[\p{L}\p{N}])\u2019(?=[\p{L}\p{N}])/gu
/** `Intl.Segmenter` does not split at a colon between two letters. */
const COLON_IN_WORD = /:(?=\p{L})/gu

/**
 * Splits sentences of one language into the words people type. `Intl.Segmenter` finds the
 * words, and `language-rules.ts` holds what it does not know about a language.
 */
export class SentenceTokenizer {
  private readonly rules: LanguageRules
  private readonly segmenter: Intl.Segmenter
  private readonly glosses: GlossLookup

  constructor(options: SentenceTokenizerOptions) {
    this.rules = findLanguageRules(options.language)
    this.segmenter = new Intl.Segmenter(options.language, { granularity: 'word' })
    this.glosses = new GlossLookup(options.vocab ?? [], this.rules.stopWords)
  }

  /** Split a sentence. Meanings in `vocab` win over the ones that apply to every sentence. */
  tokenize(sentence: string, vocab: VocabGlossEntry[] = []): TargetWordToken[] {
    const ownGlosses = new GlossLookup(vocab, this.rules.stopWords)
    const list = new TokenList({ hasSpaces: this.rules.hasSpaces })

    for (const { segment, isWordLike } of this.segmenter.segment(this.clean(sentence))) {
      if (!segment.trim()) {
        list.addSpace()
      } else if (!isWordLike) {
        list.addPunct(segment)
      } else if (list.openWord && this.rules.continuesWord?.(list.openWord, segment)) {
        list.extendWord(segment)
      } else {
        list.addWord(this.readWord(segment))
      }
    }
    return list.finish().map((token) => {
      const gloss = ownGlosses.find(token.text) ?? this.glosses.find(token.text)
      return gloss ? { ...token, gloss } : token
    })
  }

  private clean(sentence: string): string {
    const text = sentence
      .normalize('NFC')
      .replace(CURLY_APOSTROPHE, "'")
      .replace(COLON_IN_WORD, ': ')
      .trim()
    return this.rules.ignored ? text.replace(this.rules.ignored, '') : text
  }

  private readWord(segment: string) {
    const [, leadingPunct, text = segment] = this.rules.elision?.exec(segment) ?? []
    return { text, leadingPunct }
  }
}
