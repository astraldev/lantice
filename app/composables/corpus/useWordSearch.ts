import { useFuse } from '@vueuse/integrations/useFuse'
import { computed } from 'vue'
import type { MaybeRefOrGetter } from 'vue'

interface WordSearchOptions<TEntry> {
  /** Search text. An empty one finds every word. */
  query: MaybeRefOrGetter<string>
  /** Words to search. */
  entries: MaybeRefOrGetter<TEntry[]>
  /** Maximum number of words to find. An empty search ignores it. */
  limit?: number
}

/** Search a list of words, which forgives small typos, capitals and accents. */
export function useWordSearch<TEntry extends { word: string }>(
  options: WordSearchOptions<TEntry>,
) {
  const { results } = useFuse(options.query, options.entries, {
    fuseOptions: { keys: ['word'], threshold: 0.3, ignoreDiacritics: true },
    resultLimit: options.limit,
    matchAllWhenSearchEmpty: true,
  })
  return computed(() => results.value.map((result) => result.item))
}
