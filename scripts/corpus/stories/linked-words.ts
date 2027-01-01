import * as v from 'valibot'

import { ENGLISH } from '#shared/data/languages.ts'
import type { AlignedSentence, Story } from '#shared/types/corpus.ts'
import { findLanguageRules } from '#shared/utils/tokenizer/language-rules.ts'
import { SentenceTokenizer } from '#shared/utils/tokenizer/sentence-tokenizer.ts'

const linksSchema = v.record(v.string(), v.array(v.string()))

const englishTokenizer = new SentenceTokenizer({ language: ENGLISH.code })
const { stopWords: englishStopWords } = findLanguageRules(ENGLISH.code)

/** English words with their translations in one language, as `scripts/word-links.ts` writes them. */
export class LinkedWords {
  private readonly links: Map<string, string[]>
  private readonly language: string

  private constructor(links: Map<string, string[]>, language: string) {
    this.links = links
    this.language = language
  }

  static parse(json: string, language: string): LinkedWords {
    const links = v.parse(linksSchema, JSON.parse(json))
    return new LinkedWords(new Map(Object.entries(links)), language)
  }

  /**
   * Name the translation of each English word that has one. A point that names one stays. Throws when
   * the sentence does not have the word that a point names.
   */
  applyTo(stories: Story[]): Story[] {
    return stories.map((story) =>
      story.language === this.language
        ? { ...story, sentences: story.sentences.map((sentence) => this.link(sentence)) }
        : story,
    )
  }

  private link(sentence: AlignedSentence): AlignedSentence {
    const sourceExt = { ...sentence.sourceExt }
    const pinned = Object.values(sourceExt).flatMap((ext) => ext.translates ?? [])
    const missing = pinned.find(
      ({ words }) => !sentence.tokens.some((token) => token.text === words),
    )
    if (missing) {
      throw new Error(
        `A point translates to "${missing.words}", not in "${sentence.targetText}"`,
      )
    }
    for (const [position, token] of englishTokenizer.tokenize(sentence.sourceText).entries()) {
      const words = this.findTranslation(token.text, sentence)
      if (words && !sourceExt[position]?.translates) {
        sourceExt[position] = { ...sourceExt[position], translates: [{ words, span: 1 }] }
      }
    }
    return Object.keys(sourceExt).length > 0 ? { ...sentence, sourceExt } : sentence
  }

  private findTranslation(english: string, sentence: AlignedSentence): string | undefined {
    const key = english.toLocaleLowerCase(ENGLISH.code)
    if (englishStopWords.has(key)) {
      return undefined
    }
    const { stopWords } = findLanguageRules(this.language)
    const translations = this.links.get(key) ?? []
    return sentence.tokens
      .map((token) => token.text)
      .find((text) => {
        const word = text.toLocaleLowerCase(this.language)
        return translations.includes(word) && !stopWords.has(word)
      })
  }
}
