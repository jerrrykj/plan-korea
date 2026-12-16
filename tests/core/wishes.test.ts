import { describe, expect, it } from 'vitest'
import { interestsOf, pickForWishes, scorePlace, type WishContext, type WishPlace, type Wishes } from '../../src/core/wishes'

const hotel = { lat: 37.5665, lng: 126.978 }
let n = 0
const place = (nameEn: string, category: string, dLat: number, extra: Partial<WishPlace> = {}): WishPlace => ({
  id: `KT-${++n}`, nameEn, nameKo: nameEn, category, source: 'public', tags: [], lat: hotel.lat + dLat, lng: hotel.lng, ...extra,
})
const ctx = (extra: Partial<WishContext> = {}): WishContext => ({
  hotel, days: 1, famous: new Set(), inSeason: new Set(), exclude: new Set(), ...extra,
})
const wishes = (extra: Partial<Wishes> = {}): Wishes => ({ interests: ['history'], pace: 'relaxed', distance: 'city', ...extra })

describe('interestsOf', () => {
  it('reads interests from category, tags and English or Korean names', () => {
    expect(interestsOf(place('Gyeongbokgung Palace', 'sight', 0))).toContain('history')
    expect(interestsOf(place('국립중앙박물관', 'sight', 0))).toContain('culture')
    expect(interestsOf(place('Haeundae Beach', 'sight', 0))).toContain('nature')
    expect(interestsOf(place('N Seoul Tower', 'sight', 0))).toContain('views')
    expect(interestsOf(place('Memorial Tower for Patriotic Martyrs', 'sight', 0))).not.toContain('views')
    expect(interestsOf(place('Gwangjang Market', 'shopping', 0))).toEqual(expect.arrayContaining(['shopping', 'food']))
    expect(interestsOf(place('Some cafe', 'cafe', 0))).toEqual(['cafe'])
    expect(interestsOf(place('Hallasan Country Club', 'activity', 0))).not.toContain('experience')
  })
})

describe('scorePlace', () => {
  it('rejects restaurants, places without a wished interest, too far or excluded', () => {
    const palace = place('Deoksugung Palace', 'sight', 0.01)
    expect(scorePlace(place('BBQ house', 'restaurant', 0), wishes(), ctx())).toBeNull()
    expect(scorePlace(place('Some mall', 'shopping', 0), wishes(), ctx())).toBeNull()
    expect(scorePlace(place('Far Temple', 'sight', 0.5), wishes(), ctx())).toBeNull() // ~55 km
    expect(scorePlace(palace, wishes(), ctx({ exclude: new Set([palace.id]) }))).toBeNull()
  })

  it('ranks famous, in-season and curated places higher and branch shops lower', () => {
    const plain = place('Old Palace', 'sight', 0.01)
    const famous = place('Big Palace', 'sight', 0.01)
    const branch = place('Hanbok rental Palace Branch', 'sight', 0.01)
    const c = ctx({ famous: new Set([famous.id]) })
    const s = (p: WishPlace) => scorePlace(p, wishes(), c)!.score
    expect(s(famous)).toBeGreaterThan(s(plain))
    expect(s(plain)).toBeGreaterThan(s(branch))
    expect(scorePlace(famous, wishes(), c)!.famous).toBe(true)
  })
})

describe('pickForWishes', () => {
  it('picks days x pace places, taking turns between interests', () => {
    const list = [
      place('Palace A', 'sight', 0.001), place('Palace B', 'sight', 0.01), place('Palace C', 'sight', 0.02),
      place('Palace D', 'sight', 0.03), place('Museum A', 'sight', 0.04), place('Museum B', 'sight', 0.05),
    ]
    const picks = pickForWishes(list, wishes({ interests: ['history', 'culture'], pace: 'normal' }), ctx())
    expect(picks).toHaveLength(4)
    expect(picks.filter((p) => p.matched.includes('culture'))).toHaveLength(2)
  })

  it('skips a second place within 150 m of one already picked', () => {
    const a = place('Palace A', 'sight', 0.001)
    const shop = place('Palace A gate shop palace', 'sight', 0.0015)
    const b = place('Palace B', 'sight', 0.02)
    const picks = pickForWishes([a, shop, b], wishes(), ctx())
    expect(picks.map((p) => p.place.id)).toEqual(expect.arrayContaining([a.id, b.id]))
    expect(picks.map((p) => p.place.id)).not.toContain(shop.id)
  })

  it('skips the same sight listed twice under similar names', () => {
    const a = place('Gyeongbokgung Palace', 'sight', 0.001)
    const b = place('Gyeongbokgung', 'sight', 0.004)
    expect(pickForWishes([a, b], wishes(), ctx())).toHaveLength(1)
  })

  it('never picks a sight that is already in the plan under another id', () => {
    const kept = place('Gyeongbokgung Palace', 'sight', 0.001, { id: 'GB-001', source: 'curated' })
    const copy = place('Gyeongbokgung Palace', 'sight', 0.005) // public copy, pin about 450 m away
    const other = place('Changdeokgung Palace', 'sight', 0.02)
    const picks = pickForWishes([kept, copy, other], wishes(), ctx({ days: 2, exclude: new Set(['GB-001']), kept: [kept] }))
    expect(picks.map((p) => p.place.id)).toEqual([other.id])
  })

  it('does not read a city name ending in 산 (Busan) as a mountain', () => {
    expect(interestsOf(place('롯데월드 어드벤처 부산', 'activity', 0, { nameEn: 'Lotte World Adventure Busan' }))).not.toContain('nature')
  })

  it('returns nothing without interests or days', () => {
    expect(pickForWishes([place('Palace', 'sight', 0)], wishes({ interests: [] }), ctx())).toEqual([])
    expect(pickForWishes([place('Palace', 'sight', 0)], wishes(), ctx({ days: 0 }))).toEqual([])
  })
})

describe('pace counts the stops already planned', () => {
  it('picks fewer places when some stops stay', async () => {
    const { pickForWishes } = await import('../../src/core/wishes')
    const places = Array.from({ length: 20 }, (_, i) => ({
      id: `p${i}`, nameEn: `Palace ${i}`, nameKo: `궁 ${i}`, category: 'sight', source: 'curated', tags: ['history'],
      lat: 37.55 + i * 0.01, lng: 126.95 + i * 0.01,
    }))
    const ctx = { hotel: { lat: 37.55, lng: 126.95 }, days: 2, famous: new Set<string>(), inSeason: new Set<string>(), exclude: new Set<string>() }
    const wishes = { interests: ['history'] as const, pace: 'normal' as const, distance: 'far' as const }
    expect(pickForWishes(places, wishes, ctx)).toHaveLength(8)
    expect(pickForWishes(places, wishes, { ...ctx, alreadyPlanned: 3 })).toHaveLength(5)
    expect(pickForWishes(places, wishes, { ...ctx, alreadyPlanned: 9 })).toHaveLength(0)
  })
})
