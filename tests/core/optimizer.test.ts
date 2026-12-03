import { describe, expect, it } from 'vitest'
import { stopsOfDay } from '../../src/core/itinerary'
import { autoPlan, dayWeekday, type AutoPlanInput } from '../../src/core/optimizer'
import type { ItineraryStop } from '../../src/data/tripSchema'
import { HOTEL, placeAt } from './planFixtures'

let n = 0
const newId = () => `new${++n}`
const stop = (placeId: string, day: number, order: number, extra: Partial<ItineraryStop> = {}): ItineraryStop => ({
  id: `stop-${placeId}`, placeId, day, order, locked: false, isMeal: false, status: 'PLANNED', ...extra,
})

// Two neighborhoods 8 km apart; 2026-12-07 is a Monday.
const west = ['W1', 'W2', 'W3'].map((id, i) => placeAt(id, 300 * (i + 1)))
const east = ['E1', 'E2', 'E3'].map((id, i) => placeAt(id, 300 * (i + 1), 8000))
const places = [...west, ...east]
const input = (stops: ItineraryStop[], extra: Partial<AutoPlanInput> = {}): AutoPlanInput => ({
  stops, places, hotel: HOTEL, startDate: '2026-12-07', totalDays: 2, fromDay: 1, taste: {}, budgetPerPerson: null, newId, ...extra,
})
const dayIds = (stops: ItineraryStop[], day: number) => stopsOfDay(stops, day).map((s) => s.placeId)

describe('autoPlan', () => {
  // The user put everything on day 1, mixing both areas.
  const messy = ['W1', 'E1', 'W2', 'E2', 'W3', 'E3'].map((id, i) => stop(id, 1, i))

  it('splits places into days by area', () => {
    // Both days mix the two areas, so each day would cross the city twice.
    const mixed = [stop('W1', 1, 0), stop('E1', 1, 1), stop('W3', 1, 2), stop('W2', 2, 0), stop('E2', 2, 1), stop('E3', 2, 2)]
    const r = autoPlan(input(mixed))
    const day1 = dayIds(r.stops, 1)
    const day2 = dayIds(r.stops, 2)
    expect(day1).toHaveLength(3)
    expect(new Set(day1.map((id) => id[0])).size).toBe(1)
    expect(new Set(day2.map((id) => id[0])).size).toBe(1)
  })

  it('keeps the user day split when it is already cheaper than k-means', () => {
    const tidy = [stop('W1', 1, 0), stop('W2', 1, 1), stop('W3', 1, 2), stop('E1', 2, 0), stop('E2', 2, 1), stop('E3', 2, 2)]
    const r = autoPlan(input(tidy))
    expect(r.afterMinutes).toBeLessThanOrEqual(r.beforeMinutes)
  })

  it('reports travel time saved vs. the user order', () => {
    const r = autoPlan(input(messy))
    expect(r.afterMinutes).toBeLessThan(r.beforeMinutes)
    expect(r.savedMinutes).toBe(r.beforeMinutes - r.afterMinutes)
  })

  it('keeps the stop ids, so nothing the user added is lost', () => {
    const r = autoPlan(input(messy))
    expect(r.stops.map((s) => s.id).sort()).toEqual(messy.map((s) => s.id).sort())
  })

  it('does not touch past days or visited stops', () => {
    const stops = [stop('W1', 1, 0), stop('E1', 2, 0, { status: 'VISITED' }), stop('W2', 2, 1), stop('E2', 2, 2)]
    const r = autoPlan(input(stops, { fromDay: 2 }))
    expect(r.stops.find((s) => s.placeId === 'W1')).toEqual(stops[0])
    expect(stopsOfDay(r.stops, 2)[0]).toMatchObject({ placeId: 'E1', status: 'VISITED', order: 0 })
  })

  it('keeps locked stops on their day', () => {
    const stops = [stop('E1', 1, 0, { locked: true }), stop('W1', 2, 0), stop('W2', 2, 1), stop('E2', 2, 2)]
    expect(dayIds(autoPlan(input(stops)).stops, 1)).toContain('E1')
  })

  it('puts a place on a day when it is open (fewest weekday closures)', () => {
    // E-places are closed on Mondays (day 1), so the east cluster must go to day 2.
    const closedMonday = (p: (typeof places)[number]) => ({ ...p, hours: { ...p.hours, 1: [] } })
    const r = autoPlan(input(messy, { places: [...west, ...east.map(closedMonday)] }))
    expect(dayIds(r.stops, 2).every((id) => id.startsWith('E'))).toBe(true)
    expect(r.days.every((d) => d.closedPlaceIds.length === 0)).toBe(true)
  })

  it('adds meals from nearby restaurants and replaces old auto meals', () => {
    const food = placeAt('R1', 450, 0, { category: 'restaurant' })
    const oldMeal = stop('R1', 1, 9, { isMeal: true, id: 'old-meal' })
    const r = autoPlan(input([...messy, oldMeal], { places: [...places, food] }))
    expect(r.stops.filter((s) => s.placeId === 'R1')).toHaveLength(1)
    expect(r.stops.find((s) => s.placeId === 'R1')!.id).not.toBe('old-meal')
    expect(r.days.reduce((sum, d) => sum + d.mealsAdded, 0)).toBe(1)
  })

  it('returns the plan unchanged when no day is left', () => {
    const r = autoPlan(input(messy, { fromDay: 3 }))
    expect(r.stops).toEqual(messy)
    expect(r.savedMinutes).toBe(0)
  })

  it('knows the weekday of each trip day', () => {
    expect(dayWeekday('2026-12-07', 1)).toBe(1)
    expect(dayWeekday('2026-12-07', 7)).toBe(0)
  })
})
