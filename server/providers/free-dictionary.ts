import * as v from 'valibot'

import type { DictionaryEntry } from '#shared/types/dictionary'

import type { BaseForm, DictionaryPage, DictionaryProvider } from './dictionary-provider'

interface FreeDictionaryOptions {
  /** Address of the API, without a trailing slash. */
  apiUrl: string
  /** How long to wait for an answer. */
  timeoutMs: number
  /** Most meanings to keep for each part of speech. */
  maxDefinitions: number
}

const FORM_TAG = 'form of'
/** Reads `chercher` from `inflection of chercher:`, and `contar` from `infinitive of contar combined with le`. */
const BASE_FORM = /\bof ([^:;,(]+?)(?= combined with |\s*[:;,(]|$)/
/** Codes that differ from the ones this app uses. */
const LANGUAGE_CODES: Record<string, string> = { no: 'nb' }

const Sense = v.object({
  definition: v.string(),
  tags: v.array(v.string()),
  subsenses: v.array(v.object({ tags: v.array(v.string()) })),
})
const Entry = v.object({ partOfSpeech: v.string(), senses: v.array(Sense) })
/** The fields this reads from an answer. */
const Page = v.object({
  entries: v.array(Entry),
  source: v.object({ url: v.string() }),
})

/** Wiktionary data as JSON, from freedictionaryapi.com. */
export class FreeDictionary implements DictionaryProvider {
  private readonly options: FreeDictionaryOptions

  constructor(options: FreeDictionaryOptions) {
    this.options = options
  }

  async find(word: string, language: string): Promise<DictionaryPage> {
    const code = LANGUAGE_CODES[language] ?? language
    const response = await fetch(
      `${this.options.apiUrl}/entries/${code}/${encodeURIComponent(word)}`,
      { signal: AbortSignal.timeout(this.options.timeoutMs) },
    )
    if (!response.ok) {
      throw new Error(`Free Dictionary answered with status ${response.status}`)
    }

    const page = v.safeParse(Page, await response.json())
    if (!page.success) {
      throw new Error(`Free Dictionary changed shape: ${v.summarize(page.issues)}`)
    }

    return {
      entries: this.groupEntries(word, page.output),
      baseForms: this.listBaseForms(page.output.entries),
    }
  }

  private listBaseForms(entries: v.InferOutput<typeof Entry>[]): BaseForm[] {
    return entries.flatMap(({ partOfSpeech, senses }) =>
      senses
        .filter((sense) => this.isForm(sense))
        .flatMap((sense) => BASE_FORM.exec(sense.definition)?.[1] ?? [])
        .map((word) => ({ word, partOfSpeech })),
    )
  }

  private isForm(sense: v.InferOutput<typeof Sense>): boolean {
    return [sense, ...sense.subsenses].some((item) => item.tags.includes(FORM_TAG))
  }

  private groupEntries(
    word: string,
    { entries, source }: v.InferOutput<typeof Page>,
  ): DictionaryEntry[] {
    const definitionsByPart = new Map<string, Set<string>>()
    for (const entry of entries) {
      const definitions = definitionsByPart.get(entry.partOfSpeech) ?? new Set()
      for (const sense of entry.senses) {
        if (!this.isForm(sense)) {
          definitions.add(sense.definition)
        }
      }
      definitionsByPart.set(entry.partOfSpeech, definitions)
    }

    return Array.from(definitionsByPart, ([partOfSpeech, definitions]) => ({
      word,
      partOfSpeech,
      definitions: [...definitions].slice(0, this.options.maxDefinitions),
      sourceUrl: source.url,
    })).filter((entry) => entry.definitions.length > 0)
  }
}
