import { storeToRefs } from 'pinia'
import { computed, onMounted, ref, watch } from 'vue'
import type { Ref } from 'vue'
import type { Story } from '~~/shared/types/corpus'
import { formatWordKey } from '~~/shared/utils/wordKey'

import { useDictionary } from '~/composables/useDictionary'
import { useSessionTimer } from '~/composables/useSessionTimer'
import { useTranslationSession } from '~/composables/useTranslationSession'
import { useAccountStore } from '~/stores/account'
import { usePracticeHistoryStore } from '~/stores/practiceHistory'
import { useSkippedWordsStore } from '~/stores/skippedWords'

/** Run a story from first keystroke to summary, saving and resuming progress on this device. */
export function usePracticeRun(story: Ref<Story | null>) {
  const historyStore = usePracticeHistoryStore()
  const skippedWordsStore = useSkippedWordsStore()
  const dictionary = useDictionary()
  const { strictAccents } = storeToRefs(useAccountStore())

  const session = useTranslationSession({ story, strictAccents })
  const timer = useSessionTimer({
    isCompleted: session.isCompleted,
    isHeld: dictionary.isOpen,
  })
  const isReady = ref(false)

  const skippedKeys = computed(() =>
    session.skippedRecords.value.map((entry) =>
      formatWordKey(entry.sentenceIndex, entry.wordIndex),
    ),
  )

  async function save() {
    const current = story.value
    if (!current) return
    await historyStore.saveSession({
      storyId: current.id,
      storyTitle: current.title,
      language: current.language,
      level: current.level,
      sentenceIndex: session.sentenceIndex.value,
      sentenceCount: current.sentences.length,
      wordIndex: session.wordIndex.value,
      activeDurationMs: timer.activeDurationMs.value,
      completed: session.isCompleted.value,
      skippedKeys: skippedKeys.value,
      correctChars: session.correctChars.value,
      totalTypedChars: session.totalTypedChars.value,
      updatedAtMs: Date.now(),
    })
  }

  async function resume(storyId: string) {
    isReady.value = false
    session.reset()
    timer.reset()

    const saved = await historyStore.findSession(storyId)
    if (story.value?.id !== storyId) return

    if (saved && !saved.completed) {
      const restored = session.restore({
        sentenceIndex: saved.sentenceIndex,
        wordIndex: saved.wordIndex,
        skippedKeys: saved.skippedKeys ?? [],
        correctChars: saved.correctChars ?? 0,
        totalTypedChars: saved.totalTypedChars ?? 0,
      })
      if (restored) timer.restore(saved.activeDurationMs)
    }
    isReady.value = true
  }

  function canPlay() {
    return isReady.value && !timer.isPaused.value && !session.isCompleted.value
  }

  function type(char: string) {
    if (!canPlay()) return
    timer.start()
    const previousCount = session.completedKeys.value.length
    session.typeChar(char)
    if (session.completedKeys.value.length !== previousCount) void save()
  }

  function peek() {
    if (!canPlay()) return
    timer.start()
    session.peek()
  }

  function skip() {
    if (!canPlay() || !story.value) return
    timer.start()
    session.skip()
    const latest = session.skippedRecords.value.at(-1)
    if (latest) {
      void skippedWordsStore.recordSkippedWord({
        language: story.value.language,
        level: story.value.level,
        word: latest.word,
        gloss: latest.gloss,
        sourceSentence: latest.sourceSentence,
      })
    }
    void save()
  }

  function restart() {
    session.reset()
    timer.reset()
  }

  watch(timer.isPaused, (paused) => {
    if (paused) void save()
  })

  onMounted(() => {
    watch(
      () => story.value?.id,
      (storyId) => {
        if (storyId) void resume(storyId)
      },
      { immediate: true },
    )
  })

  return { session, timer, skippedKeys, isReady, type, peek, skip, restart }
}
