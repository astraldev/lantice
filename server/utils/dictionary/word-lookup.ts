import type {
  BaseForm,
  DictionaryPage,
  DictionaryProvider,
} from '~~/server/providers/dictionary-provider'

import type { DictionaryEntry } from '#shared/types/dictionary'

import { listSpellings, normalizeSpelling } from './spelling'

/** `mangées` needs two: `mangé`, then `manger`. */
const MAX_BASE_STEPS = 2

/** Explains the words of one language as they appear in stories. */
export class WordLookup {
  private readonly provider: DictionaryProvider
  private readonly language: string
  /** Several forms can lead to the same word, which is asked for once. */
  private readonly pages = new Map<string, Promise<DictionaryPage>>()

  constructor(provider: DictionaryProvider, language: string) {
    this.provider = provider
    this.language = language
  }

  /** List the meanings of a word, those of its base forms first. */
  async explain(word: string): Promise<DictionaryEntry[]> {
    for (const spelling of listSpellings(word, this.language)) {
      const entries = await this.readEntries(spelling, MAX_BASE_STEPS)
      if (entries.length > 0) {
        // Several forms can lead to the same base form.
        const unique = new Map(
          entries.map((entry) => [`${entry.word} ${entry.partOfSpeech}`, entry]),
        )
        return [...unique.values()]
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

  private findPage(spelling: string): Promise<DictionaryPage> {
    const page = this.pages.get(spelling) ?? this.provider.find(spelling, this.language)
    this.pages.set(spelling, page)
    return page
  }

  /** `suis` is a verb, so it takes the verb `être` and leaves out the noun, unless there is no verb. */
  private async readBaseForm(form: BaseForm, stepsLeft: number): Promise<DictionaryEntry[]> {
    const entries = await this.readEntries(normalizeSpelling(form.word), stepsLeft)
    const matching = entries.filter((entry) => entry.partOfSpeech === form.partOfSpeech)
    return matching.length > 0 ? matching : entries
  }
}
