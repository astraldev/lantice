import { secondsToMilliseconds } from 'date-fns'
import { LRUCache } from 'lru-cache'

import type { DictionaryPage, DictionaryProvider } from './dictionary-provider'

interface CachedDictionaryOptions {
  /** Maximum number of pages to keep. */
  cachePages: number
  /** Time to keep a page. */
  cacheSeconds: number
}

/** Caches the pages of another dictionary. Failed lookups are not cached. */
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
    // Cloudflare does not let one request wait for another's fetch, so only finished pages are
    // shared.
    const page = await this.provider.find(word, language)
    this.pages.set(key, page)
    return page
  }
}
