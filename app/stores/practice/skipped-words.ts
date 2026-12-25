import { defineStore } from 'pinia'
import { computed } from 'vue'
import { ENGLISH } from '~~/shared/data/languages'

import { useAccountRecords } from '~/stores/database/account-records'
import { practiceDb } from '~/stores/database/practice-db'
import { useAccountStore } from '~/stores/profile/account'
import { formatWordId } from '~/utils/storage/snapshot'
import type { SkippedWordEntry } from '~/utils/storage/snapshot'

type SkippedWordDetails = Pick<
  SkippedWordEntry,
  'language' | 'word' | 'gloss' | 'sourceSentence'
>

/** Words skipped in stories, saved to practice later. */
export const useSkippedWordsStore = defineStore('skippedWords', () => {
  const accountStore = useAccountStore()
  const { records, isReady, save } = useAccountRecords({
    list: (accountId) =>
      practiceDb.listByIndex('skippedWords', { index: 'by-account', value: accountId }),
    save: (record) => practiceDb.save('skippedWords', record),
  })

  const { typedToPractice } = useAppConfig().story

  // Words saved in English before only the practiced language was kept say nothing to practice.
  const words = computed(() =>
    records.value.filter(
      (item) => item.language !== ENGLISH.code && item.practicedAtMs === undefined,
    ),
  )

  function findRecord(entry: Pick<SkippedWordEntry, 'language' | 'word'>, accountId: string) {
    const id = formatWordId(accountId, entry)
    return { id, previous: records.value.find((item) => item.id === id) }
  }

  async function recordSkippedWord(options: SkippedWordDetails) {
    const { id: accountId } = await accountStore.ensureAccount()
    const { id, previous } = findRecord(options, accountId)
    await save({
      id,
      accountId,
      language: options.language,
      word: options.word,
      gloss: options.gloss,
      sourceSentence: options.sourceSentence,
      skipCount: (previous?.skipCount ?? 0) + 1,
      typedCount: 0,
      updatedAtMs: Date.now(),
    })
  }

  /** Count a word typed in full. A skipped word typed often enough after its skip is practiced. */
  async function recordTypedWord(entry: Pick<SkippedWordEntry, 'language' | 'word'>) {
    const accountId = accountStore.accountId
    const { previous } = accountId ? findRecord(entry, accountId) : { previous: undefined }
    if (!previous || previous.practicedAtMs !== undefined) {
      return
    }
    const typedCount = (previous.typedCount ?? 0) + 1
    await save({
      ...previous,
      typedCount,
      practicedAtMs: typedCount >= typedToPractice ? Date.now() : undefined,
      updatedAtMs: Date.now(),
    })
  }

  return { words, isReady, recordSkippedWord, recordTypedWord }
})
