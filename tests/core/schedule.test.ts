import { describe, expect, it } from 'vitest'
import { travelEstimate } from '../../src/core/geo'
import { nextOpening, isClosedAllDay } from '../../src/core/hours'
import { DAY_START_MINUTES, FIXED_LATE_PENALTY, INFEASIBLE_PENALTY, MEAL_PENALTY, scheduleDay } from '../../src/core/schedule'
import { HOTEL, placeAt } from './planFixtures'

const item = (p: ReturnType<typeof placeAt>, isMeal = false) => ({ place: p, isMeal })

describe('travelEstimate (F4.1)', () => {
  it('walks short distances at 4.5 km/h with a 1.3 detour factor', () => {
    expect(travelEstimate(HOTEL, placeAt('A', 750))).toEqual({ mode: 'walk', minutes: 13 })
  })
  it('uses transit above 1.5 km: 10 min + 25 km/h', () => {
    const t = travelEstimate(HOTEL, placeAt('A', 5000))
    expect(t.mode).toBe('transit')
    expect(t.minutes).toBe(Math.round(10 + (5000 * 1.3) / (25000 / 60)))
  })
})

describe('hours helpers for planning', () => {
  const hours = { 1: [{ open: '11:00', close: '14:00' }, { open: '17:00', close: '22:00' }], 2: [] }
  it('finds the next opening later the same day', () => {
    expect(nextOpening(hours, 1, 10 * 60)).toBe(11 * 60)
    expect(nextOpening(hours, 1, 15 * 60)).toBe(17 * 60)
    expect(nextOpening(hours, 1, 23 * 60)).toBeNull()
  })
  it('knows a day with an empty list is closed, unknown is not', () => {
    expect(isClosedAllDay(hours, 2)).toBe(true)
    expect(isClosedAllDay(hours, 3)).toBe(false)
  })
})

describe('scheduleDay', () => {
  it('returns an empty day as is', () => {
    expect(scheduleDay([], HOTEL, 1)).toMatchObject({ visits: [], back: null, travelMinutes: 0, cost: 0 })
  })

  it('computes arrival, leave and the trip back to the hotel', () => {
    const day = scheduleDay([item(placeAt('A', 750))], HOTEL, 1)
    expect(day.visits[0]).toMatchObject({ arrive: DAY_START_MINUTES + 13, start: DAY_START_MINUTES + 13, leave: DAY_START_MINUTES + 73 })
    expect(day.travelMinutes).toBe(26)
  })

  it('waits for opening and counts the wait in the cost', () => {
    const late = placeAt('A', 0, 0, { hours: { 1: [{ open: '11:00', close: '18:00' }] } })
    const v = scheduleDay([item(late)], HOTEL, 1).visits[0]!
    expect(v.waitMinutes).toBe(60)
    expect(v.start).toBe(11 * 60)
  })

  it('marks a place closed for the rest of the day as infeasible', () => {
    const closed = placeAt('A', 0, 0, { hours: { 1: [] } })
    const day = scheduleDay([item(closed)], HOTEL, 1)
    expect(day.visits[0]!.closed).toBe(true)
    expect(day.cost).toBeGreaterThanOrEqual(INFEASIBLE_PENALTY)
  })

  it('penalizes a meal outside the lunch and dinner windows', () => {
    const food = placeAt('F', 0, 0, { category: 'restaurant' })
    const atTen = scheduleDay([item(food, true)], HOTEL, 1)
    const atNoon = scheduleDay([item(food, true)], HOTEL, 1, 12 * 60)
    expect(atTen.visits[0]!.mealOutsideWindow).toBe(true)
    expect(atTen.cost - atNoon.cost).toBe(MEAL_PENALTY)
  })

  it('flags unknown hours without failing', () => {
    expect(scheduleDay([item(placeAt('A', 0, 0, { hours: {} }))], HOTEL, 1).visits[0]!.hoursUnknown).toBe(true)
  })
})

describe('fixed times (F4.7)', () => {
  it('waits for a fixed time and reports a late arrival', () => {
    const early = scheduleDay([{ place: placeAt('A', 750), isMeal: false, fixedStart: 13 * 60 }], HOTEL, 1)
    expect(early.visits[0]).toMatchObject({ start: 13 * 60, lateMinutes: 0 })
    const late = scheduleDay([{ place: placeAt('A', 750), isMeal: false, fixedStart: 10 * 60 }], HOTEL, 1)
    expect(late.visits[0]!.lateMinutes).toBe(13)
    expect(late.cost).toBeGreaterThan(FIXED_LATE_PENALTY)
  })
})
