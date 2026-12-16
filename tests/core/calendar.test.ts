import { describe, expect, it } from 'vitest'
import { calendarMonths, tripDayKind, tripDayNumber, tripIcs } from '../../src/core/calendar'

describe('calendarMonths', () => {
  it('builds Sunday-first weeks for one month', () => {
    const [dec] = calendarMonths('2026-12-10', '2026-12-13')
    expect(dec!.month).toBe('2026-12')
    expect(dec!.weeks[0]).toEqual([null, null, '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05'])
    expect(dec!.weeks.flat().filter(Boolean)).toHaveLength(31)
    expect(dec!.weeks.every((w) => w.length === 7)).toBe(true)
  })
  it('covers a trip across the new year', () => {
    expect(calendarMonths('2026-12-30', '2027-01-03').map((m) => m.month)).toEqual(['2026-12', '2027-01'])
  })
})

describe('trip days', () => {
  it('marks the first, middle and last day', () => {
    expect(tripDayKind('2026-12-10', '2026-12-10', '2026-12-13')).toBe('start')
    expect(tripDayKind('2026-12-11', '2026-12-10', '2026-12-13')).toBe('during')
    expect(tripDayKind('2026-12-13', '2026-12-10', '2026-12-13')).toBe('end')
    expect(tripDayKind('2026-12-14', '2026-12-10', '2026-12-13')).toBeNull()
    expect(tripDayNumber('2026-12-12', '2026-12-10', '2026-12-13')).toBe(3)
    expect(tripDayNumber('2026-12-09', '2026-12-10', '2026-12-13')).toBeNull()
  })
})

describe('tripIcs', () => {
  it('has a whole-trip event and one event per day, escaped, with CRLF lines', () => {
    const ics = tripIcs(
      { id: 't1', name: 'Seoul, 4 days', startDate: '2026-12-10', endDate: '2026-12-13' },
      [{ date: '2026-12-10', title: 'Day 1', lines: ['10:00 Gyeongbokgung', '12:00 Lunch; noodles'] }],
      '20261216T090000Z',
    )
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true)
    expect(ics).toContain('DTSTART;VALUE=DATE:20261210\r\nDTEND;VALUE=DATE:20261214\r\nSUMMARY:Seoul\\, 4 days')
    expect(ics).toContain('DESCRIPTION:10:00 Gyeongbokgung\\n12:00 Lunch\\; noodles')
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(2)
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true)
  })
})
