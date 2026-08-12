import type { PlatformAdapter, RawTrackMetrics } from '../contracts/platform-adapter'
import { findValueNearLabel, firstAttribute, firstText, matchingRows, trackIdFromHref } from '../dom'
import { parsePlatformMetrics, type RawPlatformMetrics } from '../snapshot'
import { amazonSelectors as selectors } from './selectors'

export type RawAmazonMetrics = RawPlatformMetrics

export function readAmazonDom(document: Document): RawAmazonMetrics {
  const tracks: RawTrackMetrics[] = matchingRows(document, selectors.trackRows).flatMap((row) => {
    const title = firstText(row, selectors.trackTitle)
    if (!title) return []
    const href = firstAttribute(row, selectors.trackLink, 'href')
    const artist = firstText(row, selectors.trackArtist)
    const platformTrackId = trackIdFromHref(href)
    const streamsText = firstText(row, selectors.trackStreams)
    const listenersText = firstText(row, selectors.trackListeners)
    const isrc = selectors.trackIsrc
      .map((selector) => row.querySelector(selector)?.getAttribute('data-isrc'))
      .find(Boolean)
    return [
      {
        title,
        ...(artist ? { artist } : {}),
        ...(platformTrackId ? { platformTrackId } : {}),
        ...(isrc ? { isrc } : {}),
        ...(streamsText ? { streamsText } : {}),
        ...(listenersText ? { listenersText } : {}),
      },
    ]
  })
  return {
    tracks,
    followersText: firstText(document, selectors.followers) ?? findValueNearLabel(document, ['seguidores', 'followers']),
    listenersText: firstText(document, selectors.listeners) ?? findValueNearLabel(document, ['ouvintes', 'listeners', 'fans']),
  }
}

export function parseAmazonMetrics(raw: RawAmazonMetrics, sourceUrl: string) {
  return parsePlatformMetrics('amazon', raw, sourceUrl)
}

export class AmazonAdapter implements PlatformAdapter {
  constructor(private readonly document: Document, private readonly url: URL) {}
  supports(url: URL): boolean {
    return url.hostname === 'artists.amazonmusic.com'
  }
  async capture() {
    return parseAmazonMetrics(readAmazonDom(this.document), this.url.href)
  }
}
