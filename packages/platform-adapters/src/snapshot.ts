import type { StreamingPlatform, StreamingSnapshot, TrackMetrics } from '@zbm/domain'
import { createSnapshotFingerprint, createUuid, parseMetricNumber } from '@zbm/shared'
import type { RawTrackMetrics } from './contracts/platform-adapter'

export interface RawPlatformMetrics {
  followersText?: string
  listenersText?: string
  tracks: RawTrackMetrics[]
}

function sanitizeSourceUrl(sourceUrl: string): string {
  const url = new URL(sourceUrl)
  url.search = ''
  url.hash = ''
  return url.href
}

function parseTrack(raw: RawTrackMetrics, capturedAt: string): TrackMetrics {
  const streams = parseMetricNumber(raw.streamsText)
  const listeners = parseMetricNumber(raw.listenersText)
  const views = parseMetricNumber(raw.viewsText)
  const likes = parseMetricNumber(raw.likesText)
  const saves = parseMetricNumber(raw.savesText)
  return {
    trackName: raw.title,
    capturedAt,
    ...(raw.platformTrackId ? { trackId: raw.platformTrackId } : {}),
    ...(raw.isrc ? { isrc: raw.isrc } : {}),
    ...(raw.artist ? { artist: raw.artist } : {}),
    ...(streams !== undefined ? { streams } : {}),
    ...(listeners !== undefined ? { listeners } : {}),
    ...(views !== undefined ? { views } : {}),
    ...(likes !== undefined ? { likes } : {}),
    ...(saves !== undefined ? { saves } : {}),
  }
}

export function parsePlatformMetrics(
  platform: StreamingPlatform,
  raw: RawPlatformMetrics,
  sourceUrl: string,
  capturedAt = new Date().toISOString(),
  id = createUuid(),
): StreamingSnapshot {
  const followers = parseMetricNumber(raw.followersText)
  const listeners = parseMetricNumber(raw.listenersText)
  const snapshot: StreamingSnapshot = {
    id,
    platform,
    capturedAt,
    sourceUrl: sanitizeSourceUrl(sourceUrl),
    tracks: raw.tracks.filter((track) => track.title.trim()).map((track) => parseTrack(track, capturedAt)),
    ...(followers !== undefined || listeners !== undefined
      ? {
          artist: {
            capturedAt,
            ...(followers !== undefined ? { followers } : {}),
            ...(listeners !== undefined ? { listeners } : {}),
          },
        }
      : {}),
  }
  snapshot.fingerprint = createSnapshotFingerprint(snapshot)
  return snapshot
}
