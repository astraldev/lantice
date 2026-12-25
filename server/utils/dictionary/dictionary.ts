import { once } from 'es-toolkit'
import { CachedDictionary } from '~~/server/providers/cached-dictionary'
import type { DictionaryProvider } from '~~/server/providers/dictionary-provider'
import { FreeDictionary } from '~~/server/providers/free-dictionary'

/** Return the dictionary of the app. All visitors share its cache. */
export const getDictionary = once((): DictionaryProvider => {
  const options = useRuntimeConfig().dictionary
  return new CachedDictionary(new FreeDictionary(options), options)
})
