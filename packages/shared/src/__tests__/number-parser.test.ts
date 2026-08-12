import { describe, expect, it } from 'vitest'
import { parseMetricNumber } from '../index'

describe('parseMetricNumber', () => {
  it.each([
    ['1.234', 1234],
    ['1,234', 1234],
    ['12.345.678', 12_345_678],
    ['12,345,678', 12_345_678],
    ['1.234,56', 1235],
    ['1,234.56', 1235],
    ['1.2K', 1200],
    ['1,2 mil', 1200],
    ['2M', 2_000_000],
    ['2 mi', 2_000_000],
    ['2 milhões', 2_000_000],
    ['987 ouvintes', 987],
    [' 4 321 ', 4321],
  ])('normalizes %s', (input, expected) => {
    expect(parseMetricNumber(input)).toBe(expected)
  })

  it.each([undefined, null, '', '—', 'N/A', 'sem dados'])(
    'returns undefined for unavailable value %s',
    (input) => expect(parseMetricNumber(input)).toBeUndefined(),
  )
})
