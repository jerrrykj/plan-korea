import { describe, expect, it } from 'vitest'
import {
  activeStopsOfDay, addStop, clampToDays, isPlanned, moveStopTo, planBExclusions, removeStop, replaceStop, setFixedTime, setStopStatus, stopsOfDay,
  toggleLock, toPlanItem,
} from '../../src/core/itinerary'
import type { ItineraryStop } from '../../src/data/tripSchema'

let n = 0
const newId = () => `s${++n}`
const stop = (id: string, placeId: string, day: number, order: number, extra: Partial<ItineraryStop> = {}): ItineraryStop => ({
  id, placeId, day, order, locked: false, isMeal: false, status: 'PLANNED', ...extra,
})
const base = [stop('a', 'P1', 1, 0), stop('b', 'P2', 1, 1), stop('c', 'P3', 2, 0)]

describe('itinerary stop operations', () => {
  it('lists a day in order', () => {
    expect(stopsOfDay([base[1]!, base[0]!], 1).map((s) => s.id)).toEqual(['a', 'b'])
  })

  it('adds a place at the end of a day, but never twice', () => {
    const added = addStop(base, 'P9', 1, newId)
    expect(stopsOfDay(added, 1).map((s) => s.placeId)).toEqual(['P1', 'P2', 'P9'])
    expect(addStop(base, 'P1', 2, newId)).toHaveLength(3)
    expect(base).toHaveLength(3) // input unchanged
  })

  it('removes a stop and renumbers the day', () => {
    expect(stopsOfDay(removeStop(base, 'a'), 1)).toEqual([{ ...base[1]!, order: 0 }])
  })

  it('changes status and lock', () => {
    const skipped = setStopStatus(base, 'a', 'SKIPPED')
    expect(activeStopsOfDay(skipped, 1).map((s) => s.id)).toEqual(['b'])
    expect(isPlanned(skipped, 'P1')).toBe(false)
    expect(toggleLock(base, 'a')[0]!.locked).toBe(true)
  })

  it('replaces a stop with a Plan B place right after it (F3.6)', () => {
    const { stops, newStopId } = replaceStop(base, 'a', 'P7', newId)
    const day = stopsOfDay(stops, 1)
    expect(day.map((s) => s.placeId)).toEqual(['P1', 'P7', 'P2'])
    expect(day[0]).toMatchObject({ status: 'REPLACED', replacedById: newStopId })
    expect(day[1]).toMatchObject({ status: 'PLANNED', order: 1 })
  })

  it('moves stops of removed days to the new last day', () => {
    const clamped = clampToDays(base, 1)
    expect(stopsOfDay(clamped, 1).map((s) => s.id)).toEqual(['a', 'b', 'c'])
  })

  it('excludes every place of the day from Plan B, including replaced ones, and planned places', () => {
    const { stops } = replaceStop(base, 'a', 'P7', newId)
    expect(planBExclusions(stops, 1).sort()).toEqual(['P1', 'P2', 'P3', 'P7'])
  })

  it('also excludes places planned on other days, but not ones skipped there', () => {
    const skippedElsewhere = setStopStatus(base, 'c', 'SKIPPED')
    expect(planBExclusions(skippedElsewhere, 1).sort()).toEqual(['P1', 'P2'])
  })
})

describe('F4.7 manual override', () => {
  const mk = (id: string, order: number, extra: Partial<ItineraryStop> = {}): ItineraryStop => ({
    id, placeId: `P-${id}`, day: 1, order, locked: false, isMeal: false, status: 'PLANNED', ...extra,
  })
  const day = [mk('a', 0), mk('x', 1, { status: 'SKIPPED' }), mk('b', 2), mk('c', 3), mk('d', 0, { day: 2 })]
  const ids = (list: ItineraryStop[], d = 1) => activeStopsOfDay(list, d).map((s) => s.id)

  it('moves a stop among the active stops of its day', () => {
    expect(ids(moveStopTo(day, 'c', 0))).toEqual(['c', 'a', 'b'])
    expect(ids(moveStopTo(day, 'a', 9))).toEqual(['b', 'c', 'a'])
    expect(ids(moveStopTo(day, 'b', 1))).toEqual(['a', 'b', 'c'])
    expect(moveStopTo(day, 'c', 0).find((s) => s.id === 'x')?.order).toBe(1)
    expect(ids(moveStopTo(day, 'c', 0), 2)).toEqual(['d'])
  })

  it('sets a fixed time with a lock and clears it', () => {
    const fixed = setFixedTime(day, 'b', '14:00').find((s) => s.id === 'b')!
    expect(fixed).toMatchObject({ fixedTime: '14:00', locked: true })
    const cleared = setFixedTime([fixed], 'b', null)[0]!
    expect(cleared.fixedTime).toBeUndefined()
    expect(cleared.locked).toBe(true)
  })

  it('turns a fixed time into minutes for scheduling', () => {
    expect(toPlanItem(mk('a', 0, { fixedTime: '09:30' }), { category: 'sight' }).fixedStart).toBe(570)
    const meal = toPlanItem(mk('a', 0), { category: 'restaurant' })
    expect(meal.isMeal).toBe(true)
    expect(meal.fixedStart).toBeUndefined()
  })
})
