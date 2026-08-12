import type { StreamingSnapshot } from '@zbm/domain'
import type { SnapshotRepository } from '../contracts/snapshot-repository'

export const SNAPSHOT_SCHEMA_VERSION = 1 as const

export interface SnapshotExport {
  schemaVersion: typeof SNAPSHOT_SCHEMA_VERSION
  exportedAt: string
  snapshots: StreamingSnapshot[]
}

export function createSnapshotExport(snapshots: StreamingSnapshot[]): SnapshotExport {
  return {
    schemaVersion: SNAPSHOT_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    snapshots,
  }
}

function isSnapshot(value: unknown): value is StreamingSnapshot {
  if (!value || typeof value !== 'object') return false
  const item = value as Partial<StreamingSnapshot>
  const tracksAreValid =
    Array.isArray(item.tracks) &&
    item.tracks.every((track) => {
      if (!track || typeof track !== 'object') return false
      const candidate = track as Record<string, unknown>
      return (
        typeof candidate.trackName === 'string' &&
        typeof candidate.capturedAt === 'string' &&
        !Number.isNaN(Date.parse(candidate.capturedAt)) &&
        ['streams', 'listeners', 'views', 'likes', 'saves'].every(
          (metric) => candidate[metric] === undefined || typeof candidate[metric] === 'number',
        )
      )
    })
  return (
    typeof item.id === 'string' &&
    ['spotify', 'amazon', 'youtube'].includes(item.platform ?? '') &&
    typeof item.capturedAt === 'string' &&
    !Number.isNaN(Date.parse(item.capturedAt)) &&
    tracksAreValid
  )
}

export function parseSnapshotExport(json: string): SnapshotExport {
  const value: unknown = JSON.parse(json)
  if (!value || typeof value !== 'object') throw new Error('O arquivo não contém um backup válido.')
  const envelope = value as Partial<SnapshotExport>
  if (envelope.schemaVersion !== SNAPSHOT_SCHEMA_VERSION) {
    throw new Error(`Versão de backup incompatível: ${String(envelope.schemaVersion)}.`)
  }
  if (!Array.isArray(envelope.snapshots) || !envelope.snapshots.every(isSnapshot)) {
    throw new Error('O backup contém snapshots inválidos.')
  }
  return {
    schemaVersion: SNAPSHOT_SCHEMA_VERSION,
    exportedAt: envelope.exportedAt ?? new Date().toISOString(),
    snapshots: envelope.snapshots,
  }
}

export async function importSnapshots(
  repository: SnapshotRepository,
  data: SnapshotExport,
): Promise<number> {
  for (const snapshot of data.snapshots) await repository.save(snapshot)
  return data.snapshots.length
}
