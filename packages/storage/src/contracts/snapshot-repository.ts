import type { StreamingPlatform, StreamingSnapshot } from '@zbm/domain'

export interface SnapshotRepository {
  save(snapshot: StreamingSnapshot): Promise<void>
  findById(id: string): Promise<StreamingSnapshot | null>
  findAll(): Promise<StreamingSnapshot[]>
  findByPlatform(platform: StreamingPlatform): Promise<StreamingSnapshot[]>
  findBetween(from: Date, to: Date): Promise<StreamingSnapshot[]>
}
