import { describe, expect, it } from 'vitest'
import { applyRating, buildTasteProfile, tasteScore, tasteSignals, topTastes, upsertRating } from '../../src/core/taste'
import type { Place } from '../../src/data/placeSchema'

const place: Place = {
  id: 'AA-001', source: 'curated', nameKo: 'a', nameEn: 'a', category: 'cafe',
  lat: 37.55, lng: 126.92, hours: {}, visitMinutes: 45, tags: ['quiet', 'view'],
}

describe('tasteScore', () => {
  it('is 0 with an empty profile', () => {
    expect(tasteScore(place, {})).toBe(0)
  })
  it('averages weights over category and tags, missing keys count as 0', () => {
    expect(tasteScore(place, { cafe: 0.6, quiet: 0.3 })).toBeCloseTo(0.3)
  })
  it('can be negative', () => {
    expect(tasteScore(place, { cafe: -0.9, quiet: -0.9, view: -0.9 })).toBeCloseTo(-0.9)
  })
})

describe('applyRating (F5.2)', () => {
  it('moves category and tag weights by 0.1 * (stars - 3) / 2', () => {
    const w = applyRating({}, place, 5)
    expect(w).toEqual({ cafe: 0.1, quiet: 0.1, view: 0.1 })
    expect(applyRating(w, place, 1).cafe).toBeCloseTo(0)
  })
  it('does not change anything for 3 stars', () => {
    expect(applyRating({ cafe: 0.4 }, place, 3)).toEqual({ cafe: 0.4, quiet: 0, view: 0 })
  })
  it('clamps weights to [-1, 1]', () => {
    expect(applyRating({ cafe: 0.98 }, place, 5).cafe).toBe(1)
    expect(applyRating({ cafe: -0.98 }, place, 1).cafe).toBe(-1)
  })
  it('does not change the input', () => {
    const w = { cafe: 0.2 }
    applyRating(w, place, 5)
    expect(w).toEqual({ cafe: 0.2 })
  })
})

describe('buildTasteProfile', () => {
  const other: Place = { ...place, id: 'BB-001', category: 'restaurant', tags: ['quiet'] }
  const byId = new Map([place, other].map((p) => [p.id, p]))

  it('replays signals in order and ignores unknown places', () => {
    const w = buildTasteProfile([{ placeId: 'AA-001', stars: 5 }, { placeId: 'BB-001', stars: 1 }, { placeId: 'XX-999', stars: 5 }], byId)
    expect(w.cafe).toBeCloseTo(0.1)
    expect(w.restaurant).toBeCloseTo(-0.1)
    expect(w.quiet).toBeCloseTo(0)
  })
  it('makes liked places score higher than disliked ones', () => {
    const w = buildTasteProfile([{ placeId: 'AA-001', stars: 5 }, { placeId: 'BB-001', stars: 2 }], byId)
    expect(tasteScore(place, w)).toBeGreaterThan(tasteScore(other, w))
  })
})

describe('topTastes', () => {
  it('lists strongest likes and dislikes, skipping zeros', () => {
    expect(topTastes({ cafe: 0.3, quiet: 0.1, view: 0, bar: -0.2, 'long-queue': -0.4 }, 2)).toEqual({
      likes: ['cafe', 'quiet'],
      dislikes: ['long-queue', 'bar'],
    })
  })
})

describe('tasteSignals and upsertRating', () => {
  const r = (placeId: string, stars: 1 | 2 | 3 | 4 | 5, createdAt: string) => ({ id: placeId, placeId, stars, createdAt })

  it('merges ratings and chosen "not my taste" Plan B events by time', () => {
    const signals = tasteSignals(
      [r('A', 5, '2026-12-03T10:00:00Z')],
      [
        { originalPlaceId: 'B', reason: 'NOT_MY_TASTE', chosenPlaceId: 'C', createdAt: '2026-12-03T09:00:00Z' },
        { originalPlaceId: 'D', reason: 'LONG_QUEUE', chosenPlaceId: 'E', createdAt: '2026-12-03T09:30:00Z' },
        { originalPlaceId: 'F', reason: 'NOT_MY_TASTE', createdAt: '2026-12-03T09:40:00Z' },
      ],
    )
    expect(signals).toEqual([{ placeId: 'B', stars: 2 }, { placeId: 'A', stars: 5 }])
  })

  it('keeps one rating per place, the latest', () => {
    const list = upsertRating([r('A', 5, 't1'), r('B', 3, 't1')], r('A', 2, 't2'))
    expect(list.map((x) => [x.placeId, x.stars])).toEqual([['B', 3], ['A', 2]])
  })
})
