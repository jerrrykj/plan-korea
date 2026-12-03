import { compressToEncodedURIComponent } from 'lz-string'
import { describe, expect, it } from 'vitest'
import { copyOfTrip, decodeTrip, encodeTrip, shareUrl, shareableTrip } from '../../src/data/shareTrip'
import type { Trip } from '../../src/data/tripSchema'

const trip: Trip = {
  id: 'trip-1', name: 'Seoul 서울', city: 'Seoul', startDate: '2026-12-10', endDate: '2026-12-13',
  travelers: [{ id: 'uuid-a', name: 'Minh' }, { id: 'uuid-b', name: '지우' }],
  dailyBudgetPerPerson: 50000, homeCurrency: 'USD', status: 'PLANNED', createdAt: '2026-12-03T00:00:00.000Z',
  stops: [{ id: 'uuid-s', placeId: 'P1', day: 1, order: 0, status: 'VISITED', locked: false, isMeal: false }],
  expenses: [{ id: 'uuid-e', amount: 10000, payerId: 'uuid-a', split: [{ travelerId: 'uuid-a', share: 5000 }, { travelerId: 'uuid-b', share: 5000 }], category: 'food', date: '2026-12-10' }],
  ratings: [{ id: 'r1', placeId: 'P1', stars: 5, createdAt: '2026-12-10T05:00:00.000Z' }],
  planBEvents: [{ id: 'p1', stopId: 's1', originalPlaceId: 'P1', reason: 'FULL', candidates: [], createdAt: '2026-12-10T04:00:00.000Z' }],
}
const code = (value: unknown) => compressToEncodedURIComponent(JSON.stringify(value))

describe('share a trip (F10.3)', () => {
  it('round-trips the trip, stops and expenses, keeping Korean text', () => {
    const result = decodeTrip(encodeTrip(trip))
    expect(result).toEqual({ ok: true, trip: shareableTrip(trip) })
  })
  it('keeps ratings and Plan B history private', () => {
    const shared = shareableTrip(trip)
    expect(shared.ratings).toBeUndefined()
    expect(shared.planBEvents).toBeUndefined()
    expect(trip.ratings).toHaveLength(1) // the original is not changed
  })
  it('keeps flags and the link to a replacing stop', () => {
    const withReplace: Trip = {
      ...trip,
      stops: [
        { id: 'x1', placeId: 'P1', day: 1, order: 0, status: 'REPLACED', locked: true, isMeal: true, replacedById: 'x2' },
        { id: 'x2', placeId: 'P2', day: 1, order: 1, status: 'PLANNED', locked: false, isMeal: false },
      ],
    }
    const result = decodeTrip(encodeTrip(withReplace))
    expect(result.ok && result.trip.stops).toEqual([
      { id: 's1', placeId: 'P1', day: 1, order: 0, status: 'REPLACED', locked: true, isMeal: true, replacedById: 's2' },
      { id: 's2', placeId: 'P2', day: 1, order: 1, status: 'PLANNED', locked: false, isMeal: false },
    ])
  })
  it('keeps a trip without stops or expenses as it is', () => {
    const bare: Trip = { ...trip }
    delete bare.stops
    delete bare.expenses
    expect(decodeTrip(encodeTrip(bare))).toEqual({ ok: true, trip: shareableTrip(bare) })
  })
  it('renames inner ids consistently and keeps the trip id', () => {
    const shared = shareableTrip(trip)
    expect(shared.id).toBe('trip-1')
    expect(shared.travelers.map((tr) => tr.id)).toEqual(['t1', 't2'])
    expect(shared.stops?.[0]?.id).toBe('s1')
    expect(shared.expenses?.[0]).toMatchObject({ id: 'e1', payerId: 't1', split: [{ travelerId: 't1' }, { travelerId: 't2' }] })
  })
  it('makes a URL-safe code', () => {
    expect(encodeTrip(trip)).toMatch(/^[A-Za-z0-9+\-$]+$/)
  })
  it('rejects broken, newer and invalid data without throwing', () => {
    expect(decodeTrip('not a code!!')).toEqual({ ok: false, error: 'corrupt' })
    expect(decodeTrip('')).toEqual({ ok: false, error: 'corrupt' })
    expect(decodeTrip(code({ v: 99, trip }))).toEqual({ ok: false, error: 'newerVersion' })
    expect(decodeTrip(code({ v: 1, trip: { ...trip, endDate: 'soon' }, s: [], e: [] }))).toEqual({ ok: false, error: 'invalidData' })
    expect(decodeTrip(code({ v: 1, trip, s: 'oops', e: [] }))).toEqual({ ok: false, error: 'invalidData' })
    expect(decodeTrip(code({ v: 1, trip, s: [['P1', 1, 0, 'GONE', 0, 0]], e: [], hasStops: true }))).toEqual({ ok: false, error: 'invalidData' })
    expect(decodeTrip(code('hello'))).toEqual({ ok: false, error: 'invalidData' })
  })
  it('builds the link from the page address, dropping any old hash', () => {
    expect(shareUrl('https://x.io/app/#/plan', 'ABC')).toBe('https://x.io/app/#/share?d=ABC')
  })
  it('copies a trip under a new id', () => {
    expect(copyOfTrip(trip, 'new')).toMatchObject({ id: 'new', name: trip.name })
  })
})
