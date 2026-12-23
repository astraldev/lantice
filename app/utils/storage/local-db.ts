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

export interface LocalDbOptions<TSchema extends DBSchema> {
  /** Database name in this browser. */
  name: string
  /** Schema version. Raise it to run `upgrade` again. */
  version: number
  /** Creates or changes the stores when the browser has an older version. */
  upgrade: (db: IDBPDatabase<TSchema>, oldVersion: number) => void
}

export interface IndexQuery<
  TSchema extends DBSchema,
  TStore extends StoreNames<TSchema>,
  TIndex extends IndexNames<TSchema, TStore>,
> {
  /** Index to search. */
  index: TIndex
  /** Value the index must have. */
  value: IndexKey<TSchema, TStore, TIndex>
}

type WriteTransaction<TSchema extends DBSchema> = IDBPTransaction<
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

  /** Read one record. */
  async find<TStore extends StoreNames<TSchema>>(
    store: TStore,
    key: StoreKey<TSchema, TStore>,
  ): Promise<StoreValue<TSchema, TStore> | undefined> {
    const db = await this.open()
    return db.get(store, key)
  }

  /** Read every record in a store. */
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
    await db.put(store, record)
  }

  /** Change several stores together. When a write fails, nothing is saved. */
  async transact(
    stores: StoreNames<TSchema>[],
    change: (transaction: WriteTransaction<TSchema>) => Promise<unknown>,
  ): Promise<void> {
    const db = await this.open()
    const transaction = db.transaction(stores, 'readwrite')
    await Promise.all([change(transaction), transaction.done])
  }

  private async open(): Promise<IDBPDatabase<TSchema>> {
    this.connection ??= openDB<TSchema>(this.options.name, this.options.version, {
      upgrade: this.options.upgrade,
    })
    try {
      return await this.connection
    } catch (error) {
      this.connection = undefined
      throw error
    }
  }
}
