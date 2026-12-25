import { useLocalStorage } from '@vueuse/core'
import { omit } from 'es-toolkit'
import { defineStore, storeToRefs } from 'pinia'
import { computed, shallowRef } from 'vue'

import { DEMO_PHRASES } from '#shared/data/demo-phrases'
import { ENGLISH } from '#shared/data/languages'
import type { LanguageCode, PlayableText } from '#shared/types/corpus'
import type { TypingPlace } from '~/practice/core/typing-core'
import { createDemoProgressExtension } from '~/practice/extensions/records/demo-progress'
import { useTypingStore } from '~/practice/stores/typing'
import { useSettingsStore } from '~/stores/profile/settings'

interface DemoPlace extends TypingPlace {
  phraseIndex: number
}

/**
 * The story on the home page, typed one phrase at a time. Its place is saved for each language on
 * this device. It is not in the profile, because trying the app is not practice yet.
 */
export const useDemoStore = defineStore('demo', () => {
  const { language } = storeToRefs(useSettingsStore())
  const typing = useTypingStore('demo')

  const places = useLocalStorage<Partial<Record<LanguageCode, DemoPlace>>>(
    'demo-places',
    {},
    // The first page is built without the places. On a later page they can be read at once.
    { initOnMounted: useNuxtApp().isHydrating },
  )
  /** Whether a place was saved when the phrase opened. Set only then, so a finished phrase does not change. */
  const hasStarted = shallowRef(false)

  const phraseIndex = shallowRef(0)
  const phrase = computed(() => DEMO_PHRASES[phraseIndex.value] ?? DEMO_PHRASES[0])
  const text = computed((): PlayableText => {
    const { code, dir } = language.value
    const targetText = phrase.value.translations[code]
    const tokens = targetText.split(' ').map((word, index) => ({ index, text: word }))
    return {
      language: code,
      read: { language: ENGLISH.code, dir: 'ltr' },
      typed: { language: code, dir },
      sentences: [
        {
          index: 0,
          sourceText: phrase.value.sourceText,
          targetText,
          tokens,
          practiceTokens: tokens,
        },
      ],
    }
  })

  const progress = createDemoProgressExtension({
    savePlace: (place) => savePlace({ ...place, phraseIndex: phraseIndex.value }),
    finishPhrase,
    openNext: open,
  })

  function finishPhrase() {
    if (phraseIndex.value + 1 < DEMO_PHRASES.length) {
      savePlace({ phraseIndex: phraseIndex.value + 1, sentenceIndex: 0, wordIndex: 0 })
    } else {
      clearPlace()
    }
  }

  function savePlace(place: DemoPlace) {
    places.value = { ...places.value, [language.value.code]: place }
  }

  function clearPlace() {
    places.value = omit(places.value, [language.value.code])
  }

  /** Open the story of the chosen language where it was left. */
  function open() {
    const saved = places.value[language.value.code]
    phraseIndex.value = saved?.phraseIndex ?? 0
    hasStarted.value = saved !== undefined
    typing.open(text.value, { extensions: [progress], saved })
  }

  function restart() {
    clearPlace()
    open()
  }

  return { phrase, hasStarted, open, restart }
})
