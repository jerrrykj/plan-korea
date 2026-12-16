import { describe, expect, it } from 'vitest'
import { optimizeOrder } from '../../src/core/route'
import { scheduleDay } from '../../src/core/schedule'
import { HOTEL, placeAt } from './planFixtures'

const items = (...places: ReturnType<typeof placeAt>[]) => places.map((place) => ({ place, isMeal: false }))
const ids = (r: { items: { place: { id: string } }[] }) => r.items.map((i) => i.place.id)

describe('optimizeOrder', () => {
  it('returns 0 or 1 stop as is', () => {
    expect(optimizeOrder([], HOTEL, 1).items).toEqual([])
    expect(ids(optimizeOrder(items(placeAt('A', 500)), HOTEL, 1))).toEqual(['A'])
  })

  it('visits points on a line in order instead of zig-zagging', () => {
    const r = optimizeOrder(items(placeAt('far', 1200), placeAt('near', 300), placeAt('mid', 700)), HOTEL, 1)
    expect(['near,mid,far', 'far,mid,near']).toContain(ids(r).join(','))
    expect(r.approximate).toBe(false)
  })

  it('is never worse than the given order', () => {
    const given = items(placeAt('A', 900, 900), placeAt('B', -800), placeAt('C', 900, -900), placeAt('D', -100, 1000))
    const before = scheduleDay(given, HOTEL, 1).cost
    expect(optimizeOrder(given, HOTEL, 1).cost).toBeLessThanOrEqual(before)
  })

  it('puts a place that opens late at the end of the day', () => {
    const evening = placeAt('evening', 300, 0, { hours: { 1: [{ open: '15:00', close: '22:00' }] } })
    const r = optimizeOrder(items(evening, placeAt('A', 600), placeAt('B', 900)), HOTEL, 1)
    expect(ids(r)[2]).toBe('evening')
  })

  it('switches to the approximate heuristic above 8 stops (8.1)', () => {
    const many = items(...Array.from({ length: 10 }, (_, i) => placeAt(`P${i}`, (i % 2 ? 1 : -1) * 100 * i, 50 * i, { visitMinutes: 20 })))
    const r = optimizeOrder(many, HOTEL, 1)
    expect(r.approximate).toBe(true)
    expect(r.items).toHaveLength(10)
    expect(r.cost).toBeLessThanOrEqual(scheduleDay(many, HOTEL, 1).cost)
  })
})

describe('fixed times in ordering (F4.7)', () => {
  it('puts the other stops before a stop fixed in the afternoon', () => {
    const fixed = { place: placeAt('fixed', 300), isMeal: false, fixedStart: 15 * 60 }
    const r = optimizeOrder([fixed, { place: placeAt('B', 600), isMeal: false }, { place: placeAt('C', 900), isMeal: false }], HOTEL, 1)
    expect(r.items[2]!.place.id).toBe('fixed')
  })
})
