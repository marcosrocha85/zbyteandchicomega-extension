import {
  buildDailySeries,
  calculateDelta,
  calculateGrowthRate,
  totalTrackMetric,
  type StreamingPlatform,
  type StreamingSnapshot,
  type TimeSeriesPoint,
} from '@zbm/domain'

export const platformNames: Record<StreamingPlatform, string> = {
  spotify: 'Spotify',
  amazon: 'Amazon Music',
  youtube: 'YouTube',
}

export const platformColors: Record<StreamingPlatform, string> = {
  spotify: '#168448',
  amazon: '#3978c5',
  youtube: '#c43b35',
}

export function formatMetric(value?: number): string {
  return value === undefined ? '—' : new Intl.NumberFormat('pt-BR').format(value)
}

export function formatDate(value?: string): string {
  if (!value) return '—'
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(
    new Date(value),
  )
}

export function knownPlays(snapshot: StreamingSnapshot): number | undefined {
  return totalTrackMetric(snapshot, 'streams') ?? totalTrackMetric(snapshot, 'views')
}

export function platformDailySeries(
  snapshots: StreamingSnapshot[],
  platform: StreamingPlatform,
): TimeSeriesPoint[] {
  return buildDailySeries(
    snapshots.filter((snapshot) => snapshot.platform === platform),
    knownPlays,
  )
}

function latestPerPlatform(snapshots: StreamingSnapshot[]): Map<StreamingPlatform, StreamingSnapshot> {
  const latest = new Map<StreamingPlatform, StreamingSnapshot>()
  for (const snapshot of snapshots) {
    const current = latest.get(snapshot.platform)
    if (!current || current.capturedAt < snapshot.capturedAt) latest.set(snapshot.platform, snapshot)
  }
  return latest
}

function totalLatestKnownPlays(snapshots: StreamingSnapshot[]): number | undefined {
  const values = [...latestPerPlatform(snapshots).values()]
    .map(knownPlays)
    .filter((value): value is number => value !== undefined)
  return values.length ? values.reduce((sum, value) => sum + value, 0) : undefined
}

export function growthForDays(
  snapshots: StreamingSnapshot[],
  days: number,
): { delta?: number; rate?: number } {
  const lastDate = snapshots.map((item) => item.capturedAt).sort().at(-1)
  if (!lastDate) return {}
  const cutoff = new Date(new Date(lastDate).getTime() - days * 86_400_000).toISOString()
  const current = totalLatestKnownPlays(snapshots)
  const previous = totalLatestKnownPlays(snapshots.filter((item) => item.capturedAt <= cutoff))
  const delta = calculateDelta(current, previous)
  const rate = calculateGrowthRate(current, previous)
  return {
    ...(delta !== undefined ? { delta } : {}),
    ...(rate !== undefined ? { rate } : {}),
  }
}

export function aggregateDailyPlays(snapshots: StreamingSnapshot[]): TimeSeriesPoint[] {
  const platforms: StreamingPlatform[] = ['spotify', 'amazon', 'youtube']
  const dates = [...new Set(platforms.flatMap((platform) => platformDailySeries(snapshots, platform).map((p) => p.date)))].sort()
  const current = new Map<StreamingPlatform, number>()
  return dates.map((date) => {
    for (const platform of platforms) {
      const point = platformDailySeries(snapshots, platform).find((item) => item.date === date)
      if (point) current.set(platform, point.value)
    }
    return { date, value: [...current.values()].reduce((sum, value) => sum + value, 0) }
  })
}
