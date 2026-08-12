import type { StreamingSnapshot } from '@zbm/domain'

export interface PlatformAdapter {
  supports(url: URL): boolean
  capture(): Promise<StreamingSnapshot>
}

export interface RawTrackMetrics {
  platformTrackId?: string
  isrc?: string
  title: string
  artist?: string
  streamsText?: string
  listenersText?: string
  viewsText?: string
  likesText?: string
  savesText?: string
}
