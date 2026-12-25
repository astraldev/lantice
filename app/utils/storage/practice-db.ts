import type { DBSchema } from 'idb'

import { LocalDb } from '~/utils/storage/local-db'
import type { WriteTransaction } from '~/utils/storage/local-db'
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

/** The database with everything the app saves in this browser. */
class PracticeDb extends LocalDb<PracticeSchema> {
  constructor() {
    super({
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
  }

  /** Read an account with its progress and words. */
  async readProfile(account: LocalAccount): Promise<ProfileSnapshot> {
    const query = { index: 'by-account', value: account.id } as const
    const [sessions, skippedWords] = await Promise.all([
      this.listByIndex('sessions', query),
      this.listByIndex('skippedWords', query),
    ])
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
        await accounts.put({ ...account, progressResetAtMs: now, updatedAtMs: now })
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
