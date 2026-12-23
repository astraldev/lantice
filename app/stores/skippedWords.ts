import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import type { SkippedWordEntry } from '~~/shared/types/account'

import { useAccountStore } from '~/stores/account'
import { localDb } from '~/utils/localDbManager'

export interface RecordSkippedWordOptions {
  /** Target language code. */
  language: string
  /** Canonical target word. */
  word: string
  /** Optional short gloss. */
  gloss: string
  /** Source sentence context. */
  sourceSentence: string
}

/** Store for skipped vocabulary words belonging to the active account. */
export const useSkippedWordsStore = defineStore('skippedWords', () => {
  const accountStore = useAccountStore()
  const words = ref<SkippedWordEntry[]>([])

  const sortedWords = computed(() =>
    words.value.toSorted((a, b) => b.updatedAtMs - a.updatedAtMs),
  )

  async function load(accountId: string) {
    if (!import.meta.client) return
    words.value = await localDb.getAllFromIndex({
      store: 'skippedWords',
      index: 'by-account',
      key: accountId,
    })
  }

  async function recordSkippedWord(options: RecordSkippedWordOptions) {
    const id = accountStore.accountId
    if (!id || !import.meta.client) return

    const recordId = `${id}:${options.language}:${options.word.toLocaleLowerCase()}`
    const previous = await localDb.get('skippedWords', recordId)
    const entry: SkippedWordEntry = {
      id: recordId,
      accountId: id,
      language: options.language,
      word: options.word,
      gloss: options.gloss,
      sourceSentence: options.sourceSentence,
      skipCount: (previous?.skipCount ?? 0) + 1,
      updatedAtMs: Date.now(),
    }
    await localDb.put('skippedWords', entry)
    words.value = [...words.value.filter((item) => item.id !== entry.id), entry]
  }

  watch(
    () => accountStore.accountId,
    (id) => {
      if (!id) {
        words.value = []
        return
      }
      void load(id)
    },
    { immediate: true },
  )

  return {
    words,
    sortedWords,
    recordSkippedWord,
  }
})
