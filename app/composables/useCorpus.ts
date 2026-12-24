import { computed, toValue } from 'vue'
import type { MaybeRefOrGetter, Ref } from 'vue'
import type {
  CefrLevel,
  CorpusManifest,
  Story,
  StoryDirection,
  StoryListItem,
  WordIndex,
} from '~~/shared/types/corpus'
import { orientStory } from '~~/shared/utils/orient-story'

import type { AsyncDataRequestStatus } from '#app'
import { useFirstLoadStore } from '~/stores/first-load'

interface CorpusLevelOptions {
  /** ISO 639-1 language code. */
  language: MaybeRefOrGetter<string>
  /** CEFR level. */
  level: MaybeRefOrGetter<CefrLevel>
}

interface StoryOptions extends CorpusLevelOptions {
  /** Story to open. @default the first story of the level */
  storyId?: MaybeRefOrGetter<string | undefined>
  /** Side of the story to type. */
  direction: MaybeRefOrGetter<StoryDirection>
}

// Hosts serve `public/` in front of the app server, so stories are fetched in the browser only.

/** Load story counts and sources. Part of the static pages, since they are the same for everyone. */
export function useCorpusManifest() {
  return useAsyncData<CorpusManifest>('corpus-manifest', () => $fetch('/api/corpus'), {
    default: () => ({ sources: [], languages: [] }),
  })
}

/** Load the alphabetical word list of a language. */
export function useWordIndex(language: MaybeRefOrGetter<string>) {
  const path = computed(() => `/corpus/${toValue(language)}/words.json`)
  const request = useAsyncData(path, () => $fetch<WordIndex>(path.value), {
    server: false,
    default: () => ({ sentences: [], words: [] }),
  })
  waitForRequest(request.status)
  return request
}

/** Load the stories of one level. */
export function useCorpusLevel(options: CorpusLevelOptions) {
  const path = computed(() => `${formatLevelPath(options)}/index.json`)
  const {
    data: stories,
    error,
    status,
  } = useAsyncData(path, () => $fetch<StoryListItem[]>(path.value), {
    server: false,
    default: () => [],
  })
  waitForRequest(status)
  return { stories, error, status }
}

/** Load the stories of one level and open one of them. */
export function useStory(options: StoryOptions) {
  const { stories, error: listError } = useCorpusLevel(options)
  const details = computed(() => {
    const storyId = toValue(options.storyId)
    return storyId ? stories.value.find((item) => item.id === storyId) : stories.value[0]
  })
  const path = computed(() =>
    details.value ? `${formatLevelPath(options)}/${details.value.id}.json` : '',
  )
  const { data, error: storyError } = useAsyncData(
    () => path.value || 'no-story',
    async () => (path.value ? $fetch<Story>(path.value) : null),
    { server: false, default: () => null },
  )
  const story = computed(() =>
    data.value ? orientStory(data.value, toValue(options.direction)) : null,
  )
  /** True when a request failed, or when a saved link names a story that no longer exists. */
  const hasFailed = computed(() => {
    const isMissing = stories.value.length > 0 && !details.value
    return isMissing || Boolean(listError.value ?? storyError.value)
  })
  useFirstLoadStore().waitFor(() => hasFailed.value || Boolean(story.value))
  return { stories, details, story, hasFailed }
}

/** Keep the loading screen until a request has finished, or failed. */
function waitForRequest(status: Ref<AsyncDataRequestStatus>) {
  useFirstLoadStore().waitFor(() => status.value === 'success' || status.value === 'error')
}

/** Folder that holds the stories of one level. */
export function formatLevelPath(options: CorpusLevelOptions): string {
  return `/corpus/${toValue(options.language)}/${toValue(options.level).toLowerCase()}`
}
