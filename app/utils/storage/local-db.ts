import { openDB } from 'idb'
import type {
  DBSchema,
  IDBPDatabase,
  IDBPTransaction,
  IndexKey,
  IndexNames,
  StoreKey,
  StoreNames,
  StoreValue,
} from 'idb'

interface LocalDbOptions<TSchema extends DBSchema> {
  /** Database name in this browser. */
  name: string
  /** Schema version. Raise it to run `upgrade` again. */
  version: number
  /** Creates or changes the stores, and the records in them, when the browser has an older version. */
  upgrade: (
    db: IDBPDatabase<TSchema>,
    oldVersion: number,
    transaction: IDBPTransaction<TSchema, StoreNames<TSchema>[], 'versionchange'>,
  ) => void
}

interface IndexQuery<
  TSchema extends DBSchema,
  TStore extends StoreNames<TSchema>,
  TIndex extends IndexNames<TSchema, TStore>,
> {
  /** Index to search. */
  index: TIndex
  /** Value the index must have. */
  value: IndexKey<TSchema, TStore, TIndex>
}

export type WriteTransaction<TSchema extends DBSchema> = IDBPTransaction<
  TSchema,
  StoreNames<TSchema>[],
  'readwrite'
>

/** Typed IndexedDB database that opens on first use. */
export class LocalDb<TSchema extends DBSchema> {
  private readonly options: LocalDbOptions<TSchema>
  private connection: Promise<IDBPDatabase<TSchema>> | undefined

  constructor(options: LocalDbOptions<TSchema>) {
    this.options = options
  }

  async find<TStore extends StoreNames<TSchema>>(
    store: TStore,
    key: StoreKey<TSchema, TStore>,
  ): Promise<StoreValue<TSchema, TStore> | undefined> {
    const db = await this.open()
    return db.get(store, key)
  }

  async list<TStore extends StoreNames<TSchema>>(
    store: TStore,
  ): Promise<StoreValue<TSchema, TStore>[]> {
    const db = await this.open()
    return db.getAll(store)
  }

  /** Read the records whose index has the given value. */
  async listByIndex<
    TStore extends StoreNames<TSchema>,
    TIndex extends IndexNames<TSchema, TStore>,
  >(
    store: TStore,
    query: IndexQuery<TSchema, TStore, TIndex>,
  ): Promise<StoreValue<TSchema, TStore>[]> {
    const db = await this.open()
    return db.getAllFromIndex(store, query.index, query.value)
  }

  /** Add a record, or replace the one with the same key. */
  async save<TStore extends StoreNames<TSchema>>(
    store: TStore,
    record: StoreValue<TSchema, TStore>,
  ): Promise<void> {
    const db = await this.open()
    const transaction = db.transaction(store, 'readwrite')
    const written = transaction.store.put(record)
    // Commits at once, so a page that is closed right after a save does not lose it.
    transaction.commit()
    await Promise.all([written, transaction.done])
  }

  /**
   * Change a record in one transaction, so no other write can come in between, not even from
   * another tab. Nothing is written when `change` returns `undefined`.
   */
  async update<TStore extends StoreNames<TSchema>>(
    store: TStore,
    key: StoreKey<TSchema, TStore>,
    change: (
      previous: StoreValue<TSchema, TStore> | undefined,
    ) => StoreValue<TSchema, TStore> | undefined,
  ): Promise<StoreValue<TSchema, TStore> | undefined> {
    const db = await this.open()
    const transaction = db.transaction(store, 'readwrite')
    const record = change(await transaction.store.get(key))
    const written = record && transaction.store.put(record)
    // Commits at once, so a page that is closed right after a change does not lose it.
    transaction.commit()
    await Promise.all([written, transaction.done])
    return record
  }

  /** Change several stores in one transaction. When one write fails, none is saved. */
  async transact(
    stores: StoreNames<TSchema>[],
    change: (transaction: WriteTransaction<TSchema>) => Promise<unknown>,
  ): Promise<void> {
    const db = await this.open()
    const transaction = db.transaction(stores, 'readwrite')
    await Promise.all([change(transaction).then(() => transaction.commit()), transaction.done])
  }

  private async open(): Promise<IDBPDatabase<TSchema>> {
    this.connection ??= openDB<TSchema>(this.options.name, this.options.version, {
      upgrade: (db, oldVersion, _newVersion, transaction) =>
        this.options.upgrade(db, oldVersion, transaction),
    })
    try {
      return await this.connection
    } catch (error) {
      this.connection = undefined
      throw error
    }
  }
}
