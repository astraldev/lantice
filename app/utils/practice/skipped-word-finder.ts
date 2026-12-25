import { ENGLISH } from '~~/shared/data/languages'
import type { TargetWordToken } from '~~/shared/types/corpus'
import type { DictionaryEntry } from '~~/shared/types/dictionary'
import { findLanguageRules } from '~~/shared/utils/tokenizer/language-rules'

/** Meanings of a word in a language, as the dictionary gives them. */
type LookUp = (word: string, language: string) => Promise<DictionaryEntry[]>

interface FindOptions {
  /** English word that was skipped. */
  english: string
  /** Words of the sentence in the language practiced. */
  tokens: readonly Pick<TargetWordToken, 'text' | 'gloss'>[]
  /** ISO 639-1 code of that language. */
  language: string
}

/** A word of the language practiced, and the English word it stands for. */
export interface FoundWord {
  word: string
  gloss: string
}

function escapeRegExp(text: string): string {
  return text.replaceAll(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Finds which word of the other side a skipped English word stands for. Stories pair sentences, not
 * words, so it is the word whose meaning names the English word or its base form.
 */
export class SkippedWordFinder {
  private readonly lookUp: LookUp

  constructor(lookUp: LookUp) {
    this.lookUp = lookUp
  }

  /** The first word of the sentence that matches, or none when no meaning names it. */
  async find(options: FindOptions): Promise<FoundWord | undefined> {
    const english = options.english.toLocaleLowerCase(ENGLISH.code)
    const { stopWords } = findLanguageRules(options.language)
    const candidates = options.tokens.filter(
      (token) => !stopWords.has(token.text.toLocaleLowerCase(options.language)),
    )
    const found = (token: Pick<TargetWordToken, 'text'>) => ({
      word: token.text,
      gloss: options.english,
    })

    const forms = new Set([english])
    const glossed = candidates.find((token) => token.gloss && this.names(token.gloss, forms))
    if (glossed) {
      return found(glossed)
    }

    // Without a connection there is nothing to match, and the skip itself still counts.
    const baseForms = await this.lookUp(options.english, ENGLISH.code).catch(() => [])
    for (const entry of baseForms) {
      forms.add(entry.word.toLocaleLowerCase(ENGLISH.code))
    }
    const meanings = await Promise.all(
      candidates.map((token) => this.lookUp(token.text, options.language).catch(() => [])),
    )
    const position = meanings.findIndex((entries) =>
      entries.some((entry) => entry.definitions.some((line) => this.names(line, forms))),
    )
    const match = candidates[position]
    return match ? found(match) : undefined
  }

  /** Whether a meaning has one of the forms as a whole word. */
  private names(meaning: string, forms: Set<string>): boolean {
    return [...forms].some((form) =>
      new RegExp(`(?<!\\p{L})${escapeRegExp(form)}(?!\\p{L})`, 'iu').test(meaning),
    )
  }
}
