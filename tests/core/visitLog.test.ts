import { describe, expect, it } from 'vitest'
import { statusCounts, visitRows } from '../../src/core/visitLog'
import type { ItineraryStop } from '../../src/data/tripSchema'

const stop = (id: string, day: number, order: number, status: ItineraryStop['status']): ItineraryStop => ({
  id, placeId: `P-${id}`, day, order, status, locked: false, isMeal: false,
})
const stops = [stop('c', 2, 0, 'PLANNED'), stop('b', 1, 1, 'SKIPPED'), stop('a', 1, 0, 'VISITED'), stop('d', 2, 1, 'REPLACED')]
const ratings = [{ id: 'r', placeId: 'P-a', stars: 4 as const, createdAt: '2026-12-10T00:00:00.000Z' }]

describe('visited checklist (F10.5)', () => {
  it('lists every stop by day and order with its date and rating', () => {
    const rows = visitRows(stops, ratings, '2026-12-10')
    expect(rows.map((r) => r.stopId)).toEqual(['a', 'b', 'c', 'd'])
    expect(rows[0]).toEqual({ stopId: 'a', placeId: 'P-a', day: 1, date: '2026-12-10', status: 'VISITED', stars: 4, photoCount: 0 })
    expect(rows[2]).toMatchObject({ date: '2026-12-11' })
    expect(rows[2]!.stars).toBeUndefined()
  })
  it('counts photos per place', () => {
    const photo = { id: 'x', placeId: 'P-c', width: 1, height: 1, bytes: 1, favorite: false, addedAt: '2026-12-10T00:00:00.000Z' }
    expect(visitRows(stops, [], '2026-12-10', 2, [photo, { ...photo, id: 'y' }])[0]!.photoCount).toBe(2)
  })
  it('filters by day', () => {
    expect(visitRows(stops, ratings, '2026-12-10', 2).map((r) => r.stopId)).toEqual(['c', 'd'])
  })
  it('counts every status, also with 0', () => {
    expect(statusCounts(visitRows(stops, [], '2026-12-10', 1))).toEqual({ PLANNED: 0, VISITED: 1, SKIPPED: 1, REPLACED: 0 })
  })
})
