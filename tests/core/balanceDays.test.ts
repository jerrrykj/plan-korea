import { describe, expect, it } from 'vitest'
import { balanceDays, estimatedEnd } from '../../src/core/balanceDays'
import { optimizeOrder } from '../../src/core/route'
import { DAY_END_MINUTES, endsLate, scheduleDay } from '../../src/core/schedule'
import { HOTEL, placeAt } from './planFixtures'

type It = { place: ReturnType<typeof placeAt>; isMeal: boolean; locked?: boolean }
const long = (id: string, north: number, locked = false): It => ({ place: placeAt(id, north, 0, { visitMinutes: 150 }), isMeal: false, locked })
const route = (items: It[]) => optimizeOrder(items, HOTEL, 1)
const opts = (maxPerDay = 6) => ({ hotel: HOTEL, weekdays: [1, 1], maxPerDay, canMove: (i: It) => !i.locked })

describe('balanceDays', () => {
  it('moves stops off a day that would end after 21:00', () => {
    const busy = route(['A', 'B', 'C', 'D', 'E'].map((id, i) => long(id, 300 + i * 200)))
    expect(estimatedEnd(busy.items, HOTEL, 1)!).toBeGreaterThan(DAY_END_MINUTES)
    const [one, two] = balanceDays([busy, route([])], opts())
    expect(one!.items.length + two!.items.length).toBe(5)
    expect(two!.items.length).toBeGreaterThan(0)
    for (const r of [one!, two!]) expect(estimatedEnd(r.items, HOTEL, 1)!).toBeLessThanOrEqual(DAY_END_MINUTES)
  })

  it('keeps locked stops and respects the stops-per-day limit', () => {
    const busy = route(['A', 'B', 'C', 'D', 'E'].map((id, i) => long(id, 300 + i * 200, true)))
    const full = route([long('X', 100)])
    const [one, two] = balanceDays([busy, full], opts(1))
    expect(one!.items).toHaveLength(5)
    expect(two!.items).toHaveLength(1)
  })

  it('leaves days that already end on time alone', () => {
    const calm = route([long('A', 300), long('B', 500)])
    const other = route([long('C', 700)])
    const [one, two] = balanceDays([calm, other], opts())
    expect(one!.items.map((i) => i.place.id)).toEqual(calm.items.map((i) => i.place.id))
    expect(two!.items).toHaveLength(1)
  })

  it('endsLate looks at when the last stop is left', () => {
    expect(endsLate(scheduleDay([long('A', 300)], HOTEL, 1))).toBe(false)
    expect(endsLate(scheduleDay(['A', 'B', 'C', 'D', 'E'].map((id, i) => long(id, 300 + i * 200)), HOTEL, 1))).toBe(true)
  })

  it('swaps a long stop with a short one when the other day is full', () => {
    const short = (id: string, north: number): It => ({ place: placeAt(id, north, 0, { visitMinutes: 30 }), isMeal: false })
    const busy = route(['A', 'B', 'C', 'D'].map((id, i) => long(id, 300 + i * 200)))
    const calm = route(['P', 'Q', 'R', 'S'].map((id, i) => short(id, 400 + i * 200)))
    expect(estimatedEnd(busy.items, HOTEL, 1)!).toBeGreaterThan(DAY_END_MINUTES)
    const [one, two] = balanceDays([busy, calm], opts(4))
    expect(one!.items).toHaveLength(4)
    expect(two!.items).toHaveLength(4)
    for (const r of [one!, two!]) expect(estimatedEnd(r.items, HOTEL, 1)!).toBeLessThanOrEqual(DAY_END_MINUTES)
  })
})

