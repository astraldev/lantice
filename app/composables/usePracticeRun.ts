import { useMediaQuery } from '@vueuse/core'
import { computed, onMounted, shallowRef, watch } from 'vue'
import type { Ref } from 'vue'
import type { PlayableStory } from '~~/shared/types/corpus'
import { readSourceKey } from '~~/shared/utils/word-key'

import { useDictionary } from '~/composables/useDictionary'
import { usePracticeWords } from '~/composables/usePracticeWords'
import type { SkippedWord } from '~/composables/usePracticeWords'
import { useSessionTimer } from '~/composables/useSessionTimer'
import { useTranslationSession } from '~/composables/useTranslationSession'
import { usePracticeHistoryStore } from '~/stores/practice/practice-history'
import { useSkippedWordsStore } from '~/stores/practice/skipped-words'
import { useAccountStore } from '~/stores/profile/account'
import type { TypedShare } from '~/utils/practice/metrics'
import { StoryParts } from '~/utils/practice/story-parts'
import { formatProgressKey } from '~/utils/storage/snapshot'

interface PracticeRunOptions {
  /** Story to run. */
  story: Readonly<Ref<PlayableStory | null>>
  /** A dialog is open, so the clock waits. */
  isHeld: Readonly<Ref<boolean>>
  /** Called when a sentence is done and another one follows. */
  onSentenceFinished: (share: TypedShare) => void
}

/** Run a story from first keystroke to summary, saving and resuming progress on this device. */
export function usePracticeRun({ story, isHeld, onSentenceFinished }: PracticeRunOptions) {
  const accountStore = useAccountStore()
  const historyStore = usePracticeHistoryStore()
  const skippedWordsStore = useSkippedWordsStore()
  const dictionary = useDictionary()
  const practiceWords = usePracticeWords()
  const { partMaxWords } = useAppConfig().story
  /** A part was just finished, and the next one waits to be started. */
  const isBetweenParts = shallowRef(false)

  const session = useTranslationSession({
    sentences: () => story.value?.sentences ?? [],
    strictAccents: () => accountStore.preferences.strictAccents,
    autoAdvance: useMediaQuery('(pointer: coarse)'),
    onSentenceFinished(share) {
      onSentenceFinished(share)
      // Typing into a new part stops at its start. A saved place that opens a part does not.
      if (parts.value.startsPart(session.sentenceIndex)) {
        isBetweenParts.value = true
      }
    },
    onWordTyped(word) {
      // Only words typed in the language practiced can take a word off the list.
      if (story.value?.direction === 'from-english') {
        void skippedWordsStore.recordTypedWord({ language: story.value.language, word })
      }
    },
  })
  const timer = useSessionTimer({
    isCompleted: () => session.isCompleted,
    isHeld: () => isHeld.value || dictionary.isOpen.value || isBetweenParts.value,
    pausesWhenHidden: () => accountStore.preferences.showTimer,
  })
  const isReady = shallowRef(false)
  const progressKey = computed(() => {
    const current = story.value
    return current
      ? formatProgressKey({ storyId: current.id, direction: current.direction })
      : ''
  })
  const parts = computed(() =>
    StoryParts.of(story.value?.sentences ?? [], { maxWords: partMaxWords }),
  )
  const partIndex = computed(() => Math.max(0, parts.value.indexOf(session.sentenceIndex)))
  const canPlay = computed(
    () => isReady.value && !timer.isPaused && !session.isCompleted && !isBetweenParts.value,
  )

  async function save() {
    const current = story.value
    if (!current) {
      return
    }
    await historyStore.saveSession({
      storyId: current.id,
      direction: current.direction,
      storyTitle: current.title,
      language: current.language,
      level: current.level,
      sentenceIndex: session.sentenceIndex,
      sentenceCount: current.sentences.length,
      wordIndex: session.resumeWordIndex,
      activeDurationMs: timer.activeDurationMs,
      completed: session.isCompleted,
      skippedKeys: [...session.skippedKeys],
      correctChars: session.correctChars,
      totalTypedChars: session.totalTypedChars,
      updatedAtMs: Date.now(),
    })
  }

  async function resume(key: string) {
    isReady.value = false
    restart()
    const saved = await historyStore.findSession(key)
    if (progressKey.value !== key) {
      return
    }
    // Positions saved before the story's lines were split no longer match.
    const canResume =
      saved?.completed === false && saved.sentenceCount === story.value?.sentences.length
    if (canResume && session.restore(saved)) {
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
    const skippedCount = session.skippedKeys.length
    session.skip()
    if (session.skippedKeys.length === skippedCount) {
      return
    }
    const key = session.skippedKeys.at(-1)
    const skipped = key && session.skippedWords.find((item) => item.key === readSourceKey(key))
    if (!skipped) {
      return
    }
    void recordSkippedWord(skipped, story.value)
  }

  async function recordSkippedWord(skipped: SkippedWord, current: PlayableStory) {
    const word = await practiceWords.read(skipped, current)
    if (word) {
      await skippedWordsStore.recordSkippedWord(word)
    }
  }

  function restart() {
    isBetweenParts.value = false
    session.restore()
    timer.restore()
  }

  function startNextPart() {
    isBetweenParts.value = false
  }

  // Progress is saved after every word, and when a pause may be the end of the visit.
  watch(
    () => [
      session.sentenceIndex,
      session.wordIndex,
      session.isRevealed,
      session.isCompleted,
      timer.isPaused,
    ],
    (progress) => {
      if (isReady.value && progress.some(Boolean)) {
        void save()
      }
    },
  )

  onMounted(() => {
    watch(
      progressKey,
      (key) => {
        if (key) {
          void resume(key)
        }
      },
      { immediate: true },
    )
  })

  return {
    session,
    timer,
    isReady,
    parts,
    partIndex,
    isBetweenParts,
    type,
    peek,
    skip,
    restart,
    startNextPart,
  }
}
