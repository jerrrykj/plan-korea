import { describe, expect, it } from 'vitest'
import { daySummaries } from '../../src/core/daySummary'
import type { ItineraryStop } from '../../src/data/tripSchema'

const stop = (id: string, day: number, order: number, status: ItineraryStop['status'] = 'PLANNED', budget?: number): ItineraryStop => ({
  id, placeId: `P-${id}`, day, order, status, locked: false, isMeal: false, ...(budget ? { notes: { budget } } : {}),
})

describe('daySummaries', () => {
  const stops = [
    stop('a', 1, 0, 'VISITED'), stop('b', 1, 1, 'SKIPPED', 9000),
    stop('c', 2, 0, 'VISITED', 5000), stop('d', 2, 1, 'PLANNED', 20000), stop('e', 2, 2),
  ]
  it('gives date, state, counts, order and spend per day', () => {
    const [d1, d2, d3] = daySummaries(stops, '2026-12-14', 3, 2)
    expect(d1).toMatchObject({ day: 1, date: '2026-12-14', state: 'past', total: 1, visited: 1, placeIds: ['P-a'], spend: 0 })
    // Today: places still to visit come first.
    expect(d2).toMatchObject({ state: 'today', total: 3, visited: 1, placeIds: ['P-d', 'P-e', 'P-c'], spend: 25000 })
    expect(d3).toMatchObject({ date: '2026-12-16', state: 'coming', total: 0, placeIds: [] })
  })
  it('marks every day coming before the trip and past after it', () => {
    expect(daySummaries(stops, '2026-12-14', 2, null).map((d) => d.state)).toEqual(['coming', 'coming'])
    expect(daySummaries(stops, '2026-12-14', 2, null, true).map((d) => d.state)).toEqual(['past', 'past'])
  })
})
