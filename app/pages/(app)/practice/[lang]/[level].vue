<script setup lang="ts">
import { defaultWindow, useEventListener } from '@vueuse/core'
import { computed, shallowRef, useTemplateRef, watch } from 'vue'
import { CEFR_LEVELS, ENGLISH } from '~~/shared/data/languages'

import { useConfetti } from '~/composables/useConfetti'
import { useStory } from '~/composables/useCorpus'
import { useDictionary } from '~/composables/useDictionary'
import { usePageQuery } from '~/composables/usePageQuery'
import { usePageSeo } from '~/composables/usePageSeo'
import { usePracticeRun } from '~/composables/usePracticeRun'
import { usePracticeWords } from '~/composables/usePracticeWords'
import { useTypingRoom } from '~/composables/useTypingRoom'
import { usePracticeHistoryStore } from '~/stores/practice/practice-history'
import { useAccountStore } from '~/stores/profile/account'
import { deservesConfetti } from '~/utils/practice/metrics'
import {
  findCefrLevel,
  findSupportedLanguage,
  formatPracticePath,
  readDirection,
} from '~/utils/practice/route'
import { formatProgressKey } from '~/utils/storage/snapshot'
import { formatElapsedDuration } from '~/utils/time'

definePageMeta({
  layout: 'practice',
  validate(route) {
    const hasLanguage = findSupportedLanguage(String(route.params.lang)) !== undefined
    return hasLanguage && findCefrLevel(String(route.params.level)) !== undefined
  },
})

const route = useRoute()
const { readQuery } = usePageQuery()

const accountStore = useAccountStore()
const historyStore = usePracticeHistoryStore()
const dictionary = useDictionary()
const practiceWords = usePracticeWords()
/** Word tapped last, so an answer for an earlier tap does not open over it. */
let lookedUpWord = ''

const language = computed(() => findSupportedLanguage(String(route.params.lang)))
const level = computed(
  () => findCefrLevel(String(route.params.level)) ?? CEFR_LEVELS[0]?.code ?? 'A1',
)

const direction = computed(() => readDirection(readQuery('to')))

const { stories, details, story, hasFailed } = useStory({
  language: () => String(route.params.lang),
  level,
  direction,
  storyId: () => readQuery('story'),
})

const lessonRef = useTemplateRef('lesson')
const canvasRef = useTemplateRef('canvas')
const isReporting = shallowRef(false)
const { celebrate } = useConfetti(() => canvasRef.value?.findActiveTile())
const {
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
} = usePracticeRun({
  story,
  isHeld: isReporting,
  onSentenceFinished(share) {
    if (deservesConfetti(share)) {
      void celebrate({ particleCount: 6, spread: 70, startVelocity: 9, ticks: 70 })
    }
  },
})
useEventListener(() => defaultWindow?.visualViewport, ['resize', 'scroll'], measureKeyboard)

/** Height that an iPhone keyboard covers. Other phones shorten the page instead. */
const keyboardInset = shallowRef(0)
const roomHeight = useTypingRoom({
  lesson: lessonRef,
  tools: useTemplateRef('tools'),
  keyboardInset,
})

const languageName = computed(() => language.value?.name ?? '')
const typedName = computed(() =>
  direction.value === 'to-english' ? ENGLISH.name : languageName.value,
)

const accents = computed(() =>
  direction.value === 'to-english' ? [] : (language.value?.accents ?? []),
)
const showsAccentBar = computed(
  () => accountStore.preferences.strictAccents && accents.value.length > 0,
)

const storyTitle = computed(() => details.value?.title ?? '')
const levelSummary = CEFR_LEVELS.find(({ code }) => code === level.value)?.summary ?? ''
const levelLabel = computed(() => `${languageName.value} ${level.value}`)

/** Between parts the header still shows the one just finished. */
const shownPartIndex = computed(() => partIndex.value - (isBetweenParts.value ? 1 : 0))
/** The part being practiced, which a short story fills alone. */
const part = computed(() => parts.value.at(shownPartIndex.value) ?? { start: 0, end: 0 })
const partSentenceCount = computed(() => part.value.end - part.value.start)
const partLabel = computed(() =>
  parts.value.count > 1 ? `Part ${shownPartIndex.value + 1} of ${parts.value.count}` : '',
)
/** Between parts the cursor already waits in the next part, so the finished one reads as full. */
const sentenceInPart = computed(() =>
  isBetweenParts.value
    ? partSentenceCount.value
    : session.sentenceIndex - part.value.start + 1,
)
const sentenceLabel = computed(() =>
  partSentenceCount.value > 0 ? `${sentenceInPart.value} / ${partSentenceCount.value}` : '',
)
/** The sentence to read changes together with the words below it. */
const readIndex = computed(() => canvasRef.value?.view.sentenceIndex ?? session.sentenceIndex)
const progressPercent = computed(() => {
  if (session.isCompleted || isBetweenParts.value) {
    return 100
  }
  return (
    ((session.sentenceIndex - part.value.start) / Math.max(partSentenceCount.value, 1)) * 100
  )
})

const canPause = computed(
  () => story.value !== null && !session.isCompleted && !isBetweenParts.value,
)
const formattedDuration = computed(() =>
  accountStore.preferences.showTimer
    ? formatElapsedDuration(timer.activeDurationMs)
    : undefined,
)
/** A story is open and not finished. Only then does the page fit the screen of a phone. */
const isTyping = computed(() => canPause.value && !hasFailed.value)
/** The words are on screen with no dialog over them, so the field can have the focus. */
const takesKeys = computed(
  () => isReady.value && isTyping.value && !dictionary.isOpen.value && !isReporting.value,
)

const reportPlace = computed(() => ({
  storyId: story.value?.id ?? '',
  direction: direction.value,
  sentence: session.sentenceIndex,
  word: session.resumeWordIndex,
  expected: session.activeTokens[session.wordIndex]?.text ?? '',
  typed: session.currentInput,
}))

const skipButton = computed(() =>
  session.isRevealed
    ? ({ action: 'next-sentence', label: 'Next', variant: 'primary' } as const)
    : ({ action: 'skip-word', label: 'Skip word', variant: 'secondary' } as const),
)

const isKeyboardOpen = computed(() => isTyping.value && keyboardInset.value > 0)
const pageStyle = computed(() => ({ '--keyboard-inset': `${keyboardInset.value}px` }))

const nextStoryPath = computed(() => {
  const position = stories.value.findIndex((item) => item.id === details.value?.id)
  const next = stories.value[position + 1]
  return next
    ? formatPracticePath({
        language: next.language,
        level: next.level,
        storyId: next.id,
        direction: direction.value,
      })
    : ''
})

const isLevelFinished = computed(() =>
  stories.value.every(
    (item) =>
      item.id === details.value?.id ||
      historyStore.finishedKeys.has(
        formatProgressKey({ storyId: item.id, direction: direction.value }),
      ),
  ),
)

function measureKeyboard() {
  const viewport = defaultWindow?.visualViewport
  // A zoomed page shrinks the visible area too, and that is not a keyboard.
  if (!defaultWindow || !viewport || viewport.scale !== 1) {
    keyboardInset.value = 0
    return
  }
  const covered = defaultWindow.innerHeight - viewport.height - viewport.offsetTop
  keyboardInset.value = Math.max(0, Math.round(covered))
}

/** A typed English word opens the word of the story's language that it stands for, when one is found. */
async function lookUp(word: string) {
  const current = story.value
  const sentence = session.activeSentence
  if (!current || !sentence) {
    return
  }
  lookedUpWord = word
  const found = await practiceWords.read({ word, gloss: '', sentence }, current)
  // A word tapped while this one was being found wins.
  if (lookedUpWord !== word) {
    return
  }
  if (found && found.language !== current.typed.language) {
    dictionary.open({ word: found.word, language: found.language, reference: word })
    return
  }
  dictionary.open({ word, language: current.typed.language })
}

function insertAccent(char: string) {
  // The button stands in for the letter that was refused.
  if (session.wrongLetter) {
    session.backspace()
  }
  type(char)
  canvasRef.value?.focusInput()
}

// The next story has the same path, so the page would stay where the summary was scrolled to.
watch(
  [isReady, () => session.isCompleted, isBetweenParts],
  () => window.scrollTo({ top: 0 }),
  {
    flush: 'post',
  },
)
watch(takesKeys, () => canvasRef.value?.focusInput(), { flush: 'post' })

usePageSeo({
  title: `${levelLabel.value} stories`,
  description: `Translate short ${languageName.value} stories word by word. ${levelSummary}`,
})
</script>

<template>
  <div
    class="flex flex-1 flex-col compact:data-typing:h-[calc(100dvh-var(--keyboard-inset))] compact:data-typing:flex-none"
    :data-typing="isTyping || undefined"
    :data-keyboard-open="isKeyboardOpen || undefined"
    :style="pageStyle"
  >
    <SiteHeader v-if="session.isCompleted" />
    <PracticeHeader
      v-else
      :title="storyTitle"
      :level-label="levelLabel"
      :formatted-duration="formattedDuration"
      :progress-percent="progressPercent"
      :sentence-label="sentenceLabel"
      :part-label="partLabel"
      :can-pause="canPause"
      @paused="timer.pause"
    />

    <main
      id="main-content"
      class="mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 py-8 sm:px-8 compact:min-h-0 compact:pt-4 compact:pb-3"
    >
      <section
        v-if="hasFailed"
        data-view="story-error"
        class="flex flex-col items-start gap-4"
      >
        <h2 class="text-2xl font-semibold">This story did not load</h2>
        <p class="text-(--ink-secondary)">
          It may have been removed. Pick another one, or check your connection.
        </p>
        <UiButton data-action="back-to-stories" variant="primary" to="/practice"
          >Back to stories</UiButton
        >
      </section>

      <p v-else-if="!story" class="text-(--ink-secondary)" role="status">Opening story…</p>

      <PracticePartBreak
        v-else-if="isBetweenParts"
        :story-title="storyTitle"
        :finished-part="shownPartIndex + 1"
        :part-count="parts.count"
        @continued="startNextPart"
      />

      <PracticeStorySummary
        v-else-if="session.isCompleted"
        :story="story"
        :session="session"
        :active-duration-ms="timer.activeDurationMs"
        :language-name="typedName"
        :level-label="levelLabel"
        :is-level-finished="isLevelFinished"
        :next-story-path="nextStoryPath"
        @restarted="restart"
      />

      <template v-else>
        <div
          ref="lesson"
          class="my-auto flex flex-col gap-8 pb-8 compact:my-0 compact:min-h-0 compact:flex-1 compact:justify-center compact:gap-3 compact:pb-0"
        >
          <PracticeSourceStoryPane
            :story="story"
            :active-sentence-index="readIndex"
            :is-leaving="canvasRef?.isLeaving"
          />
          <PracticeTranslationCanvas
            ref="canvas"
            :session="session"
            :language-label="typedName"
            :language-code="story.typed.language"
            :dir="story.typed.dir"
            :show-word-slots="accountStore.preferences.showWordSlots"
            :is-paused="timer.isPaused"
            :room-height="roomHeight"
            @typed="type"
            @skipped="skip"
            @peeked="peek"
            @picked="lookUp"
            @paused="timer.pause"
          />
        </div>

        <div
          ref="tools"
          data-view="typing-tools"
          class="sticky bottom-3 z-10 flex shrink-0 flex-col gap-2 text-sm max-sm:panel max-sm:border max-sm:border-(--border-subtle) max-sm:p-2 max-sm:shadow-lg sm:text-base compact:mt-3"
        >
          <PracticeAccentBar
            v-if="showsAccentBar"
            :characters="accents"
            :label="`${languageName} special characters`"
            @inserted="insertAccent"
          />
          <div class="flex gap-2">
            <UiButton
              :data-action="skipButton.action"
              :variant="skipButton.variant"
              button-class="flex-1 whitespace-nowrap max-sm:px-3 sm:flex-none"
              @mousedown.prevent
              @click="skip"
            >
              <span>{{ skipButton.label }}</span>
              <UiKeyHint name="Tab" class="max-sm:hidden" />
            </UiButton>
            <UiButton
              data-action="show-letter"
              :disabled="session.isRevealed"
              button-class="flex-1 whitespace-nowrap max-sm:order-1 max-sm:px-3 sm:mr-auto sm:flex-none"
              @mousedown.prevent
              @click="peek"
            >
              <span>Show letter</span>
              <UiKeyHint name="Alt" class="max-sm:hidden" />
            </UiButton>
            <PracticeReportDialog v-model:open="isReporting" :place="reportPlace" />
          </div>
        </div>
      </template>
    </main>

    <SiteUpdateToast v-if="session.isCompleted" />
    <PracticePauseDialog
      v-model:open="timer.isPaused"
      :has-accents="accents.length > 0"
      :story-title="storyTitle"
      @restarted="restart"
    />
  </div>
</template>
