import { useFuse } from '@vueuse/integrations/useFuse'
import { uniq } from 'es-toolkit'
import { computed, ref, shallowRef } from 'vue'

import type { WordIndex } from '#shared/types/corpus'
import { formatWordsPath } from '#shared/utils/corpus-paths'
import { usePageQuery } from '~/composables/page/usePageQuery'
import { useBrowserData } from '~/composables/useBrowserData'
import { useSettingsStore } from '~/stores/profile/settings'
import { findSupportedLanguage } from '~/utils/languages'

/** Ignores case and accents. */
const wordCollator = new Intl.Collator(undefined, { sensitivity: 'base' })

/** Browse the story words of a language by letter or by search, and select one. */
export function useWordBrowser() {
  const { readQuery } = usePageQuery()
  const settings = useSettingsStore()

  // A link names a language. It counts until the person picks a language on the page.
  const followsLink = shallowRef(true)
  const linkedLanguage = computed(() =>
    followsLink.value ? findSupportedLanguage(readQuery('lang') ?? '')?.code : undefined,
  )
  const language = computed({
    get: () => linkedLanguage.value ?? settings.language.code,
    set(code) {
      followsLink.value = false
      settings.chooseCourse({ language: code })
      pickLetter('')
      pickWord('')
    },
  })

  const pickedLetter = ref('')
  const pickedWord = ref<string>()
  const openedWord = computed(() => pickedWord.value ?? readQuery('word') ?? '')

  const indexPath = computed(() => formatWordsPath(language.value))
  const { data: index, status } = useBrowserData(
    indexPath,
    () => $fetch<WordIndex>(indexPath.value),
    { holdsFirstPage: true, default: () => ({ sentences: [], words: [] }) },
  )

  const direction = computed(() => findSupportedLanguage(language.value)?.dir ?? 'ltr')

  const isLoading = computed(
    () => !settings.isCourseReady || status.value === 'idle' || status.value === 'pending',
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
  /** The two shortest. The others are only for practice rounds. */
  const examples = computed(() =>
    (pickedEntry.value?.examples ?? [])
      .slice(0, 2)
      .flatMap((position) => index.value.sentences[position] ?? []),
  )

  const search = ref('')
  const query = computed(() => search.value.trim())
  const { results } = useFuse(query, () => index.value.words, {
    fuseOptions: { keys: ['word'], threshold: 0.3, ignoreDiacritics: true },
    resultLimit: 100,
  })

  /** The story word that equals the search text, if there is one. */
  const exactMatch = computed(
    () =>
      results.value.find((result) => wordCollator.compare(result.item.word, query.value) === 0)
        ?.item.word,
  )
  const canLookUpSearch = computed(() => query.value !== '' && !exactMatch.value)

  const letters = computed(() => uniq(index.value.words.map((entry) => entry.letter)))
  /** Empty during a search, which lists words of every letter. */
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

  /** Select the search text as a word, also when no story uses it. */
  function pickSearch() {
    if (query.value) {
      pickWord(exactMatch.value ?? query.value)
    }
  }

  return {
    language,
    direction,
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
