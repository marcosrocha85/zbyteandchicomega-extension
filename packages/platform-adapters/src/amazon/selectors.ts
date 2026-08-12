export const amazonSelectors = {
  followers: ['[data-testid="followers"]', '[data-testid="follower-count"]'],
  listeners: ['[data-testid="listeners"]', '[data-testid="fan-count"]'],
  trackRows: ['[data-testid="song-row"]', '[data-testid="track-row"]', 'main table tbody tr'],
  trackTitle: ['[data-testid="song-title"]', '[data-testid="track-title"]', 'a[href*="/song/"]', 'td:first-child'],
  trackArtist: ['[data-testid="artist-name"]'],
  trackStreams: ['[data-testid="streams"]', '[data-testid="plays"]', '[data-column-key="streams"]'],
  trackListeners: ['[data-testid="listeners"]', '[data-column-key="listeners"]'],
  trackLink: ['a[href*="/song/"]', 'a[href*="/track/"]'],
  trackIsrc: ['[data-isrc]'],
} as const
