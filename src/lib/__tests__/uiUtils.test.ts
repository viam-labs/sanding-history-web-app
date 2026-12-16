import { describe, it, expect } from 'vitest'
import { formatBytes } from '../uiUtils'

describe('formatBytes', () => {
  it.each([
    [0, '0 byte'],
    [999, '999 byte'],
    [52_000, '52 kB'],
    [1_500_000, '1.5 MB'],
    [50_000_000, '50 MB'],
    [3_200_000_000, '3.2 GB'],
    [5_000_000_000_000, '5,000 GB'],
  ])('%d → %s', (bytes, expected) => {
    expect(formatBytes(bytes)).toBe(expected)
  })
})
