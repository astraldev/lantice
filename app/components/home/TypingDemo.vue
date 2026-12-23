<script setup lang="ts">
import { useTimeoutFn } from '@vueuse/core'
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import type { Story } from '~~/shared/types/corpus'
import { formatWordKey } from '~~/shared/utils/wordKey'

import type PracticeTranslationCanvas from '~/components/practice/TranslationCanvas.vue'
import { useTranslationSession } from '~/composables/useTranslationSession'

interface DemoLanguage {
  /** ISO 639-1 language code. */
  code: string
  /** English language name. */
  name: string
  /** Translations in the order of `SOURCES`. */
  phrases: string[]
}

const SOURCES = [
  'Thank you very much',
  'Good night',
  'Hello',
  'See you soon',
  'Happy birthday',
]
const FRENCH: DemoLanguage = {
  code: 'fr',
  name: 'French',
  phrases: ['Merci beaucoup', 'Bonne nuit', 'Bonjour', 'À bientôt', 'Joyeux anniversaire'],
}
// Only languages that can be typed on an English keyboard.
const LANGUAGES: DemoLanguage[] = [
  FRENCH,
  {
    code: 'es',
    name: 'Spanish',
    phrases: ['Muchas gracias', 'Buenas noches', 'Hola', 'Hasta pronto', 'Feliz cumpleaños'],
  },
  {
    code: 'de',
    name: 'German',
    phrases: ['Vielen Dank', 'Gute Nacht', 'Hallo', 'Bis bald', 'Alles Gute zum Geburtstag'],
  },
  {
    code: 'no',
    name: 'Norwegian',
    phrases: ['Tusen takk', 'God natt', 'Hei', 'Vi ses snart', 'Gratulerer med dagen'],
  },
]
const NEXT_PHRASE_DELAY_MS = 1400

// canvas-confetti only reads hex colors.
const CONFETTI_COLORS = ['#4f63c6', '#8fa2f5', '#3f9d6b']

function buildDemoStory(language: DemoLanguage, index: number): Story {
  const text = language.phrases[index] ?? ''
  const source = SOURCES[index] ?? ''
  const words = text.split(' ')
  return {
    id: `demo-${language.code}-${index}`,
    language: language.code,
    languageLabel: language.name,
    level: 'A1',
    title: text,
    sourceTitle: source,
    wordCount: words.length,
    source: { dataset: '', license: '', attributionUrl: '' },
    sentences: [
      {
        index: 0,
        paragraphIndex: 0,
        sourceText: source,
        targetText: text,
        tokens: words.map((word, wordIndex) => ({ index: wordIndex, text: word })),
      },
    ],
  }
}

const panelRef = useTemplateRef<HTMLElement>('panel')
const canvasRef = useTemplateRef<InstanceType<typeof PracticeTranslationCanvas>>('canvas')
const phraseIndex = ref(0)
const languageCode = ref(FRENCH.code)
const language = computed(
  () => LANGUAGES.find((item) => item.code === languageCode.value) ?? FRENCH,
)
const story = computed(() => buildDemoStory(language.value, phraseIndex.value))
const session = useTranslationSession({ story })

const tokens = computed(() => story.value.sentences[0]?.tokens ?? [])
const completedKeys = computed(() =>
  tokens.value
    .filter((token) => session.isCompleted.value || token.index < session.wordIndex.value)
    .map((token) => formatWordKey(0, token.index)),
)

const nextPhrase = useTimeoutFn(
  () => {
    phraseIndex.value = (phraseIndex.value + 1) % SOURCES.length
    session.reset()
  },
  NEXT_PHRASE_DELAY_MS,
  { immediate: false },
)

async function celebrate() {
  const panel = panelRef.value
  if (!panel) return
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

function typeLetter(char: string) {
  if (!session.isCompleted.value) session.typeChar(char)
}

function showLetter() {
  if (!session.isCompleted.value) session.peek()
  canvasRef.value?.focusInput()
}

watch(languageCode, async () => {
  nextPhrase.stop()
  session.reset()
  await nextTick()
  canvasRef.value?.focusInput()
})

watch(session.isCompleted, (completed) => {
  if (!completed) return
  nextPhrase.start()
  void celebrate()
})
</script>

<template>
  <section ref="panel" aria-label="Try it" class="flex flex-col gap-5 panel p-5 sm:p-6">
    <p class="text-xl font-medium tracking-tight" aria-live="polite">
      “{{ story.sourceTitle }}” in {{ language.name }}
    </p>

    <PracticeTranslationCanvas
      ref="canvas"
      :sentence-index="0"
      :word-index="session.wordIndex.value"
      :tokens="tokens"
      :completed-keys="completedKeys"
      :skipped-keys="[]"
      :current-input="session.currentInput.value"
      :is-current-word-complete="session.isWordComplete.value"
      :has-typo-flash="session.hasTypoFlash.value"
      :captures-tab="false"
      :has-hint="false"
      :language-label="language.name"
      :language-code="language.code"
      @typed="typeLetter"
      @backspaced="session.backspace"
      @peeked="showLetter"
    />

    <div class="flex items-center justify-between gap-3">
      <UiButton @mousedown.prevent @click="showLetter">Show next letter</UiButton>
      <span class="relative inline-flex items-center text-(--ink-secondary)">
        <Icon
          name="lucide:languages"
          class="pointer-events-none absolute left-3 size-4"
          aria-hidden="true"
        />
        <select
          v-model="languageCode"
          aria-label="Demo language"
          class="min-h-11 cursor-pointer appearance-none rounded-lg bg-transparent pr-3 pl-9 text-[0.9375rem] transition-colors hover:text-(--ink-primary)"
        >
          <option
            v-for="item in LANGUAGES"
            :key="item.code"
            :value="item.code"
            class="bg-(--surface-elevated) text-(--ink-primary)"
          >
            {{ item.name }}
          </option>
        </select>
      </span>
    </div>
    <p v-if="session.isCompleted.value" class="sr-only" role="status">Correct</p>
  </section>
</template>
