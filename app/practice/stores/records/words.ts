import { until } from '@vueuse/core'
import { countBy } from 'es-toolkit'
import { defineStore } from 'pinia'
import { computed } from 'vue'

import { ENGLISH } from '#shared/data/languages'
import type { PlayableText, WordIndex } from '#shared/types/corpus'
import type { PracticeWord, WordOutcome } from '#shared/types/word'
import { formatWordsPath } from '#shared/utils/corpus-paths'
import { updateListing } from '~/practice/stores/records/practice-list'
import { useAccountRecords } from '~/practice/stores/records/useAccountRecords'
import { buildWordRound } from '~/practice/word-round'
import { useAccountStore } from '~/stores/profile/account'
import { useSettingsStore } from '~/stores/profile/settings'
import { practiceDb } from '~/utils/storage/practice-db'
import { formatSpelling } from '~/utils/storage/profile/known-words'
import { formatWordId } from '~/utils/storage/profile/record-keys'

/** The saved words to practice, and the words the person knows. */
export const useWordsStore = defineStore('words', () => {
  const accountStore = useAccountStore()
  const settings = useSettingsStore()
  const { records, isReady, update } = useAccountRecords({
    list: (accountId) =>
      practiceDb.listByIndex('skippedWords', { index: 'by-account', value: accountId }),
    update: (id, change) => practiceDb.update('skippedWords', id, change),
  })
  const { wordRound, typingsToClear } = useAppConfig().story

  // Version 1 of the app also saved English words, which are not practiced.
  const words = computed(() =>
    records.value.filter(
      (item) => item.language !== ENGLISH.code && item.practicedAtMs === undefined,
    ),
  )

  /** Every word ever typed without help. Numbers are typed like words, but do not count. */
  const knownWords = computed(() =>
    Object.keys(accountStore.account?.knownWords ?? {})
      .map((spelling) => {
        const [language = '', word = ''] = spelling.split(':')
        return { language, word }
      })
      .filter((item) => item.language !== ENGLISH.code && /\p{L}/u.test(item.word)),
  )

  /** Number of known words by language code, highest first. */
  const knownCounts = computed(() => {
    const counts = Object.entries(countBy(knownWords.value, (item) => item.language))
    return new Map(counts.toSorted((a, b) => b[1] - a[1]))
  })

  /** Save a miss, which puts the word on the list or uses up the one that is forgiven. */
  async function addMiss(word: PracticeWord, outcome: Exclude<WordOutcome, 'typed'>) {
    const { id: accountId } = await accountStore.ensureAccount()
    const id = formatWordId(accountId, word)
    // Read from the database, because another tab can have saved that the word is known.
    const saved = await practiceDb.find('accounts', accountId)
    const isKnown = Object.hasOwn(saved?.knownWords ?? {}, formatSpelling(word))

    await update(id, (previous) => {
      const nowMs = Date.now()
      return {
        ...word,
        id,
        accountId,
        skipCount: (previous?.skipCount ?? 0) + (outcome === 'skipped' ? 1 : 0),
        weakCount: (previous?.weakCount ?? 0) + (outcome === 'weak' ? 1 : 0),
        typedCount: 0,
        ...updateListing(previous, { outcome, isKnown, nowMs, typingsToClear }),
        updatedAtMs: nowMs,
      }
    })
  }

  /** Save that a word was typed without help. */
  async function addTyping(word: Pick<PracticeWord, 'language' | 'word'>) {
    const nowMs = Date.now()
    await accountStore.updateAccount((current) => ({
      knownWords: { ...current.knownWords, [formatSpelling(word)]: nowMs },
      // The time of the last change to the details, which a word is not.
      updatedAtMs: current.updatedAtMs,
    }))
    const { id: accountId } = await accountStore.ensureAccount()
    await update(formatWordId(accountId, word), (previous) => {
      const listing = updateListing(previous, {
        outcome: 'typed',
        isKnown: true,
        nowMs,
        typingsToClear,
      })
      return previous && listing && { ...previous, ...listing, updatedAtMs: nowMs }
    })
  }

  /** Make a round of saved words in the chosen language, in sentences from the stories. */
  async function createRound(): Promise<PlayableText> {
    await until(() => isReady.value && settings.isCourseReady).toBe(true)
    const { language } = settings
    return buildWordRound({
      // Oldest first, so a word just practiced waits its turn.
      words: words.value.filter((item) => item.language === language.code).toReversed(),
      language,
      index: await $fetch<WordIndex>(formatWordsPath(language.code)),
      sizes: wordRound,
    })
  }

  return { words, knownWords, knownCounts, isReady, addMiss, addTyping, createRound }
})
