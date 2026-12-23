import type { DBSchema } from 'idb'

import { LocalDb } from '~/utils/storage/local-db'
import type {
  LocalAccount,
  PracticeSessionRecord,
  SkippedWordEntry,
} from '~/utils/storage/snapshot'

interface PracticeSchema extends DBSchema {
  accounts: { key: string; value: LocalAccount }
  sessions: { key: string; value: PracticeSessionRecord; indexes: { 'by-account': string } }
  skippedWords: { key: string; value: SkippedWordEntry; indexes: { 'by-account': string } }
}

/** Stores whose records belong to one account. */
export const RECORD_STORES: ('sessions' | 'skippedWords')[] = ['sessions', 'skippedWords']

/** Everything the app saves in this browser. */
export const practiceDb = new LocalDb<PracticeSchema>({
  name: 'language-practice-db',
  version: 1,
  upgrade(db) {
    db.createObjectStore('accounts', { keyPath: 'id' })
    for (const name of RECORD_STORES) {
      const store = db.createObjectStore(name, { keyPath: 'id' })
      store.createIndex('by-account', 'accountId')
    }
  },
})
