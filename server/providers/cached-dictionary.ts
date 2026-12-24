import { secondsToMilliseconds } from 'date-fns'
import { LRUCache } from 'lru-cache'

import type { DictionaryPage, DictionaryProvider } from './dictionary-provider'

interface CachedDictionaryOptions {
  /** Most pages to remember. */
  cachePages: number
  /** How long to remember a page. */
  cacheSeconds: number
}

/** Remembers the pages that another dictionary found. A failure is not remembered. */
export class CachedDictionary implements DictionaryProvider {
  private readonly provider: DictionaryProvider
  private readonly pages: LRUCache<string, DictionaryPage>

  constructor(provider: DictionaryProvider, options: CachedDictionaryOptions) {
    this.provider = provider
    this.pages = new LRUCache({
      max: options.cachePages,
      ttl: secondsToMilliseconds(options.cacheSeconds),
    })
  }

  async find(word: string, language: string): Promise<DictionaryPage> {
    const key = `${language}/${word}`
    const known = this.pages.get(key)
    if (known) {
      return known
    }
    // Two visitors never share an unfinished request, which Cloudflare does not allow.
    const page = await this.provider.find(word, language)
    this.pages.set(key, page)
    return page
  }
}
