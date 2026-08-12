import type { PlatformAdapter } from './contracts/platform-adapter'
import { AmazonAdapter } from './amazon/amazon-adapter'
import { SpotifyAdapter } from './spotify/spotify-adapter'
import { YouTubeAdapter } from './youtube/youtube-adapter'

export * from './contracts/platform-adapter'
export * from './snapshot'
export * from './amazon/amazon-adapter'
export * from './spotify/spotify-adapter'
export * from './youtube/youtube-adapter'

export function createPlatformAdapter(document: Document, url: URL): PlatformAdapter | null {
  const adapters: PlatformAdapter[] = [
    new SpotifyAdapter(document, url),
    new AmazonAdapter(document, url),
    new YouTubeAdapter(document, url),
  ]
  return adapters.find((adapter) => adapter.supports(url)) ?? null
}

export function supportedPlatform(url: URL): boolean {
  return (
    url.hostname === 'artists.spotify.com' ||
    url.hostname === 'artists.amazonmusic.com' ||
    url.hostname === 'studio.youtube.com'
  )
}
