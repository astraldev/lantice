<script setup lang="ts">
import { useTimeoutFn } from '@vueuse/core'
import { storeToRefs } from 'pinia'
import { computed, ref, useTemplateRef, watch } from 'vue'
import { DEMO_PHRASES } from '~~/shared/data/demo-phrases'
import type { DemoPhrase } from '~~/shared/data/demo-phrases'
import type { AlignedSentence, LanguageCode } from '~~/shared/types/corpus'

import type PracticeTranslationCanvas from '~/components/practice/TranslationCanvas.vue'
import { useConfetti } from '~/composables/useConfetti'
import { useTranslationSession } from '~/composables/useTranslationSession'
import { useCourseStore } from '~/stores/practice/course'

function buildSentence(phrase: DemoPhrase, language: LanguageCode): AlignedSentence {
  const targetText = phrase.translations[language]
  return {
    index: 0,
    sourceText: phrase.sourceText,
    targetText,
    tokens: targetText.split(' ').map((text, index) => ({ index, text })),
  }
}

const { demo } = useAppConfig()
const { language, isReady } = storeToRefs(useCourseStore())

const panelRef = useTemplateRef<HTMLElement>('panel')
const canvasRef = useTemplateRef<InstanceType<typeof PracticeTranslationCanvas>>('canvas')
const { celebrate } = useConfetti(panelRef)
const phraseIndex = ref(0)
// The saved language is only known in the browser, so nothing is shown and then replaced.
const contentClass = computed(() => (isReady.value ? '' : 'invisible'))
const phrase = computed(() => DEMO_PHRASES[phraseIndex.value] ?? DEMO_PHRASES[0])
const sentence = computed(() => buildSentence(phrase.value, language.value.code))
const session = useTranslationSession({ sentences: () => [sentence.value] })

const nextPhrase = useTimeoutFn(
  () => {
    phraseIndex.value = (phraseIndex.value + 1) % DEMO_PHRASES.length
    session.restore()
  },
  demo.nextPhraseDelayMs,
  { immediate: false },
)

function showLetter() {
  session.peek()
  canvasRef.value?.focusInput()
}

watch(language, () => {
  nextPhrase.stop()
  session.restore()
})

watch(
  () => session.isCompleted,
  (completed) => {
    if (!completed) {
      return
    }
    nextPhrase.start()
    void celebrate({ particleCount: 45, spread: 60, startVelocity: 26 })
  },
)
</script>

<template>
  <section ref="panel" aria-label="Try it" class="flex flex-col gap-5">
    <p :class="contentClass" class="text-xl font-medium tracking-tight" aria-live="polite">
      “{{ sentence.sourceText }}” in {{ language.name }}
    </p>

    <PracticeTranslationCanvas
      ref="canvas"
      :class="contentClass"
      :session="session"
      :captures-tab="false"
      :has-hint="false"
      :language-label="language.name"
      :language-code="language.code"
      :dir="language.dir"
      @typed="session.typeChar"
      @peeked="showLetter"
    />

    <UiButton class="self-start" @mousedown.prevent @click="showLetter"
      >Show next letter</UiButton
    >
    <p v-if="session.isCompleted" class="sr-only" role="status">Correct</p>
  </section>
</template>
