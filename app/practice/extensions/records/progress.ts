import { shallowRef, watch } from 'vue'

import type { PlayableStory } from '#shared/types/corpus'
import type { PracticeExtension } from '~/practice/extensions/practice-extension'
import { hasPlace, usePracticeHistoryStore } from '~/practice/stores/records/practice-history'
import { useTypingStore } from '~/practice/stores/typing'

/** Save the place in the open story. */
export function createProgressExtension(): PracticeExtension {
  const historyStore = usePracticeHistoryStore()
  const typing = useTypingStore('session')

  const isOpen = shallowRef(false)

  async function saveStory(current: PlayableStory) {
    const saved = typing.save()
    await historyStore.saveSession({
      activeDurationMs: 0,
      ...saved,
      // Typed English words are not words of the practiced language.
      typedWords: current.direction === 'from-english' ? saved.typedWords : [],
      storyId: current.id,
      direction: current.direction,
      storyTitle: current.title,
      language: current.language,
      level: current.level,
      sentenceCount: current.sentences.length,
      completed: typing.core.isCompleted,
      updatedAtMs: Date.now(),
    })
  }

  // Saves after every word, and when typing is blocked, since the person may leave then.
  watch(
    [
      () => typing.core.sentenceIndex,
      () => typing.core.wordIndex,
      () => typing.core.isRevealed,
      () => typing.core.isCompleted,
      () => typing.isHeld,
    ],
    (progress) => {
      const story = typing.story
      if (!isOpen.value || !story) {
        return
      }
      // A story that is only opened is not saved. One that is started over replaces its old place.
      const replacesPlace = hasPlace(
        historyStore.findSession({ storyId: story.id, direction: story.direction }),
      )
      if (progress.some(Boolean) || replacesPlace) {
        void saveStory(story)
      }
    },
  )

  return {
    onOpen() {
      isOpen.value = true
    },
    onClose() {
      isOpen.value = false
    },
  }
}
