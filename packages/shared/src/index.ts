import type { StreamingSnapshot } from '@zbm/domain'

const EMPTY_VALUES = new Set(['', '-', '—', 'n/a', 'na', 'indisponível'])

export function parseMetricNumber(input?: string | null): number | undefined {
  if (input === undefined || input === null) return undefined
  const normalized = input.trim().toLocaleLowerCase().replace(/\u00a0/g, ' ')
  if (EMPTY_VALUES.has(normalized)) return undefined

  const suffixMatch = normalized.match(/(?:\s|\d)(k|mil|m|mi|milh(?:ão|oes|ões))\b/)
  const suffix = suffixMatch?.[1]
  const multiplier = suffix === 'k' || suffix === 'mil' ? 1_000 : suffix ? 1_000_000 : 1
  let numeric = normalized.replace(/[^\d,.-]/g, '').replace(/(?!^)-/g, '')
  if (!/\d/.test(numeric)) return undefined

  const comma = numeric.lastIndexOf(',')
  const dot = numeric.lastIndexOf('.')
  if (comma >= 0 && dot >= 0) {
    const decimalSeparator = comma > dot ? ',' : '.'
    const groupSeparator = decimalSeparator === ',' ? '.' : ','
    numeric = numeric.split(groupSeparator).join('').replace(decimalSeparator, '.')
  } else {
    const separator = comma >= 0 ? ',' : dot >= 0 ? '.' : undefined
    if (separator) {
      const parts = numeric.split(separator)
      const lastPart = parts.at(-1) ?? ''
      const isDecimal = multiplier > 1 || (parts.length === 2 && lastPart.length !== 3)
      numeric = isDecimal ? `${parts.slice(0, -1).join('')}.${lastPart}` : parts.join('')
    }
  }

  const value = Number(numeric) * multiplier
  return Number.isFinite(value) ? Math.round(value) : undefined
}

export function createUuid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (character) => {
    const random = Math.floor(Math.random() * 16)
    const value = character === 'x' ? random : (random & 0x3) | 0x8
    return value.toString(16)
  })
}

function canonicalSnapshot(snapshot: StreamingSnapshot): string {
  return JSON.stringify({
    platform: snapshot.platform,
    capturedAt: snapshot.capturedAt,
    artist: snapshot.artist,
    tracks: [...snapshot.tracks].sort((a, b) => a.trackName.localeCompare(b.trackName)),
  })
}

export function createSnapshotFingerprint(snapshot: StreamingSnapshot): string {
  let hash = 0x811c9dc5
  for (const character of canonicalSnapshot(snapshot)) {
    hash ^= character.charCodeAt(0)
    hash = Math.imul(hash, 0x01000193)
  }
  return `fnv1a-${(hash >>> 0).toString(16).padStart(8, '0')}`
}
