import { openDB } from 'idb'
import type {
  DBSchema,
  IDBPDatabase,
  IndexKey,
  IndexNames,
  StoreKey,
  StoreNames,
  StoreValue,
} from 'idb'
import type {
  LocalAccount,
  PracticeSessionRecord,
  SkippedWordEntry,
} from '~~/shared/types/account'

import type { ProfileSnapshot } from '~/utils/snapshot'

interface LanguagePracticeDb extends DBSchema {
  accounts: {
    key: string
    value: LocalAccount
  }
  sessions: {
    key: string
    value: PracticeSessionRecord
    indexes: { 'by-account': string }
  }
  skippedWords: {
    key: string
    value: SkippedWordEntry
    indexes: { 'by-account': string }
  }
}

export interface IndexQueryOptions<
  TStore extends StoreNames<LanguagePracticeDb>,
  TIndex extends IndexNames<LanguagePracticeDb, TStore>,
> {
  /** Target object store name. */
  store: TStore
  /** Index name defined on the store. */
  index: TIndex
  /** Exact key value to match in the index. */
  key: IndexKey<LanguagePracticeDb, TStore, TIndex>
}

const DB_CONFIG = {
  /** IndexedDB database name on this origin. */
  name: 'language-practice-db',
  /** Current schema version for object stores and indexes. */
  version: 1,
}

const ACCOUNT_INDEXED_STORES: ('sessions' | 'skippedWords')[] = ['sessions', 'skippedWords']

class LocalDbManager {
  #connection: Promise<IDBPDatabase<LanguagePracticeDb>> | null = null

  static #upgrade(db: IDBPDatabase<LanguagePracticeDb>) {
    if (!db.objectStoreNames.contains('accounts')) {
      db.createObjectStore('accounts', { keyPath: 'id' })
    }
    for (const storeName of ACCOUNT_INDEXED_STORES) {
      if (db.objectStoreNames.contains(storeName)) continue
      db.createObjectStore(storeName, { keyPath: 'id' }).createIndex('by-account', 'accountId')
    }
  }

  /** Open and cache the browser IndexedDB connection. */
  open(): Promise<IDBPDatabase<LanguagePracticeDb>> {
    if (this.#connection) return this.#connection
    if (typeof indexedDB === 'undefined') {
      return Promise.reject(new Error('IndexedDB is unavailable outside the browser.'))
    }

    const pending = openDB<LanguagePracticeDb>(DB_CONFIG.name, DB_CONFIG.version, {
      upgrade: LocalDbManager.#upgrade,
    })
    this.#connection = pending.catch((error: unknown) => {
      this.#connection = null
      throw error
    })
    return this.#connection
  }

  /** Read one record by primary key from the given store. */
  async get<TStore extends StoreNames<LanguagePracticeDb>>(
    store: TStore,
    key: StoreKey<LanguagePracticeDb, TStore>,
  ): Promise<StoreValue<LanguagePracticeDb, TStore> | undefined> {
    const db = await this.open()
    return db.get(store, key)
  }

  /** Read every record from the given store. */
  async getAll<TStore extends StoreNames<LanguagePracticeDb>>(
    store: TStore,
  ): Promise<StoreValue<LanguagePracticeDb, TStore>[]> {
    const db = await this.open()
    return db.getAll(store)
  }

  /** Read every record matching an index key in the given store. */
  async getAllFromIndex<
    TStore extends StoreNames<LanguagePracticeDb>,
    TIndex extends IndexNames<LanguagePracticeDb, TStore>,
  >(
    options: IndexQueryOptions<TStore, TIndex>,
  ): Promise<StoreValue<LanguagePracticeDb, TStore>[]> {
    const db = await this.open()
    return db.getAllFromIndex(options.store, options.index, options.key)
  }

  /** Insert or update a record in the given store. */
  async put<TStore extends StoreNames<LanguagePracticeDb>>(
    store: TStore,
    value: StoreValue<LanguagePracticeDb, TStore>,
  ): Promise<void> {
    const db = await this.open()
    await db.put(store, value)
  }

  /** Read an account with its sessions and skipped words. */
  async readProfile(accountId: string): Promise<ProfileSnapshot | null> {
    const db = await this.open()
    const [account, sessions, skippedWords] = await Promise.all([
      db.get('accounts', accountId),
      db.getAllFromIndex('sessions', 'by-account', accountId),
      db.getAllFromIndex('skippedWords', 'by-account', accountId),
    ])
    return account ? { account, sessions, skippedWords } : null
  }

  /** Save an account with its sessions and skipped words, all or nothing. */
  async writeProfile(profile: ProfileSnapshot): Promise<void> {
    const db = await this.open()
    const tx = db.transaction(['accounts', 'sessions', 'skippedWords'], 'readwrite')
    await Promise.all([
      tx.objectStore('accounts').put(profile.account),
      ...profile.sessions.map((item) => tx.objectStore('sessions').put(item)),
      ...profile.skippedWords.map((item) => tx.objectStore('skippedWords').put(item)),
      tx.done,
    ])
  }

  /** Atomically delete an account together with its sessions and skipped words. */
  async deleteAccountWithData(accountId: string): Promise<void> {
    const db = await this.open()
    const [sessionKeys, wordKeys] = await Promise.all([
      db.getAllKeysFromIndex('sessions', 'by-account', accountId),
      db.getAllKeysFromIndex('skippedWords', 'by-account', accountId),
    ])
    const tx = db.transaction(['accounts', 'sessions', 'skippedWords'], 'readwrite')
    await tx.objectStore('accounts').delete(accountId)
    for (const key of sessionKeys) {
      await tx.objectStore('sessions').delete(key)
    }
    for (const key of wordKeys) {
      await tx.objectStore('skippedWords').delete(key)
    }
    await tx.done
  }
}

/** Shared IndexedDB manager instance for client-side storage operations. */
export const localDb = new LocalDbManager()
