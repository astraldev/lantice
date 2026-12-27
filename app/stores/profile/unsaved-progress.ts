import { useLocalStorage } from '@vueuse/core'
import { defineStore, skipHydrate } from 'pinia'

import type { PracticeSessionRecord } from '~/utils/storage/profile/profile-schema'

/** Progress to save. The practice history adds the rest of the record. */
export type SessionDraft = Omit<PracticeSessionRecord, 'id' | 'accountId' | 'finishedOnce'>

/**
 * The newest progress of each story that is not in the database yet, by progress key. Local
 * storage saves at once, so a page that is closed before the database is done loses nothing.
 */
export const useUnsavedProgressStore = defineStore('unsaved-progress', () => {
  const drafts = useLocalStorage<Record<string, SessionDraft>>(
    'unsaved-progress',
    {},
    { shallow: true, flush: 'sync' },
  )

  return { drafts: skipHydrate(drafts) }
})
