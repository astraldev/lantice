import { isEqual } from 'es-toolkit'
import type { DBSchema, IDBPObjectStore, StoreNames } from 'idb'

import { LocalDb } from '~/utils/storage/local-db'
import type { WriteTransaction } from '~/utils/storage/local-db'
import { joinKnownWords } from '~/utils/storage/profile/known-words'
import { mergeSnapshots } from '~/utils/storage/profile/merge-snapshots'
import type {
  LocalAccount,
  PracticeSessionRecord,
  ProfileSnapshot,
  SkippedWordEntry,
} from '~/utils/storage/profile/profile-schema'

interface PracticeSchema extends DBSchema {
  accounts: { key: string; value: LocalAccount }
  sessions: { key: string; value: PracticeSessionRecord; indexes: { 'by-account': string } }
  skippedWords: { key: string; value: SkippedWordEntry; indexes: { 'by-account': string } }
}

const RECORD_STORES: ('sessions' | 'skippedWords')[] = ['sessions', 'skippedWords']

/**
 * Versions up to 1.7.1 guessed the word that a missed English word translates, so the English meaning
 * saved with it may be wrong. Those words are the ones saved with their own sentence, because a missed
 * word of the practiced language keeps the English sentence. The word stays, and a new miss brings back
 * the meaning that its story links.
 */
async function clearGuessedGlosses(
  store: IDBPObjectStore<
    PracticeSchema,
    StoreNames<PracticeSchema>[],
    'skippedWords',
    'versionchange'
  >,
) {
  let cursor = await store.openCursor()
  while (cursor) {
    const entry = cursor.value
    const sentenceWords = entry.sourceSentence
      .toLocaleLowerCase(entry.language)
      .split(/[^\p{L}'’-]+/u)
    if (entry.gloss && sentenceWords.includes(entry.word.toLocaleLowerCase(entry.language))) {
      // One millisecond later keeps the order of the list, and wins over the copy on another device.
      await cursor.update({ ...entry, gloss: '', updatedAtMs: entry.updatedAtMs + 1 })
    }
    cursor = await cursor.continue()
  }
}

/** The database with everything the app saves in this browser. */
class PracticeDb extends LocalDb<PracticeSchema> {
  constructor() {
    super({
      name: 'language-practice-db',
      version: 2,
      upgrade(db, oldVersion, transaction) {
        if (oldVersion < 1) {
          db.createObjectStore('accounts', { keyPath: 'id' })
          for (const name of RECORD_STORES) {
            const store = db.createObjectStore(name, { keyPath: 'id' })
            store.createIndex('by-account', 'accountId')
          }
        }
        if (oldVersion < 2) {
          void clearGuessedGlosses(transaction.objectStore('skippedWords'))
        }
      },
    })
  }

  /** Read the account, with the known words that an older version saved elsewhere. */
  async readAccount(): Promise<LocalAccount | undefined> {
    const [account] = await this.list('accounts')
    if (!account) {
      return undefined
    }
    const profile = await this.readProfile(account.id)
    const knownWords = joinKnownWords([profile])
    if (isEqual(knownWords, account.knownWords)) {
      return account
    }
    try {
      return await this.update(
        'accounts',
        account.id,
        // Another tab can have saved a word since the read.
        (current) =>
          current && {
            ...current,
            knownWords: joinKnownWords([profile, { ...profile, account: current }]),
          },
      )
    } catch {
      // Without room to save, the profile still shows. The next visit tries again.
      return { ...account, knownWords }
    }
  }

  /** Read an account with its progress and words. */
  async readProfile(accountId: string): Promise<ProfileSnapshot> {
    const query = { index: 'by-account', value: accountId } as const
    const [account, sessions, skippedWords] = await Promise.all([
      this.find('accounts', accountId),
      this.listByIndex('sessions', query),
      this.listByIndex('skippedWords', query),
    ])
    if (!account) {
      throw new Error('The account was deleted, maybe in another tab')
    }
    return { account, sessions, skippedWords }
  }

  /**
   * Merge a profile into the saved one, in one transaction so no other write can come in
   * between.
   */
  async mergeProfile(incoming: ProfileSnapshot): Promise<void> {
    await this.transact(['accounts', ...RECORD_STORES], async (transaction) => {
      const accounts = transaction.objectStore('accounts')
      const sessions = transaction.objectStore('sessions')
      const words = transaction.objectStore('skippedWords')

      const [account] = await accounts.getAll()
      const own = account && {
        account,
        sessions: await sessions.index('by-account').getAll(account.id),
        skippedWords: await words.index('by-account').getAll(account.id),
      }
      const merged = mergeSnapshots(own ?? null, incoming)

      if (account) {
        await this.clearRecords(transaction, account.id)
      }
      await Promise.all([
        accounts.put(merged.account),
        ...merged.sessions.map((item) => sessions.put(item)),
        ...merged.skippedWords.map((item) => words.put(item)),
      ])
    })
  }

  /**
   * Delete the progress and words of an account and save when, in one transaction. A page that is
   * closed during the reset leaves all of it or none.
   */
  async resetProgress(accountId: string): Promise<void> {
    await this.transact(['accounts', ...RECORD_STORES], async (transaction) => {
      const accounts = transaction.objectStore('accounts')
      const now = Date.now()
      const [account] = await Promise.all([
        accounts.get(accountId),
        this.clearRecords(transaction, accountId),
      ])
      if (account) {
        await accounts.put({
          ...account,
          knownWords: {},
          progressResetAtMs: now,
          updatedAtMs: now,
        })
      }
    })
  }

  /** Delete an account with its progress and words. */
  async deleteProfile(accountId: string): Promise<void> {
    await this.transact(['accounts', ...RECORD_STORES], async (transaction) => {
      await transaction.objectStore('accounts').delete(accountId)
      await this.clearRecords(transaction, accountId)
    })
  }

  private async clearRecords(
    transaction: WriteTransaction<PracticeSchema>,
    accountId: string,
  ): Promise<void> {
    await Promise.all(
      RECORD_STORES.map(async (name) => {
        const store = transaction.objectStore(name)
        const keys = await store.index('by-account').getAllKeys(accountId)
        await Promise.all(keys.map((key) => store.delete(key)))
      }),
    )
  }
}

export const practiceDb = new PracticeDb()
