import { describe, expect, it } from 'vitest'
import { parsePlatformMetrics } from '../snapshot'

describe('platform parsing', () => {
  it('keeps unavailable metrics undefined', () => {
    const result = parsePlatformMetrics(
      'spotify',
      {
        followersText: '1,2 mil',
        tracks: [{ title: 'Margem de Erro', streamsText: '2.345' }],
      },
      'https://artists.spotify.com/c/artist/song/1?session=private#section',
      '2026-08-12T18:32:12.000Z',
      'snapshot-1',
    )
    expect(result.artist?.followers).toBe(1200)
    expect(result.artist?.listeners).toBeUndefined()
    expect(result.tracks[0]).toMatchObject({ trackName: 'Margem de Erro', streams: 2345 })
    expect(result.tracks[0]?.views).toBeUndefined()
    expect(result.capturedAt).toBe('2026-08-12T18:32:12.000Z')
    expect(result.sourceUrl).toBe('https://artists.spotify.com/c/artist/song/1')
    expect(result.fingerprint).toMatch(/^fnv1a-/)
  })
})
