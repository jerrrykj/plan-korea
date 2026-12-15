import { describe, expect, it } from 'vitest'
import { firstPlannableDay } from '../../src/core/tripProgress'
import { stopsFromWishes } from '../../src/core/wishPlan'
import type { ItineraryStop } from '../../src/data/tripSchema'

let n = 0
const newId = () => `s${++n}`
const stop = (placeId: string, day: number, extra: Partial<ItineraryStop> = {}): ItineraryStop => ({
  id: newId(), placeId, day, order: 0, locked: false, isMeal: false, status: 'PLANNED', ...extra,
})

describe('stopsFromWishes', () => {
  it('spreads the picks over the days in turn', () => {
    const out = stopsFromWishes([], ['a', 'b', 'c'], 1, 2, true, newId)
    expect(out.map((s) => [s.placeId, s.day])).toEqual([['a', 1], ['b', 2], ['c', 1]])
  })

  it('keeps existing stops and never adds a place twice', () => {
    const out = stopsFromWishes([stop('a', 1)], ['a', 'b'], 1, 1, true, newId)
    expect(out.map((s) => s.placeId)).toEqual(['a', 'b'])
  })

  it('replaces only planned, unlocked stops from the first day when asked', () => {
    const before = [stop('old', 1), stop('locked', 1, { locked: true }), stop('done', 1, { status: 'VISITED' }), stop('past', 1)]
    const out = stopsFromWishes(before, ['new'], 1, 1, false, newId)
    expect(out.map((s) => s.placeId)).toEqual(['locked', 'done', 'new'])
    const during = stopsFromWishes([stop('yesterday', 1), stop('today', 2)], ['new'], 2, 2, false, newId)
    expect(during.map((s) => s.placeId)).toEqual(['yesterday', 'new'])
  })

  it('changes nothing after the trip', () => {
    const before = [stop('a', 1)]
    expect(stopsFromWishes(before, ['b'], 3, 2, false, newId)).toEqual(before)
  })
})

describe('firstPlannableDay', () => {
  it('is day 1 before, today during and none after the trip', () => {
    expect(firstPlannableDay({ phase: 'before', daysToGo: 3, totalDays: 4 }, 4)).toBe(1)
    expect(firstPlannableDay({ phase: 'during', day: 2, totalDays: 4 }, 4)).toBe(2)
    expect(firstPlannableDay({ phase: 'after', totalDays: 4 }, 4)).toBe(5)
  })
})
