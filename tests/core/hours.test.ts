import { describe, expect, it } from 'vitest'
import { isOpenAt, isOpenLate, minutesToTime, minutesUntilClose, seoulTime, timeToMinutes } from '../../src/core/hours'
import type { OpeningHours } from '../../src/data/placeSchema'

const m = timeToMinutes
const MON = 1
const TUE = 2
const SAT = 6
const SUN = 0

const regular: OpeningHours = { '1': [{ open: '11:00', close: '22:00' }], '2': [] }
// 8.1 "Hours": closes after midnight (11:00-02:00 is stored as close 26:00)
const lateBar: OpeningHours = {
  '5': [{ open: '11:00', close: '26:00' }], // Friday
  '6': [{ open: '11:00', close: '26:00' }], // Saturday
}
const withBreak: OpeningHours = { '3': [{ open: '11:00', close: '15:00' }, { open: '17:00', close: '22:00' }] }

describe('isOpenAt', () => {
  it('is open between open and close, closed outside', () => {
    expect(isOpenAt(regular, MON, m('11:00'))).toBe(true)
    expect(isOpenAt(regular, MON, m('21:59'))).toBe(true)
    expect(isOpenAt(regular, MON, m('10:59'))).toBe(false)
    expect(isOpenAt(regular, MON, m('22:00'))).toBe(false) // close time itself = closed
  })

  it('is closed all day on a closed weekday', () => {
    expect(isOpenAt(regular, TUE, m('13:00'))).toBe(false)
  })

  it('returns null when hours for that day are unknown (8.1)', () => {
    expect(isOpenAt(regular, 4, m('13:00'))).toBeNull()
    expect(isOpenAt({}, MON, m('13:00'))).toBeNull()
  })

  it('handles a close after midnight with day rollover (8.1)', () => {
    expect(isOpenAt(lateBar, SAT, m('01:30'))).toBe(true) // still Friday night
    expect(isOpenAt(lateBar, SAT, m('02:00'))).toBe(false)
    expect(isOpenAt(lateBar, SUN, m('01:00'))).toBe(true) // Saturday night into Sunday
    expect(isOpenAt(lateBar, SUN, m('03:00'))).toBeNull() // Sunday itself is unknown
  })

  it('wraps Saturday night into Sunday and Sunday back to Saturday', () => {
    const sundayLate: OpeningHours = { '0': [{ open: '18:00', close: '25:00' }], '1': [] }
    expect(isOpenAt(sundayLate, MON, m('00:30'))).toBe(true)
  })

  it('respects a break time', () => {
    expect(isOpenAt(withBreak, 3, m('16:00'))).toBe(false)
    expect(isOpenAt(withBreak, 3, m('17:30'))).toBe(true)
  })
})

describe('minutesUntilClose', () => {
  it('counts minutes to closing, across midnight too', () => {
    expect(minutesUntilClose(regular, MON, m('21:00'))).toBe(60)
    expect(minutesUntilClose(lateBar, 5, m('23:00'))).toBe(180)
    expect(minutesUntilClose(lateBar, SAT, m('01:00'))).toBe(60)
  })

  it('is null when closed or unknown', () => {
    expect(minutesUntilClose(regular, TUE, m('12:00'))).toBeNull()
    expect(minutesUntilClose({}, MON, m('12:00'))).toBeNull()
  })
})

describe('isOpenLate', () => {
  it('is true only when the place closes after 22:00', () => {
    expect(isOpenLate(lateBar, 5)).toBe(true)
    expect(isOpenLate(regular, MON)).toBe(false) // closes exactly at 22:00
    expect(isOpenLate(regular, TUE)).toBe(false) // closed
    expect(isOpenLate(regular, 4)).toBeNull()
  })
})

describe('seoulTime', () => {
  it('uses Korea time whatever the device timezone is (8.1 "Time")', () => {
    // 2026-12-03 15:30 UTC = 2026-12-04 00:30 KST (Friday)
    expect(seoulTime(new Date('2026-12-03T15:30:00Z'))).toEqual({ weekday: 5, minutes: 30 })
    // 2026-12-06 03:00 UTC = 12:00 KST Sunday
    expect(seoulTime(new Date('2026-12-06T03:00:00Z'))).toEqual({ weekday: 0, minutes: 720 })
  })
})

describe('minutesToTime', () => {
  it('formats minutes as HH:mm', () => {
    expect(minutesToTime(0)).toBe('00:00')
    expect(minutesToTime(22 * 60 + 5)).toBe('22:05')
  })
  it('wraps times past midnight', () => {
    expect(minutesToTime(26 * 60 + 30)).toBe('02:30')
  })
})
