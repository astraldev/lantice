import { defineStore } from 'pinia'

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
  const {
    records: words,
    isReady,
    save,
  } = useAccountRecords({
    list: (accountId) =>
      practiceDb.listByIndex('skippedWords', { index: 'by-account', value: accountId }),
    save: (record) => practiceDb.save('skippedWords', record),
  })

  async function recordSkippedWord(options: SkippedWordDetails) {
    const { id: accountId } = await accountStore.ensureAccount()
    const id = formatWordId(accountId, options)
    const previous = words.value.find((item) => item.id === id)
    await save({
      id,
      accountId,
      language: options.language,
      word: options.word,
      gloss: options.gloss,
      sourceSentence: options.sourceSentence,
      skipCount: (previous?.skipCount ?? 0) + 1,
      updatedAtMs: Date.now(),
    })
  }

  return { words, isReady, recordSkippedWord }
})
