import type { PlatformAdapter, RawTrackMetrics } from '../contracts/platform-adapter'
import { findValueNearLabel, firstAttribute, firstText, matchingRows, trackIdFromHref } from '../dom'
import { parsePlatformMetrics, type RawPlatformMetrics } from '../snapshot'
import { youtubeSelectors as selectors } from './selectors'

export type RawYouTubeMetrics = RawPlatformMetrics

function youtubeId(href?: string): string | undefined {
  if (!href) return undefined
  try {
    const url = new URL(href, 'https://studio.youtube.com')
    return url.searchParams.get('v') ?? trackIdFromHref(href)
  } catch {
    return trackIdFromHref(href)
  }
}

export function readYouTubeDom(document: Document): RawYouTubeMetrics {
  const tracks: RawTrackMetrics[] = matchingRows(document, selectors.trackRows).flatMap((row) => {
    const title = firstText(row, selectors.trackTitle)
    if (!title) return []
    const href = firstAttribute(row, selectors.trackLink, 'href')
    const platformTrackId = youtubeId(href)
    const viewsText = firstText(row, selectors.trackViews)
    const likesText = firstText(row, selectors.trackLikes)
    const isrc = selectors.trackIsrc
      .map((selector) => row.querySelector(selector)?.getAttribute('data-isrc'))
      .find(Boolean)
    return [
      {
        title,
        ...(platformTrackId ? { platformTrackId } : {}),
        ...(isrc ? { isrc } : {}),
        ...(viewsText ? { viewsText } : {}),
        ...(likesText ? { likesText } : {}),
      },
    ]
  })
  return {
    tracks,
    followersText:
      firstText(document, selectors.followers) ??
      findValueNearLabel(document, ['inscritos', 'subscribers', 'seguidores']),
    listenersText:
      firstText(document, selectors.listeners) ??
      findValueNearLabel(document, ['espectadores únicos', 'unique viewers']),
  }
}

export function parseYouTubeMetrics(raw: RawYouTubeMetrics, sourceUrl: string) {
  return parsePlatformMetrics('youtube', raw, sourceUrl)
}

export class YouTubeAdapter implements PlatformAdapter {
  constructor(private readonly document: Document, private readonly url: URL) {}
  supports(url: URL): boolean {
    return url.hostname === 'studio.youtube.com'
  }
  async capture() {
    return parseYouTubeMetrics(readYouTubeDom(this.document), this.url.href)
  }
}
