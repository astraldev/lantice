import { computed, toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'
import type {
  CefrLevel,
  CorpusLevelIndex,
  CorpusManifest,
  Story,
  WordIndex,
} from '~~/shared/types/corpus'

import type { AsyncDataRequestStatus } from '#app'

/** Options for loading a language and CEFR level story collection. */
export interface CorpusLevelOptions {
  /** ISO 639-1 target language code. */
  language: MaybeRefOrGetter<string>
  /** CEFR proficiency level. */
  level: MaybeRefOrGetter<CefrLevel>
  /** Optional story identifier to select within the level. */
  storyId?: MaybeRefOrGetter<string | undefined>
}

// Hosts serve `public/` in front of the app server, so stories are fetched in the browser only.

/** Load story counts and sources. Rendered on the server, since they are the same for everyone. */
export function useCorpusManifest() {
  return useAsyncData<CorpusManifest>(
    'corpus-manifest',
    () => $fetch<CorpusManifest>('/api/corpus'),
    {
      default: () => ({
        version: '1.0.0',
        generatedAt: '',
        totalStories: 0,
        sources: [],
        languages: [],
      }),
    },
  )
}

/** Load the alphabetical word list for a language from `public/corpus/`. */
export function useWordIndex(language: MaybeRefOrGetter<string>) {
  return useAsyncData<WordIndex>(
    () => `word-index:${toValue(language)}`,
    () => $fetch<WordIndex>(`/corpus/${toValue(language)}/words.json`),
    { server: false, default: () => ({ sentences: [], words: [] }) },
  )
}

/** Load a CEFR level's story index and the active story payload from `public/corpus/`. */
export function useCorpusLevel(options: CorpusLevelOptions) {
  const normalizedLang = computed(() => toValue(options.language).toLowerCase())
  const normalizedLevel = computed(() => toValue(options.level).toLowerCase())
  const indexPath = computed(
    () => `/corpus/${normalizedLang.value}/${normalizedLevel.value}/index.json`,
  )

  const indexResult = useAsyncData<CorpusLevelIndex | null>(
    () => `corpus-index:${normalizedLang.value}:${normalizedLevel.value}`,
    () => $fetch<CorpusLevelIndex>(indexPath.value),
    {
      server: false,
      watch: [indexPath],
      default: () => null,
    },
  )

  const stories = computed(() => indexResult.data.value?.stories ?? [])

  const activeStoryMeta = computed(() => {
    const requestedId = toValue(options.storyId)
    if (requestedId) {
      const exact = stories.value.find((item) => item.id === requestedId)
      if (exact) return exact
    }
    return stories.value[0] ?? null
  })

  const activeStoryPath = computed(() => activeStoryMeta.value?.storyPath ?? '')

  const storyResult = useAsyncData<Story | null>(
    () => `corpus-story:${activeStoryPath.value || 'none'}`,
    async () => {
      if (!activeStoryPath.value) return null
      return $fetch<Story>(activeStoryPath.value)
    },
    {
      server: false,
      watch: [activeStoryPath],
      default: () => null,
    },
  )

  return {
    levelIndex: indexResult.data,
    stories,
    activeStoryMeta,
    story: storyResult.data,
    pending: computed(
      () => isWaiting(indexResult.status.value) || isWaiting(storyResult.status.value),
    ),
    error: computed(() => indexResult.error.value ?? storyResult.error.value),
  }
}

function isWaiting(status: AsyncDataRequestStatus): boolean {
  return status === 'idle' || status === 'pending'
}
