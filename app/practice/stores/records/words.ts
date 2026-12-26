import { until } from '@vueuse/core'
import { countBy, differenceBy, uniqBy } from 'es-toolkit'
import { defineStore } from 'pinia'
import { computed } from 'vue'

import { ENGLISH } from '#shared/data/languages'
import type { PlayableText, WordIndex } from '#shared/types/corpus'
import type { PracticeWord, WordOutcome } from '#shared/types/word'
import { formatWordsPath } from '#shared/utils/corpus-paths'
import { buildWordGaps } from '~/practice/core/word-gaps'
import { usePracticeHistoryStore } from '~/practice/stores/records/practice-history'
import { useAccountRecords } from '~/practice/stores/records/useAccountRecords'
import { useAccountStore } from '~/stores/profile/account'
import { useSettingsStore } from '~/stores/profile/settings'
import { practiceDb } from '~/utils/storage/practice-db'
import { formatWordId } from '~/utils/storage/profile/record-keys'

/** Format a word so that capital letters make no difference. */
function formatSpelling(item: Pick<PracticeWord, 'language' | 'word'>): string {
  return `${item.language}:${item.word.toLocaleLowerCase()}`
}

/** The saved words to practice, and the number of known words in each language. */
export const useWordsStore = defineStore('words', () => {
  const accountStore = useAccountStore()
  const historyStore = usePracticeHistoryStore()
  const settings = useSettingsStore()
  const { records, isReady, update } = useAccountRecords({
    list: (accountId) =>
      practiceDb.listByIndex('skippedWords', { index: 'by-account', value: accountId }),
    update: (id, change) => practiceDb.update('skippedWords', id, change),
  })

  const { typingsToClearSkip, wordsPerRound } = useAppConfig().story

  // Version 1 of the app also saved English words, which are not practiced.
  const words = computed(() =>
    records.value.filter(
      (item) => item.language !== ENGLISH.code && item.practicedAtMs === undefined,
    ),
  )

  /** Number of known words by language code, highest first. */
  const knownCounts = computed(() => {
    const typed = historyStore.sessions.flatMap((item) =>
      (item.typedWords ?? []).map((word) => ({ language: item.language, word })),
    )
    const cleared = records.value.filter((item) => item.practicedAtMs !== undefined)
    // Numbers are typed like words, but do not count as known words.
    const written = [...typed, ...cleared].filter((item) => /\p{L}/u.test(item.word))
    const known = differenceBy(uniqBy(written, formatSpelling), words.value, formatSpelling)
    const counts = Object.entries(countBy(known, (item) => item.language))
    return new Map(counts.toSorted((a, b) => b[1] - a[1]))
  })

  /**
   * Add a missed word to the list. For a word already on it, reset the count of correct
   * typings.
   */
  async function addWord(word: PracticeWord, reason: Exclude<WordOutcome, 'typed'>) {
    const { id: accountId } = await accountStore.ensureAccount()
    const id = formatWordId(accountId, word)
    await update(id, (previous) => ({
      id,
      accountId,
      ...word,
      skipCount: (previous?.skipCount ?? 0) + (reason === 'skipped' ? 1 : 0),
      weakCount: (previous?.weakCount ?? 0) + (reason === 'weak' ? 1 : 0),
      typedCount: 0,
      updatedAtMs: Date.now(),
    }))
  }

  /** Count a word typed without help. After `typingsToClearSkip` times, it leaves the list. */
  async function countTyping(entry: Pick<PracticeWord, 'language' | 'word'>) {
    const accountId = accountStore.accountId
    if (!accountId) {
      return
    }
    await update(formatWordId(accountId, entry), (previous) => {
      if (!previous || previous.practicedAtMs !== undefined) {
        return undefined
      }
      const typedCount = (previous.typedCount ?? 0) + 1
      const updatedAtMs = Date.now()
      return {
        ...previous,
        typedCount,
        practicedAtMs: typedCount >= typingsToClearSkip ? updatedAtMs : undefined,
        updatedAtMs,
      }
    })
  }

  /** Make a text of saved words in the chosen language, each left out of a story sentence. */
  async function createRound(): Promise<PlayableText> {
    await until(() => isReady.value && settings.isCourseReady).toBe(true)
    const { language } = settings
    return buildWordGaps({
      // Oldest first, so a word just practiced waits its turn.
      words: words.value.filter((item) => item.language === language.code).toReversed(),
      language,
      index: await $fetch<WordIndex>(formatWordsPath(language.code)),
      limit: wordsPerRound,
    })
  }

  return { words, knownCounts, isReady, addWord, countTyping, createRound }
})
