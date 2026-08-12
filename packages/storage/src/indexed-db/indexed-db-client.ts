const DATABASE_VERSION = 1
export const SNAPSHOT_STORE = 'snapshots'

export function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.addEventListener('success', () => resolve(request.result), { once: true })
    request.addEventListener('error', () => reject(request.error), { once: true })
  })
}

export function transactionToPromise(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.addEventListener('complete', () => resolve(), { once: true })
    transaction.addEventListener('abort', () => reject(transaction.error), { once: true })
    transaction.addEventListener('error', () => reject(transaction.error), { once: true })
  })
}

export class IndexedDbClient {
  private connection?: Promise<IDBDatabase>

  constructor(private readonly databaseName = 'zbm-streaming-analytics') {}

  open(): Promise<IDBDatabase> {
    this.connection ??= new Promise((resolve, reject) => {
      const request = indexedDB.open(this.databaseName, DATABASE_VERSION)
      request.addEventListener('upgradeneeded', () => {
        const database = request.result
        if (database.objectStoreNames.contains(SNAPSHOT_STORE)) return
        const store = database.createObjectStore(SNAPSHOT_STORE, { keyPath: 'id' })
        store.createIndex('platform', 'platform', { unique: false })
        store.createIndex('capturedAt', 'capturedAt', { unique: false })
        store.createIndex('fingerprint', 'fingerprint', { unique: false })
      })
      request.addEventListener('success', () => resolve(request.result), { once: true })
      request.addEventListener('error', () => reject(request.error), { once: true })
      request.addEventListener('blocked', () => reject(new Error('A atualização do banco foi bloqueada.')), {
        once: true,
      })
    })
    return this.connection
  }
}
