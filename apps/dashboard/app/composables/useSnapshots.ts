import type { StreamingPlatform, StreamingSnapshot, TrackMetricName } from '@zbm/domain'
import { IndexedDbSnapshotRepository, StorageGateway } from '@zbm/storage'

export function useSnapshots() {
  const snapshots = useState<StreamingSnapshot[]>('snapshots', () => [])
  const loading = useState('snapshots-loading', () => false)
  const loaded = useState('snapshots-loaded', () => false)
  const error = useState<string | null>('snapshots-error', () => null)

  function gateway() {
    return new StorageGateway(new IndexedDbSnapshotRepository())
  }

  async function load() {
    if (!import.meta.client || loading.value) return
    loading.value = true
    error.value = null
    try {
      snapshots.value = await gateway().list()
      loaded.value = true
    } catch (cause) {
      error.value = cause instanceof Error ? cause.message : 'Não foi possível ler o banco local.'
    } finally {
      loading.value = false
    }
  }

  async function importJson(json: string) {
    const count = await gateway().import(json)
    await load()
    return count
  }

  async function exportJson() {
    return JSON.stringify(await gateway().export(), null, 2)
  }

  const latestByPlatform = computed(() => {
    const latest = new Map<StreamingPlatform, StreamingSnapshot>()
    for (const snapshot of snapshots.value) {
      const current = latest.get(snapshot.platform)
      if (!current || current.capturedAt < snapshot.capturedAt) latest.set(snapshot.platform, snapshot)
    }
    return latest
  })

  function latestTrackTotal(metric: TrackMetricName): number | undefined {
    const values = [...latestByPlatform.value.values()].flatMap((snapshot) =>
      snapshot.tracks.map((track) => track[metric]).filter((value): value is number => value !== undefined),
    )
    return values.length ? values.reduce((sum, value) => sum + value, 0) : undefined
  }

  onMounted(load)

  return {
    snapshots,
    latestByPlatform,
    loading,
    loaded,
    error,
    load,
    importJson,
    exportJson,
    latestTrackTotal,
  }
}
