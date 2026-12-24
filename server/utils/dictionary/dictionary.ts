import { CachedDictionary } from '~~/server/providers/cached-dictionary'
import type { DictionaryProvider } from '~~/server/providers/dictionary-provider'
import { FreeDictionary } from '~~/server/providers/free-dictionary'

let dictionary: DictionaryProvider | undefined

/** The dictionary this app asks. Every visitor shares the pages it remembers. */
export function getDictionary(): DictionaryProvider {
  if (!dictionary) {
    const options = useRuntimeConfig().dictionary
    dictionary = new CachedDictionary(new FreeDictionary(options), options)
  }
  return dictionary
}
