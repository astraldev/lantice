import { computed } from 'vue'

import type { CorpusManifest } from '#shared/types/corpus'

/**
 * Read the story counts and sources. They are the same for everyone, so the build writes them
 * into each page that calls this. When they do not load, both lists are empty.
 */
export function useCorpusCatalog() {
  const catalog = useAsyncData('corpus-catalog', () => $fetch<CorpusManifest>('/api/corpus'), {
    default: () => ({ sources: [], languages: [] }),
  })

  const languages = computed(() => catalog.data.value.languages)
  const sources = computed(() => catalog.data.value.sources)

  function findLanguage(code: string) {
    return languages.value.find((item) => item.code === code)
  }

  return { languages, sources, error: catalog.error, findLanguage }
}
