import { describe, expect, it } from 'vitest'
import { addDays, daysBetween, formatDateRange, isIsoDate, seoulDate } from '../../src/core/dates'

describe('dates', () => {
  it('accepts real calendar dates only', () => {
    expect(isIsoDate('2026-12-10')).toBe(true)
    expect(isIsoDate('2028-02-29')).toBe(true) // leap year
    expect(isIsoDate('2026-02-30')).toBe(false)
    expect(isIsoDate('2026-13-01')).toBe(false)
    expect(isIsoDate('10/12/2026')).toBe(false)
    expect(isIsoDate('')).toBe(false)
  })

  it('counts days between dates, across months and years', () => {
    expect(daysBetween('2026-12-10', '2026-12-13')).toBe(3)
    expect(daysBetween('2026-12-30', '2027-01-02')).toBe(3)
    expect(daysBetween('2026-12-13', '2026-12-10')).toBe(-3)
  })

  it('adds days', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  })

  it('gives the date in Korea, not on the device (8.1 "Time")', () => {
    expect(seoulDate(new Date('2026-12-03T15:30:00Z'))).toBe('2026-12-04')
    expect(seoulDate(new Date('2026-12-03T14:59:00Z'))).toBe('2026-12-03')
  })

  it('formats a date range', () => {
    // Intl puts thin spaces around the dash, so match any whitespace.
    expect(formatDateRange('2026-12-10', '2026-12-13', 'en-US')).toMatch(/^Dec 10\s–\s13, 2026$/)
  })
})
