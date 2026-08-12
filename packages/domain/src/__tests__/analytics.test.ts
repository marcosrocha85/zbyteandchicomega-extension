import { describe, expect, it } from 'vitest'
import type { StreamingSnapshot } from '../models'
import {
  aggregatePlatforms,
  aggregateTrackMetrics,
  buildDailySeries,
  calculateDelta,
  calculateGrowthRate,
  totalTrackMetric,
} from '../analytics'

const snapshot = (
  id: string,
  capturedAt: string,
  streams: number,
  platform: StreamingSnapshot['platform'] = 'spotify',
): StreamingSnapshot => ({
  id,
  platform,
  capturedAt,
  tracks: [{ trackName: 'Margem de Erro', isrc: 'BR-ABC-26-00001', streams, capturedAt }],
})

describe('analytics', () => {
  it('calculates deltas and growth rates without inventing missing values', () => {
    expect(calculateDelta(125, 100)).toBe(25)
    expect(calculateDelta(undefined, 100)).toBeUndefined()
    expect(calculateGrowthRate(125, 100)).toBe(25)
    expect(calculateGrowthRate(1, 0)).toBeUndefined()
  })

  it('keeps the last absolute value captured in each UTC day', () => {
    const data = [
      snapshot('1', '2026-08-10T09:00:00.000Z', 10),
      snapshot('2', '2026-08-10T18:00:00.000Z', 14),
      snapshot('3', '2026-08-11T18:00:00.000Z', 20),
    ]
    expect(buildDailySeries(data, (item) => totalTrackMetric(item, 'streams'))).toEqual([
      { date: '2026-08-10', value: 14 },
      { date: '2026-08-11', value: 20 },
    ])
  })

  it('aggregates the latest known absolute value from each platform', () => {
    const data = [
      snapshot('1', '2026-08-10T09:00:00.000Z', 10),
      snapshot('2', '2026-08-10T10:00:00.000Z', 7, 'amazon'),
      snapshot('3', '2026-08-10T11:00:00.000Z', 12),
    ]
    expect(aggregatePlatforms(data, 'streams').at(-1)?.value).toBe(19)
  })

  it('joins tracks by ISRC across the latest platform snapshots', () => {
    const tracks = aggregateTrackMetrics([
      snapshot('1', '2026-08-10T09:00:00.000Z', 10),
      snapshot('2', '2026-08-10T10:00:00.000Z', 7, 'amazon'),
    ])
    expect(tracks).toHaveLength(1)
    expect(tracks[0]?.streams).toBe(17)
  })
})
