import { describe, expect, it } from 'vitest'
import { brandKey, compatibleCategory, recommendPlanB, type PlanBContext } from '../../src/core/recommender'
import type { Place } from '../../src/data/placeSchema'

const ORIGIN = { lat: 37.5563, lng: 126.9236 }
const DAILY = Object.fromEntries(['0', '1', '2', '3', '4', '5', '6'].map((d) => [d, [{ open: '11:00', close: '22:00' }]]))

/** `north` = meters north of the origin (about 111 m per 0.001 degree). */
function place(id: string, north: number, extra: Partial<Place> = {}): Place {
  return {
    id, source: 'curated', nameKo: id, nameEn: id, category: 'restaurant',
    lat: ORIGIN.lat + north / 111_000, lng: ORIGIN.lng, hours: DAILY, visitMinutes: 60,
    tags: ['cozy'], pricePerPerson: { min: 12000, max: 18000 }, ...extra,
  }
}

const original = place('ORIG', 0)
const ctx: PlanBContext = { origin: ORIGIN, weekday: 3, minutes: 13 * 60, budgetPerPerson: null, taste: {}, excludeIds: [] }
const ids = (places: Place[], reason: Parameters<typeof recommendPlanB>[2] = 'LONG_QUEUE', c: Partial<PlanBContext> = {}) =>
  recommendPlanB(original, [original, ...places], reason, { ...ctx, ...c }).candidates.map((x) => x.place.id)

describe('compatibleCategory', () => {
  it('pairs food with food, cafe with dessert, sight with activity', () => {
    expect(compatibleCategory('restaurant', 'bar')).toBe(true)
    expect(compatibleCategory('cafe', 'dessert')).toBe(true)
    expect(compatibleCategory('sight', 'activity')).toBe(true)
    expect(compatibleCategory('restaurant', 'cafe')).toBe(false)
  })
})

describe('recommendPlanB: hard constraints', () => {
  it('never suggests the original place or excluded places', () => {
    expect(ids([place('A', 100), place('B', 200)], 'FULL', { excludeIds: ['B'] })).toEqual(['A'])
  })

  it('skips places in another category group', () => {
    expect(ids([place('cafe', 100, { category: 'cafe' })])).toEqual([])
  })

  it('needs the place open for at least 45 minutes after arrival', () => {
    const closingSoon = place('soon', 100, { hours: { 3: [{ open: '11:00', close: '13:30' }] } })
    const closed = place('closed', 100, { hours: { 3: [] } })
    expect(ids([closingSoon, closed, place('ok', 100)])).toEqual(['ok'])
  })

  it('keeps places with unknown hours out of the main search, then uses them only to fill the list', () => {
    const unknown = place('unknown', 100, { hours: {} })
    const known = [place('k1', 300), place('k2', 400)]
    const r = recommendPlanB(original, [original, unknown, ...known], 'LONG_QUEUE', ctx)
    // Known places first even though the unknown one is closer; the filler is labelled.
    expect(r.candidates.map((c) => c.place.id)).toEqual(['k1', 'k2', 'unknown'])
    expect(r.candidates[2]).toMatchObject({ hoursUnknown: true, closesAt: null })
    expect(r.unknownHours).toBe(1)
    expect(recommendPlanB(original, [original, unknown], 'LONG_QUEUE', ctx, { fillUnknownHours: false }).status).toBe('none')
  })
  it('never suggests another branch of the same shop', () => {
    const main = place('main', 0, { nameKo: '명동교자 본점' })
    const branch = place('branch', 150, { nameKo: '명동교자' })
    const other = place('other', 200, { nameKo: '윤슬 숯불구이 명동본점' })
    const r = recommendPlanB(main, [main, branch, other], 'LONG_QUEUE', ctx)
    expect(r.candidates.map((c) => c.place.id)).toEqual(['other'])
  })
  it('reads the shop name without a branch word', () => {
    expect(brandKey('명동교자 본점')).toBe('명동교자')
    expect(brandKey('카페공명 홍대점')).toBe('카페공명')
    expect(brandKey('파이홀')).toBe('파이홀')
    // A one-word name that ends in 점 is a name, not a branch.
    expect(brandKey('본점')).toBe('본점')
  })
  it('does not use a place known to be closed as a filler', () => {
    expect(ids([place('closed', 100, { hours: { 3: [] } })])).toEqual([])
  })

  it('handles a place open past midnight when arriving after midnight', () => {
    const late = place('late', 100, { hours: { 3: [{ open: '18:00', close: '26:00' }] } })
    const result = recommendPlanB(original, [late], 'CLOSED', { ...ctx, minutes: 23 * 60 + 58 })
    expect(result.candidates.map((c) => c.place.id)).toEqual(['late'])
  })
})

describe('recommendPlanB: radius widening (8.1)', () => {
  it('stays at 800 m when 3 or more places fit', () => {
    const r = recommendPlanB(original, [place('A', 100), place('B', 200), place('C', 300), place('far', 1200)], 'FULL', ctx)
    expect(r.widened).toBe(false)
    expect(r.radiusM).toBe(800)
    expect(r.candidates.map((c) => c.place.id)).not.toContain('far')
  })

  it('widens to 1,500 m when fewer than 3 fit in 800 m', () => {
    const r = recommendPlanB(original, [place('A', 100), place('far', 1200), place('tooFar', 2000)], 'FULL', ctx)
    expect(r.widened).toBe(true)
    expect(r.radiusM).toBe(1500)
    expect(r.candidates.map((c) => c.place.id)).toEqual(['A', 'far'])
  })

  it('returns status "none" when nothing fits even after widening', () => {
    const r = recommendPlanB(original, [place('tooFar', 2000)], 'FULL', ctx)
    expect(r.status).toBe('none')
    expect(r.candidates).toEqual([])
  })
})

describe('recommendPlanB: ranking', () => {
  it('returns at most 3 by default, best score first', () => {
    const r = recommendPlanB(original, [100, 200, 300, 400].map((m) => place(`P${m}`, m)), 'FULL', ctx)
    expect(r.candidates.map((c) => c.place.id)).toEqual(['P100', 'P200', 'P300'])
    expect(r.candidates[0]!.score).toBeGreaterThan(r.candidates[1]!.score)
  })

  it('prefers a similar place over a different one at the same distance', () => {
    expect(ids([place('different', 200, { tags: ['view'] }), place('similar', 200)], 'FULL')[0]).toBe('similar')
  })

  it('TOO_EXPENSIVE favors cheaper places', () => {
    const cheap = place('cheap', 300, { pricePerPerson: { min: 6000, max: 9000 } })
    const same = place('same', 300)
    const r = recommendPlanB(original, [same, cheap], 'TOO_EXPENSIVE', ctx)
    expect(r.candidates[0]!.place.id).toBe('cheap')
    expect(r.candidates[0]!.price).toBe('cheaper')
  })

  it('LONG_QUEUE avoids places busy at arrival time', () => {
    const busy = place('busy', 200, { busyHours: [13] })
    const calm = place('calm', 200, { busyHours: [19] })
    expect(ids([busy, calm], 'LONG_QUEUE')[0]).toBe('calm')
  })

  it('uses the taste profile', () => {
    const liked = place('liked', 200, { tags: ['cozy', 'quiet'] })
    const disliked = place('disliked', 200, { tags: ['cozy', 'view'] })
    expect(ids([disliked, liked], 'FULL', { taste: { quiet: 1, view: -1 } })[0]).toBe('liked')
  })

  it('keeps over-budget places but labels them (8.1)', () => {
    const r = recommendPlanB(original, [place('A', 100), place('B', 200)], 'FULL', { ...ctx, budgetPerPerson: 10000 })
    expect(r.status).toBe('ok')
    expect(r.candidates.every((c) => c.overBudgetBy === 2000)).toBe(true)
  })

  it('reports walk time, similarity and closing time for the explanation', () => {
    const c = recommendPlanB(original, [place('A', 300)], 'FULL', ctx).candidates[0]!
    expect(c.similarity).toBeCloseTo(1)
    expect(c.walkMinutes).toBe(5)
    expect(c.closesAt).toBe(22 * 60)
  })
})
