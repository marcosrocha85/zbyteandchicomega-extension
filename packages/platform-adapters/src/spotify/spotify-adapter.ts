import type { PlatformAdapter, RawTrackMetrics } from '../contracts/platform-adapter'
import { findValueNearLabel, firstAttribute, firstText, matchingRows, trackIdFromHref } from '../dom'
import { parsePlatformMetrics, type RawPlatformMetrics } from '../snapshot'
import { spotifySelectors as selectors } from './selectors'

export type RawSpotifyMetrics = RawPlatformMetrics

export function readSpotifyDom(document: Document): RawSpotifyMetrics {
  const tracks: RawTrackMetrics[] = matchingRows(document, selectors.trackRows).flatMap((row) => {
    const title = firstText(row, selectors.trackTitle)
    if (!title) return []
    const href = firstAttribute(row, selectors.trackLink, 'href')
    const artist = firstText(row, selectors.trackArtist)
    const platformTrackId = trackIdFromHref(href)
    const streamsText = firstText(row, selectors.trackStreams)
    const listenersText = firstText(row, selectors.trackListeners)
    const savesText = firstText(row, selectors.trackSaves)
    const isrcElement = selectors.trackIsrc.map((selector) => row.querySelector(selector)).find(Boolean)
    return [
      {
        title,
        ...(artist ? { artist } : {}),
        ...(platformTrackId ? { platformTrackId } : {}),
        ...(isrcElement?.getAttribute('data-isrc') ? { isrc: isrcElement.getAttribute('data-isrc')! } : {}),
        ...(streamsText ? { streamsText } : {}),
        ...(listenersText ? { listenersText } : {}),
        ...(savesText ? { savesText } : {}),
      },
    ]
  })
  return {
    tracks,
    followersText: firstText(document, selectors.followers) ?? findValueNearLabel(document, ['seguidores', 'followers']),
    listenersText:
      firstText(document, selectors.listeners) ??
      findValueNearLabel(document, ['ouvintes mensais', 'monthly listeners', 'listeners']),
  }
}

export function parseSpotifyMetrics(raw: RawSpotifyMetrics, sourceUrl: string) {
  return parsePlatformMetrics('spotify', raw, sourceUrl)
}

export class SpotifyAdapter implements PlatformAdapter {
  constructor(private readonly document: Document, private readonly url: URL) {}
  supports(url: URL): boolean {
    return url.hostname === 'artists.spotify.com'
  }
  async capture() {
    return parseSpotifyMetrics(readSpotifyDom(this.document), this.url.href)
  }
}
