export type StreamingPlatform = 'spotify' | 'amazon' | 'youtube'

export interface TrackIdentity {
  platformTrackId?: string
  isrc?: string
  title: string
  artist?: string
}

export interface TrackMetrics {
  trackId?: string
  isrc?: string
  trackName: string
  artist?: string
  streams?: number
  listeners?: number
  views?: number
  likes?: number
  saves?: number
  capturedAt: string
}

export interface ArtistMetrics {
  followers?: number
  listeners?: number
  capturedAt: string
}

export interface StreamingSnapshot {
  id: string
  platform: StreamingPlatform
  artist?: ArtistMetrics
  tracks: TrackMetrics[]
  capturedAt: string
  sourceUrl?: string
  fingerprint?: string
}

export type TrackMetricName = 'streams' | 'listeners' | 'views' | 'likes' | 'saves'
