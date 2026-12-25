import type { CorpusManifest } from '#shared/types/corpus'

/**
 * Load story counts and sources. They are the same for everyone, so the build writes them into
 * the pages.
 */
export function useCorpusManifest() {
  return useAsyncData<CorpusManifest>('corpus-manifest', () => $fetch('/api/corpus'), {
    default: () => ({ sources: [], languages: [] }),
  })
}
