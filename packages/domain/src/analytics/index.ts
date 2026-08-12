import type {
  StreamingPlatform,
  StreamingSnapshot,
  TrackMetricName,
  TrackMetrics,
} from '../models'

export interface TimeSeriesPoint {
  date: string
  value: number
}

export interface AggregatedTrackMetrics {
  identity: string
  trackName: string
  artist?: string
  streams?: number
  listeners?: number
  views?: number
  likes?: number
  saves?: number
}

export function calculateDelta(current?: number, previous?: number): number | undefined {
  if (current === undefined || previous === undefined) return undefined
  return current - previous
}

export function calculateGrowthRate(current?: number, previous?: number): number | undefined {
  const delta = calculateDelta(current, previous)
  if (delta === undefined || previous === 0) return undefined
  return (delta / previous) * 100
}

function utcDay(isoDate: string): string {
  return isoDate.slice(0, 10)
}

function utcWeek(isoDate: string): string {
  const date = new Date(isoDate)
  const day = date.getUTCDay() || 7
  date.setUTCDate(date.getUTCDate() - day + 1)
  return date.toISOString().slice(0, 10)
}

function buildPeriodSeries(
  snapshots: StreamingSnapshot[],
  valueSelector: (snapshot: StreamingSnapshot) => number | undefined,
  periodSelector: (isoDate: string) => string,
): TimeSeriesPoint[] {
  const periods = new Map<string, { capturedAt: string; value: number }>()

  for (const snapshot of [...snapshots].sort((a, b) => a.capturedAt.localeCompare(b.capturedAt))) {
    const value = valueSelector(snapshot)
    if (value === undefined) continue
    periods.set(periodSelector(snapshot.capturedAt), { capturedAt: snapshot.capturedAt, value })
  }

  return [...periods.entries()].map(([date, point]) => ({ date, value: point.value }))
}

export function buildDailySeries(
  snapshots: StreamingSnapshot[],
  valueSelector: (snapshot: StreamingSnapshot) => number | undefined,
): TimeSeriesPoint[] {
  return buildPeriodSeries(snapshots, valueSelector, utcDay)
}

export function buildWeeklySeries(
  snapshots: StreamingSnapshot[],
  valueSelector: (snapshot: StreamingSnapshot) => number | undefined,
): TimeSeriesPoint[] {
  return buildPeriodSeries(snapshots, valueSelector, utcWeek)
}

export function totalTrackMetric(
  snapshot: StreamingSnapshot,
  metric: TrackMetricName,
): number | undefined {
  const values = snapshot.tracks.map((track) => track[metric]).filter((value) => value !== undefined)
  return values.length > 0 ? values.reduce((sum, value) => sum + value, 0) : undefined
}

export function aggregatePlatforms(
  snapshots: StreamingSnapshot[],
  metric: TrackMetricName,
): TimeSeriesPoint[] {
  const current = new Map<StreamingPlatform, number>()
  const points: TimeSeriesPoint[] = []

  for (const snapshot of [...snapshots].sort((a, b) => a.capturedAt.localeCompare(b.capturedAt))) {
    const value = totalTrackMetric(snapshot, metric)
    if (value === undefined) continue
    current.set(snapshot.platform, value)
    points.push({
      date: snapshot.capturedAt,
      value: [...current.values()].reduce((sum, item) => sum + item, 0),
    })
  }

  return points
}

function trackIdentity(track: TrackMetrics, platform: StreamingPlatform): string {
  if (track.isrc) return `isrc:${track.isrc.toUpperCase()}`
  if (track.trackId) return `${platform}:${track.trackId}`
  return `title:${track.trackName.trim().toLocaleLowerCase()}:${track.artist?.trim().toLocaleLowerCase() ?? ''}`
}

export function aggregateTrackMetrics(snapshots: StreamingSnapshot[]): AggregatedTrackMetrics[] {
  const latestByPlatform = new Map<StreamingPlatform, StreamingSnapshot>()
  for (const snapshot of snapshots) {
    const current = latestByPlatform.get(snapshot.platform)
    if (!current || current.capturedAt < snapshot.capturedAt) latestByPlatform.set(snapshot.platform, snapshot)
  }

  const result = new Map<string, AggregatedTrackMetrics>()
  const metricNames: TrackMetricName[] = ['streams', 'listeners', 'views', 'likes', 'saves']

  for (const snapshot of latestByPlatform.values()) {
    for (const track of snapshot.tracks) {
      const identity = trackIdentity(track, snapshot.platform)
      const existing: AggregatedTrackMetrics = result.get(identity) ?? {
        identity,
        trackName: track.trackName,
        ...(track.artist ? { artist: track.artist } : {}),
      }
      for (const metric of metricNames) {
        const value = track[metric]
        if (value !== undefined) existing[metric] = (existing[metric] ?? 0) + value
      }
      result.set(identity, existing)
    }
  }

  return [...result.values()].sort(
    (a, b) => (b.streams ?? b.views ?? 0) - (a.streams ?? a.views ?? 0),
  )
}
