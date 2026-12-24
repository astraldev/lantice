import { useFuse } from '@vueuse/integrations/useFuse'
import { computed, ref, watch } from 'vue'

import { useWordIndex } from '~/composables/useCorpus'
import { useCourseStore } from '~/stores/practice/course'
import { findSupportedLanguage } from '~/utils/practice/route'

const MAX_MATCHES = 100

/** How far a match may be from what was typed, from 0 (the same) to 1 (anything). */
const FUZZINESS = 0.3

/** Sees words as equal when only case or accents differ. */
const wordCollator = new Intl.Collator(undefined, { sensitivity: 'base' })

/** Browse the story words of a language by letter or search, and pick one to read about. */
export function useWordBrowser() {
  const route = useRoute()
  const courseStore = useCourseStore()

  // A link to a word opens its own language, until another one is picked here.
  const linkedLanguage = ref(findSupportedLanguage(readQuery('lang'))?.code)
  const language = computed({
    get: () => linkedLanguage.value ?? courseStore.language.code,
    set(code) {
      linkedLanguage.value = undefined
      courseStore.course.language = code
    },
  })
  const pickedLetter = ref('')
  const pickedWord = ref(readQuery('word'))
  const search = ref('')

  const { data: index, status } = useWordIndex(language)

  const direction = computed(() => findSupportedLanguage(language.value)?.dir ?? 'ltr')
  const isLanguageKnown = computed(
    () => courseStore.isReady || linkedLanguage.value !== undefined,
  )
  const isLoading = computed(
    () => !courseStore.isReady || status.value === 'idle' || status.value === 'pending',
  )
  const hasFailed = computed(() => status.value === 'error')

  const pickedEntry = computed(() => {
    const { words } = index.value
    const lowercase = pickedWord.value.toLocaleLowerCase(language.value)
    return (
      words.find((entry) => entry.word === pickedWord.value) ??
      words.find((entry) => entry.word.toLocaleLowerCase(language.value) === lowercase)
    )
  })
  const shownWord = computed(() => pickedEntry.value?.word ?? pickedWord.value)
  const examples = computed(() =>
    (pickedEntry.value?.examples ?? []).flatMap(
      (position) => index.value.sentences[position] ?? [],
    ),
  )

  const query = computed(() => search.value.trim())
  const { results } = useFuse(query, () => index.value.words, {
    fuseOptions: { keys: ['word'], threshold: FUZZINESS, ignoreDiacritics: true },
    resultLimit: MAX_MATCHES,
  })
  /** Story word that was searched for, when there is one. */
  const exactMatch = computed(
    () =>
      results.value.find(({ item }) => wordCollator.compare(item.word, query.value) === 0)
        ?.item.word,
  )
  const canLookUpSearch = computed(() => query.value !== '' && !exactMatch.value)
  const letters = computed(() => [...new Set(index.value.words.map((entry) => entry.letter))])
  /** Empty while a search decides which words are listed. */
  const activeLetter = computed(() => {
    if (query.value) {
      return ''
    }
    if (letters.value.includes(pickedLetter.value)) {
      return pickedLetter.value
    }
    return pickedEntry.value?.letter ?? letters.value[0] ?? ''
  })
  const words = computed(() => {
    const entries = query.value
      ? results.value.map((result) => result.item)
      : index.value.words.filter((entry) => entry.letter === activeLetter.value)
    return entries.map((entry) => entry.word)
  })

  function readQuery(name: string) {
    const value = route.query[name]
    return typeof value === 'string' ? value : ''
  }

  function pickLetter(letter: string) {
    pickedLetter.value = letter
    search.value = ''
  }

  function pickWord(word: string) {
    pickedWord.value = word
  }

  /** Open the searched word, even when no story uses it. */
  function pickSearch() {
    if (query.value) {
      pickWord(exactMatch.value ?? query.value)
    }
  }

  watch(language, () => {
    pickLetter('')
    pickWord('')
  })

  return {
    language,
    direction,
    isLanguageKnown,
    isLoading,
    hasFailed,
    search,
    letters,
    activeLetter,
    words,
    canLookUpSearch,
    shownWord,
    examples,
    pickLetter,
    pickWord,
    pickSearch,
  }
}
