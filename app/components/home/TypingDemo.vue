<script setup lang="ts">
import { useTimeoutFn } from '@vueuse/core'
import { storeToRefs } from 'pinia'
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { SUPPORTED_LANGUAGES } from '~~/shared/data/languages'
import type { AlignedSentence } from '~~/shared/types/corpus'

import type PracticeTranslationCanvas from '~/components/practice/TranslationCanvas.vue'
import { useTranslationSession } from '~/composables/useTranslationSession'
import { useCourseStore } from '~/stores/practice/course'

const SOURCES = [
  'Thank you very much',
  'Good night',
  'Hello',
  'See you soon',
  'Happy birthday',
]
/** Translations in the order of `SOURCES`, by language code. */
const PHRASES: Record<string, string[]> = {
  fr: ['Merci beaucoup', 'Bonne nuit', 'Bonjour', 'À bientôt', 'Joyeux anniversaire'],
  ja: [
    'ありがとう ございます',
    'おやすみ なさい',
    'こんにちは',
    'またね',
    'お誕生日 おめでとう',
  ],
  no: ['Tusen takk', 'God natt', 'Hei', 'Vi ses snart', 'Gratulerer med dagen'],
  es: ['Muchas gracias', 'Buenas noches', 'Hola', 'Hasta pronto', 'Feliz cumpleaños'],
  de: ['Vielen Dank', 'Gute Nacht', 'Hallo', 'Bis bald', 'Alles Gute zum Geburtstag'],
  ar: ['شكرا جزيلا', 'تصبح على خير', 'مرحبا', 'أراك قريبا', 'عيد ميلاد سعيد'],
}
const NEXT_PHRASE_DELAY_MS = 1400

// canvas-confetti only reads hex colors.
const CONFETTI_COLORS = ['#4f63c6', '#8fa2f5', '#3f9d6b']

function buildDemoSentence(language: string, index: number): AlignedSentence {
  const targetText = PHRASES[language]?.[index] ?? ''
  return {
    index: 0,
    sourceText: SOURCES[index] ?? '',
    targetText,
    tokens: targetText.split(' ').map((text, wordIndex) => ({ index: wordIndex, text })),
  }
}

const { course, language, isReady } = storeToRefs(useCourseStore())

const panelRef = useTemplateRef<HTMLElement>('panel')
const canvasRef = useTemplateRef<InstanceType<typeof PracticeTranslationCanvas>>('canvas')
const phraseIndex = ref(0)
// The saved language is only known in the browser, so nothing is shown and then replaced.
const contentClass = computed(() => (isReady.value ? '' : 'invisible'))
const sentence = computed(() => buildDemoSentence(language.value.code, phraseIndex.value))
const session = useTranslationSession({ sentences: () => [sentence.value] })

const nextPhrase = useTimeoutFn(
  () => {
    phraseIndex.value = (phraseIndex.value + 1) % SOURCES.length
    session.restore()
  },
  NEXT_PHRASE_DELAY_MS,
  { immediate: false },
)

async function celebrate() {
  const panel = panelRef.value
  if (!panel) {
    return
  }
  const { default: confetti } = await import('canvas-confetti')
  const bounds = panel.getBoundingClientRect()
  await confetti({
    particleCount: 45,
    spread: 60,
    startVelocity: 26,
    scalar: 0.8,
    ticks: 120,
    colors: CONFETTI_COLORS,
    disableForReducedMotion: true,
    origin: {
      x: (bounds.left + bounds.width / 2) / window.innerWidth,
      y: (bounds.top + bounds.height / 2) / window.innerHeight,
    },
  })
}

function showLetter() {
  session.peek()
  canvasRef.value?.focusInput()
}

async function focusDemo() {
  await nextTick()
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
    void celebrate()
  },
)
</script>

<template>
  <section ref="panel" aria-label="Try it" class="flex flex-col gap-5 panel p-5 sm:p-6">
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

    <div class="flex items-center justify-between gap-3">
      <UiButton @mousedown.prevent @click="showLetter">Show next letter</UiButton>
      <span
        :class="contentClass"
        class="relative inline-flex items-center text-(--ink-secondary)"
      >
        <Icon
          name="lucide:languages"
          class="pointer-events-none absolute left-3 size-4"
          aria-hidden="true"
        />
        <select
          v-model="course.language"
          aria-label="Language to practice"
          @change="focusDemo"
          class="min-h-11 cursor-pointer appearance-none rounded-lg bg-transparent pr-3 pl-9 text-[0.9375rem] transition-colors hover:text-(--ink-primary)"
        >
          <option
            v-for="item in SUPPORTED_LANGUAGES"
            :key="item.code"
            :value="item.code"
            class="bg-(--surface-elevated) text-(--ink-primary)"
          >
            {{ item.name }}
          </option>
        </select>
      </span>
    </div>
    <p v-if="session.isCompleted" class="sr-only" role="status">Correct</p>
  </section>
</template>
