import { computed, toValue } from 'vue'
import type { MaybeRefOrGetter } from 'vue'
import { CEFR_LEVELS } from '~~/shared/data/languages'
import type { Story, StoryListItem } from '~~/shared/types/corpus'

import { formatLevelPath } from '~/composables/useCorpus'
import { usePracticeHistoryStore } from '~/stores/practice/practice-history'

/** Lower case, so `Le` and `le` count as one word. */
function readWords(story: Story): Set<string> {
  return new Set(
    story.sentences.flatMap((sentence) =>
      sentence.tokens.map((token) => token.text.toLocaleLowerCase(story.language)),
    ),
  )
}

function fetchStory(item: Pick<StoryListItem, 'id' | 'language' | 'level'>) {
  return $fetch<Story>(`${formatLevelPath(item)}/${item.id}.json`)
}

/**
 * Words of a story, in the language practiced, that none of the finished stories of that language
 * used. Empty above the level that `story.newWordsUpToLevel` in the app config names.
 */
export function useNewWords(story: MaybeRefOrGetter<StoryListItem>) {
  const historyStore = usePracticeHistoryStore()
  const { newWordsUpToLevel } = useAppConfig().story
  const lastLevel = CEFR_LEVELS.findIndex((entry) => entry.code === newWordsUpToLevel)

  const isShown = computed(() => {
    const position = CEFR_LEVELS.findIndex((entry) => entry.code === toValue(story).level)
    return position <= lastLevel
  })
  const finishedStories = computed(() => {
    const { id, language } = toValue(story)
    const finished = historyStore.sessions.filter(
      (item) => item.completed && item.language === language && item.storyId !== id,
    )
    const byStory = new Map(
      finished.map((item) => [
        item.storyId,
        { id: item.storyId, language: item.language, level: item.level },
      ]),
    )
    return [...byStory.values()]
  })

  const { data: words } = useAsyncData(
    () => `new-words:${toValue(story).id}:${finishedStories.value.length}`,
    async () => {
      if (!isShown.value) {
        return []
      }
      const [current, finished] = await Promise.all([
        fetchStory(toValue(story)),
        Promise.allSettled(finishedStories.value.map(fetchStory)),
      ])
      // A finished story that cannot be read here, such as offline, adds no known words.
      const known = new Set(
        finished.flatMap((result) =>
          result.status === 'fulfilled' ? [...readWords(result.value)] : [],
        ),
      )
      return [...readWords(current)].filter((word) => !known.has(word))
    },
    { server: false, default: () => [] },
  )

  return words
}
