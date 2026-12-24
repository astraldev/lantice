import type { DictionaryProvider } from '~~/server/providers/dictionary-provider'
import { FreeDictionary } from '~~/server/providers/free-dictionary'

let dictionary: DictionaryProvider | undefined

/**
 * The dictionary this app asks. It remembers the pages it read, so words that share a base form ask
 * for that form once.
 */
export function getDictionary(): DictionaryProvider {
  if (!dictionary) {
    const { cacheSeconds, ...options } = useRuntimeConfig().dictionary
    const provider = new FreeDictionary(options)
    const find = (word: string, language: string) => provider.find(word, language)
    dictionary = {
      find: defineCachedFunction(find, {
        name: 'dictionary',
        maxAge: cacheSeconds,
        swr: false,
      }),
    }
  }
  return dictionary
}
