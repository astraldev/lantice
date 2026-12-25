import { memoize, uniqBy } from 'es-toolkit'
import type {
  BaseForm,
  DictionaryPage,
  DictionaryProvider,
} from '~~/server/providers/dictionary-provider'
import { listSpellings, normalizeSpelling } from '~~/server/utils/dictionary/spelling'

import type { DictionaryEntry } from '#shared/types/dictionary'

/** Explains the words of one language as they appear in stories. */
export class WordLookup {
  private readonly provider: DictionaryProvider
  private readonly language: string
  /** Several forms can lead to the same word, which is requested once. */
  private readonly findPage = memoize((spelling: string): Promise<DictionaryPage> =>
    this.provider.find(spelling, this.language),
  )

  constructor(provider: DictionaryProvider, language: string) {
    this.provider = provider
    this.language = language
  }

  /** List the meanings of a word, those of its base forms first. */
  async explain(word: string): Promise<DictionaryEntry[]> {
    for (const spelling of listSpellings(word, this.language)) {
      // `mangées` needs two steps: `mangé`, then `manger`.
      const entries = await this.readEntries(spelling, 2)
      if (entries.length > 0) {
        // Several forms can lead to the same base form.
        return uniqBy(entries, (entry) => `${entry.word} ${entry.partOfSpeech}`)
      }
    }
    return []
  }

  private async readEntries(spelling: string, stepsLeft: number): Promise<DictionaryEntry[]> {
    const page = await this.findPage(spelling)
    if (stepsLeft === 0) {
      return page.entries
    }
    const baseEntries = await Promise.all(
      page.baseForms.map((form) => this.readBaseForm(form, stepsLeft - 1)),
    )
    return [...baseEntries.flat(), ...page.entries]
  }

  /**
   * Look up a base form in the same part of speech, so the verb `suis` gives the verb `être`,
   * not the noun.
   */
  private async readBaseForm(form: BaseForm, stepsLeft: number): Promise<DictionaryEntry[]> {
    const entries = await this.readEntries(normalizeSpelling(form.word), stepsLeft)
    const matching = entries.filter((entry) => entry.partOfSpeech === form.partOfSpeech)
    return matching.length > 0 ? matching : entries
  }
}
