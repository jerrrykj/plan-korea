import { describe, expect, it } from 'vitest'
import { toClockTime, weeklyHours } from '../../src/core/weeklyHours'

describe('weeklyHours', () => {
  it('lists Monday first and Sunday last', () => {
    expect(weeklyHours({}).map((d) => d.weekday)).toEqual([1, 2, 3, 4, 5, 6, 0])
  })

  it('marks open, closed and unknown days', () => {
    const days = weeklyHours({ '1': [{ open: '09:00', close: '18:00' }], '2': [] })
    expect(days[0]).toEqual({ weekday: 1, status: 'open', ranges: ['09:00–18:00'] })
    expect(days[1]!.status).toBe('closed')
    expect(days[2]!.status).toBe('unknown')
  })

  it('shows a close after midnight as clock time', () => {
    const days = weeklyHours({ '5': [{ open: '18:00', close: '26:30' }] })
    expect(days[4]!.ranges).toEqual(['18:00–02:30'])
  })
})

describe('toClockTime', () => {
  it('keeps normal times and wraps 24:00+', () => {
    expect(toClockTime('23:59')).toBe('23:59')
    expect(toClockTime('24:00')).toBe('00:00')
    expect(toClockTime('26:15')).toBe('02:15')
  })
})
