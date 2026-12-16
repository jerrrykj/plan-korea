import { describe, expect, it } from 'vitest'
import { cityOf, mergePack, placesForCity } from '../../src/core/placePack'
import { buildPlacePack, packFileName, parsePlacePack } from '../../src/data/placePack'
import { placeAt } from './planFixtures'

const CITIES = [
  { slug: 'seoul', center: { lat: 37.5663, lng: 126.9779 } },
  { slug: 'busan', center: { lat: 35.1587, lng: 129.1604 } },
]
const user = (id: string, north: number, extra = {}) => placeAt(id, north, 0, { source: 'user', ...extra })
const busanPlace = { ...user('US-009', 0), lat: 35.16, lng: 129.16 }

describe('cityOf / placesForCity', () => {
  it('finds the nearest destination, or none when far away', () => {
    expect(cityOf(user('US-001', 0), CITIES)).toBe('seoul')
    expect(cityOf(busanPlace, CITIES)).toBe('busan')
    expect(cityOf({ lat: 36.35, lng: 127.38 }, CITIES)).toBeNull() // Daejeon
  })
  it('filters one city, or keeps all', () => {
    const list = [user('US-001', 0), busanPlace]
    expect(placesForCity(list, 'busan', CITIES).map((p) => p.id)).toEqual(['US-009'])
    expect(placesForCity(list, null, CITIES)).toHaveLength(2)
  })
})

describe('mergePack', () => {
  it('adds new places with fresh ids and skips ones already there', () => {
    const own = [user('US-001', 0, { nameEn: 'Kimbap', nameKo: '김밥' })]
    const incoming = [
      user('US-001', 30, { nameEn: 'kimbap ', nameKo: '다른' }), // same name, 30 m away: duplicate
      user('US-001', 900, { nameEn: 'Tea house', nameKo: '찻집' }),
    ]
    const r = mergePack(own, incoming, ['US-001', 'US-004', 'SC-001'])
    expect(r.skipped).toBe(1)
    expect(r.added.map((p) => [p.id, p.nameEn])).toEqual([['US-005', 'Tea house']])
  })
  it('does not add the same place twice from one pack', () => {
    const twice = [user('US-002', 0, { nameEn: 'A', nameKo: '가' }), user('US-003', 10, { nameEn: 'A', nameKo: '가' })]
    expect(mergePack([], twice, []).added).toHaveLength(1)
  })
})

describe('place pack file (F2.13)', () => {
  const now = new Date('2026-12-16T03:00:00Z')
  it('round-trips through JSON', () => {
    const pack = buildPlacePack([user('US-001', 0, { noteEn: 'Cash only', noteKo: 'Cash only' })], 'seoul', now)
    const r = parsePlacePack(JSON.stringify(pack))
    expect(r.ok && r.pack.places[0]!.noteEn).toBe('Cash only')
    expect(packFileName('seoul', '2026-12-16')).toBe('plankorea-places-seoul-20261216.json')
    expect(packFileName(null, '2026-12-16')).toBe('plankorea-places-all-20261216.json')
  })
  it('rejects broken or foreign files', () => {
    expect(parsePlacePack('{oops')).toEqual({ ok: false, error: 'notJson' })
    expect(parsePlacePack(JSON.stringify({ app: 'plan-korea', schemaVersion: 1 }))).toEqual({ ok: false, error: 'notPlanKorea' })
    const newer = { ...buildPlacePack([], null, now), schemaVersion: 2 }
    expect(parsePlacePack(JSON.stringify(newer))).toEqual({ ok: false, error: 'newerVersion' })
  })
  it('accepts only user places, all or nothing', () => {
    const curated = buildPlacePack([placeAt('SC-001', 0)], null, now)
    const r = parsePlacePack(JSON.stringify(curated))
    expect(r.ok).toBe(false)
    expect(!r.ok && r.error).toBe('invalidData')
  })
})
