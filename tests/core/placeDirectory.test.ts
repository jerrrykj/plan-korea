// Places list: search, category filter and grouping by area.
import { describe, expect, it } from 'vitest'
import { categoryCounts, groupByArea, limitGroups, matchesQuery, type DirectoryPlace } from '../../src/core/placeDirectory'

const place = (id: string, over: Partial<DirectoryPlace> = {}): DirectoryPlace => ({
  id,
  nameEn: id,
  nameKo: id,
  category: 'cafe',
  ...over,
})

const PLACES = [
  place('Cafe Onion', { nameKo: '카페 어니언', area: 'Seongsu', addressKo: '서울 성동구 아차산로9길 8' }),
  place('Daelim Warehouse', { category: 'sight', area: 'Seongsu' }),
  place('Yeonnam Bakery', { category: 'dessert', area: 'Yeonnam' }),
  place('Hongdae Bar', { category: 'bar', area: 'Hongdae' }),
  place('Hongdae Ramen', { category: 'restaurant', area: 'Hongdae' }),
  place('No Area Spot', { category: 'restaurant' }),
]
const byName = (p: DirectoryPlace) => p.nameEn
const ALL = { text: '', categories: [] }

describe('matchesQuery', () => {
  it('matches English or Korean name, area and address, ignoring case and spaces', () => {
    expect(matchesQuery(PLACES[0]!, { ...ALL, text: 'cafeonion' })).toBe(true)
    expect(matchesQuery(PLACES[0]!, { ...ALL, text: '어니언' })).toBe(true)
    expect(matchesQuery(PLACES[0]!, { ...ALL, text: 'SEONGSU' })).toBe(true)
    expect(matchesQuery(PLACES[0]!, { ...ALL, text: '아차산로 9길' })).toBe(true)
    expect(matchesQuery(PLACES[0]!, { ...ALL, text: 'hongdae' })).toBe(false)
  })

  it('filters by category when categories are chosen', () => {
    expect(matchesQuery(PLACES[0]!, { text: '', categories: ['cafe', 'bar'] })).toBe(true)
    expect(matchesQuery(PLACES[0]!, { text: '', categories: ['bar'] })).toBe(false)
  })
})

describe('groupByArea', () => {
  it('puts bigger areas first, ties by name, places without area last', () => {
    const groups = groupByArea(PLACES, ALL, byName)
    expect(groups.map((g) => g.area)).toEqual(['Hongdae', 'Seongsu', 'Yeonnam', null])
    expect(groups[0]!.places.map((p) => p.id)).toEqual(['Hongdae Bar', 'Hongdae Ramen'])
  })

  it('drops empty areas after filtering', () => {
    const groups = groupByArea(PLACES, { text: '', categories: ['restaurant'] }, byName)
    expect(groups.map((g) => [g.area, g.places.length])).toEqual([
      ['Hongdae', 1],
      [null, 1],
    ])
  })

  it('gives no groups when nothing matches', () => {
    expect(groupByArea(PLACES, { ...ALL, text: 'zzz' }, byName)).toEqual([])
  })
})

describe('categoryCounts', () => {
  it('counts each category after the text search', () => {
    expect(categoryCounts(PLACES, '')).toEqual({ cafe: 1, sight: 1, dessert: 1, bar: 1, restaurant: 2 })
    expect(categoryCounts(PLACES, 'hongdae')).toEqual({ bar: 1, restaurant: 1 })
  })
})

describe('limitGroups', () => {
  const g = (area: string, n: number) => ({ area, places: Array.from({ length: n }, (_, i) => ({ id: `${area}-${i}`, nameEn: 'x', nameKo: 'x', category: 'cafe' as const })) })

  it('keeps places in group order up to the limit and counts the rest', () => {
    const { groups, hidden } = limitGroups([g('a', 3), g('b', 4), g('c', 2)], 5)
    expect(groups.map((x) => [x.area, x.places.length])).toEqual([['a', 3], ['b', 2]])
    expect(hidden).toBe(4)
  })

  it('changes nothing under the limit', () => {
    expect(limitGroups([g('a', 2)], 5)).toEqual({ groups: [g('a', 2)], hidden: 0 })
  })
})
