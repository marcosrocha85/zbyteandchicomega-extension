import type { StreamingPlatform, StreamingSnapshot } from '@zbm/domain'
import type { SnapshotRepository } from '../contracts/snapshot-repository'
import {
  IndexedDbClient,
  requestToPromise,
  SNAPSHOT_STORE,
  transactionToPromise,
} from './indexed-db-client'

function byDate(a: StreamingSnapshot, b: StreamingSnapshot): number {
  return a.capturedAt.localeCompare(b.capturedAt)
}

export class IndexedDbSnapshotRepository implements SnapshotRepository {
  constructor(private readonly client = new IndexedDbClient()) {}

  async save(snapshot: StreamingSnapshot): Promise<void> {
    const database = await this.client.open()
    const transaction = database.transaction(SNAPSHOT_STORE, 'readwrite')
    const store = transaction.objectStore(SNAPSHOT_STORE)

    if (snapshot.fingerprint) {
      const existing = await requestToPromise(
        store.index('fingerprint').get(snapshot.fingerprint) as IDBRequest<StreamingSnapshot | undefined>,
      )
      if (existing && existing.id !== snapshot.id) {
        transaction.abort()
        return
      }
    }

    store.put(snapshot)
    await transactionToPromise(transaction)
  }

  async findById(id: string): Promise<StreamingSnapshot | null> {
    const database = await this.client.open()
    const transaction = database.transaction(SNAPSHOT_STORE, 'readonly')
    const result = await requestToPromise(
      transaction.objectStore(SNAPSHOT_STORE).get(id) as IDBRequest<StreamingSnapshot | undefined>,
    )
    return result ?? null
  }

  async findAll(): Promise<StreamingSnapshot[]> {
    const database = await this.client.open()
    const transaction = database.transaction(SNAPSHOT_STORE, 'readonly')
    const result = await requestToPromise(
      transaction.objectStore(SNAPSHOT_STORE).getAll() as IDBRequest<StreamingSnapshot[]>,
    )
    return result.sort(byDate)
  }

  async findByPlatform(platform: StreamingPlatform): Promise<StreamingSnapshot[]> {
    const database = await this.client.open()
    const transaction = database.transaction(SNAPSHOT_STORE, 'readonly')
    const result = await requestToPromise(
      transaction.objectStore(SNAPSHOT_STORE).index('platform').getAll(platform) as IDBRequest<
        StreamingSnapshot[]
      >,
    )
    return result.sort(byDate)
  }

  async findBetween(from: Date, to: Date): Promise<StreamingSnapshot[]> {
    const database = await this.client.open()
    const transaction = database.transaction(SNAPSHOT_STORE, 'readonly')
    const range = IDBKeyRange.bound(from.toISOString(), to.toISOString())
    const result = await requestToPromise(
      transaction.objectStore(SNAPSHOT_STORE).index('capturedAt').getAll(range) as IDBRequest<
        StreamingSnapshot[]
      >,
    )
    return result.sort(byDate)
  }
}
