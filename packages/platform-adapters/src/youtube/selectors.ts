export const youtubeSelectors = {
  followers: ['#subscriber-count', '[data-testid="subscriber-count"]', 'ytcd-channel-facts-item-view-model:first-child .value'],
  listeners: ['[data-testid="unique-viewers"]'],
  trackRows: ['ytcp-video-row', 'ytcp-entity-card', '[data-testid="video-row"]', 'main table tbody tr'],
  trackTitle: ['#video-title', '[data-testid="video-title"]', 'a[href*="/video/"]', 'td:first-child'],
  trackViews: ['#views', '[data-testid="views"]', '[data-column-key="views"]'],
  trackLikes: ['#likes', '[data-testid="likes"]', '[data-column-key="likes"]'],
  trackLink: ['a[href*="/video/"]', 'a[href*="watch?v="]'],
  trackIsrc: ['[data-isrc]'],
} as const
