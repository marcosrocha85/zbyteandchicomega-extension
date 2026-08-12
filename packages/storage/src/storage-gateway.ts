import type { StreamingSnapshot } from '@zbm/domain'
import type { SnapshotRepository } from './contracts/snapshot-repository'
import {
  createSnapshotExport,
  importSnapshots,
  parseSnapshotExport,
  type SnapshotExport,
} from './transfer/snapshot-transfer'

export class StorageGateway {
  constructor(private readonly repository: SnapshotRepository) {}

  save(snapshot: StreamingSnapshot): Promise<void> {
    return this.repository.save(snapshot)
  }

  list(): Promise<StreamingSnapshot[]> {
    return this.repository.findAll()
  }

  async export(): Promise<SnapshotExport> {
    return createSnapshotExport(await this.list())
  }

  async import(json: string): Promise<number> {
    return importSnapshots(this.repository, parseSnapshotExport(json))
  }
}
