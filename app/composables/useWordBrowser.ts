import { useFuse } from '@vueuse/integrations/useFuse'
import { computed, ref, shallowRef } from 'vue'

import { useWordIndex } from '~/composables/useCorpus'
import { usePageQuery } from '~/composables/usePageQuery'
import { useCourseStore } from '~/stores/practice/course'
import { findSupportedLanguage } from '~/utils/practice/route'

const MAX_MATCHES = 100

/** How far a match may be from what was typed, from 0 (the same) to 1 (anything). */
const FUZZINESS = 0.3

/** Sees words as equal when only case or accents differ. */
const wordCollator = new Intl.Collator(undefined, { sensitivity: 'base' })

/** Browse the story words of a language by letter or search, and pick one to read about. */
export function useWordBrowser() {
  const { readQuery } = usePageQuery()
  const courseStore = useCourseStore()

  // A link to a word opens its own language, until another one is picked here.
  const followsLink = shallowRef(true)
  const linkedLanguage = computed(() =>
    followsLink.value ? findSupportedLanguage(readQuery('lang') ?? '')?.code : undefined,
  )
  const language = computed({
    get: () => linkedLanguage.value ?? courseStore.language.code,
    set(code) {
      followsLink.value = false
      courseStore.course.language = code
      pickLetter('')
      pickWord('')
    },
  })

  const pickedLetter = ref('')
  const pickedWord = ref<string>()
  const openedWord = computed(() => pickedWord.value ?? readQuery('word') ?? '')

  const { data: index, status } = useWordIndex(language)

  const direction = computed(() => findSupportedLanguage(language.value)?.dir ?? 'ltr')

  const isLanguageKnown = computed(() => courseStore.isReady)
  const isLoading = computed(
    () => !courseStore.isReady || status.value === 'idle' || status.value === 'pending',
  )
  const hasFailed = computed(() => status.value === 'error')

  const pickedEntry = computed(() => {
    const { words } = index.value
    const lowercase = openedWord.value.toLocaleLowerCase(language.value)
    return (
      words.find((entry) => entry.word === openedWord.value) ??
      words.find((entry) => entry.word.toLocaleLowerCase(language.value) === lowercase)
    )
  })

  const shownWord = computed(() => pickedEntry.value?.word ?? openedWord.value)
  const examples = computed(() =>
    (pickedEntry.value?.examples ?? []).flatMap(
      (position) => index.value.sentences[position] ?? [],
    ),
  )

  const search = ref('')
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

  /** Position of the shown word in the list, or -1 when it is not listed. */
  const shownPosition = computed(() => words.value.indexOf(shownWord.value))
  const previousWord = computed(() => words.value[shownPosition.value - 1])
  const nextWord = computed(() =>
    shownPosition.value < 0 ? undefined : words.value[shownPosition.value + 1],
  )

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
    previousWord,
    nextWord,
    examples,
    pickLetter,
    pickWord,
    pickSearch,
  }
}
