export const spotifySelectors = {
  followers: ['[data-testid="followers-count"]', '[data-testid="stat-followers"] [data-value]'],
  listeners: ['[data-testid="monthly-listeners"]', '[data-testid="stat-listeners"] [data-value]'],
  trackRows: ['[data-testid="track-row"]', '[role="row"][data-testid*="track"]', 'main table tbody tr'],
  trackTitle: ['[data-testid="track-name"]', '[data-testid="entity-title"]', 'a[href*="/song/"]', 'td:first-child'],
  trackArtist: ['[data-testid="artist-name"]'],
  trackStreams: ['[data-testid="streams"]', '[data-column-key="streams"]'],
  trackListeners: ['[data-testid="listeners"]', '[data-column-key="listeners"]'],
  trackSaves: ['[data-testid="saves"]', '[data-column-key="saves"]'],
  trackLink: ['a[href*="/song/"]', 'a[href*="/track/"]'],
  trackIsrc: ['[data-isrc]'],
} as const
