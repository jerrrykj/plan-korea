import { describe, expect, it } from 'vitest'
import { formatHome, formatKrw, formatKrwRange } from '../../src/core/money'

describe('money', () => {
  it('formats KRW with thousands separators', () => {
    expect(formatKrw(12000, 'en-US')).toBe('₩12,000')
    expect(formatKrw(0, 'en-US')).toBe('₩0')
  })

  it('formats a range, or a single amount when min = max', () => {
    expect(formatKrwRange({ min: 12000, max: 18000 }, 'en-US')).toBe('₩12,000–18,000')
    expect(formatKrwRange({ min: 3000, max: 3000 }, 'ko-KR')).toBe('₩3,000')
  })
})

describe('formatHome (F6.3)', () => {
  it('converts KRW with the manual rate', () => {
    expect(formatHome(50000, 0.0007, 'USD', 'en-US')).toBe('$35.00')
  })
  it('returns null without a rate', () => {
    expect(formatHome(50000, undefined, 'USD', 'en-US')).toBeNull()
  })
  it('rounds currencies without decimals', () => {
    expect(formatHome(10000, 18.5, 'VND', 'en-US')).toMatch(/185,000/)
  })
})
