import { computed, onMounted, shallowRef, watch } from 'vue'
import type { Ref } from 'vue'
import type { Story } from '~~/shared/types/corpus'

import { useDictionary } from '~/composables/useDictionary'
import { useSessionTimer } from '~/composables/useSessionTimer'
import { useTranslationSession } from '~/composables/useTranslationSession'
import { usePracticeHistoryStore } from '~/stores/practice/practice-history'
import { useSkippedWordsStore } from '~/stores/practice/skipped-words'
import { useAccountStore } from '~/stores/profile/account'

/** Run a story from first keystroke to summary, saving and resuming progress on this device. */
export function usePracticeRun(story: Ref<Story | null>) {
  const accountStore = useAccountStore()
  const historyStore = usePracticeHistoryStore()
  const skippedWordsStore = useSkippedWordsStore()
  const dictionary = useDictionary()

  const session = useTranslationSession({
    sentences: () => story.value?.sentences ?? [],
    strictAccents: () => accountStore.preferences.strictAccents,
  })
  const timer = useSessionTimer({
    isCompleted: () => session.isCompleted,
    isHeld: dictionary.isOpen,
  })
  const isReady = shallowRef(false)
  const canPlay = computed(() => isReady.value && !timer.isPaused && !session.isCompleted)

  async function save() {
    const current = story.value
    if (!current) {
      return
    }
    await historyStore.saveSession({
      storyId: current.id,
      storyTitle: current.title,
      language: current.language,
      level: current.level,
      sentenceIndex: session.sentenceIndex,
      sentenceCount: current.sentences.length,
      wordIndex: session.wordIndex,
      activeDurationMs: timer.activeDurationMs,
      completed: session.isCompleted,
      skippedKeys: [...session.skippedKeys],
      correctChars: session.correctChars,
      totalTypedChars: session.totalTypedChars,
      updatedAtMs: Date.now(),
    })
  }

  async function resume(storyId: string) {
    isReady.value = false
    restart()
    const saved = await historyStore.findSession(storyId)
    if (story.value?.id !== storyId) {
      return
    }
    if (saved && !saved.completed && session.restore(saved)) {
      timer.restore(saved.activeDurationMs)
    }
    isReady.value = true
  }

  function type(char: string) {
    if (!canPlay.value) {
      return
    }
    timer.start()
    session.typeChar(char)
  }

  function peek() {
    if (!canPlay.value) {
      return
    }
    timer.start()
    session.peek()
  }

  function skip() {
    if (!canPlay.value || !story.value) {
      return
    }
    timer.start()
    session.skip()
    const { language } = story.value
    const key = session.skippedKeys.at(-1)
    const skipped = session.skippedWords.find((item) => item.key === key)
    if (!skipped) {
      return
    }
    const { word, gloss, sourceSentence } = skipped
    void skippedWordsStore.recordSkippedWord({ language, word, gloss, sourceSentence })
  }

  function restart() {
    session.restore()
    timer.restore()
  }

  // Progress is saved after every word, and when a pause may be the end of the visit.
  watch(
    () => [session.sentenceIndex, session.wordIndex, session.isCompleted, timer.isPaused],
    ([sentence, word, completed, paused]) => {
      if (isReady.value && (sentence || word || completed || paused)) {
        void save()
      }
    },
  )

  onMounted(() => {
    watch(
      () => story.value?.id,
      (storyId) => {
        if (storyId) {
          void resume(storyId)
        }
      },
      { immediate: true },
    )
  })

  return { session, timer, isReady, type, peek, skip, restart }
}
