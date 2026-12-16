import { describe, expect, it } from 'vitest'
import { compareItems, matchScore, nextSort, SORT_OPTIONS, type SortBy, type SortContext, type Sortable } from '../../src/core/finderSort'
import type { Place } from '../../src/data/placeSchema'

function item(id: string, distanceM: number, extra: Partial<Place> = {}): Sortable {
  const place: Place = {
    id,
    source: 'curated',
    nameKo: id,
    nameEn: id,
    category: 'restaurant',
    lat: 37.5,
    lng: 127,
    hours: {},
    visitMinutes: 60,
    tags: [],
    ...extra,
  }
  return { place, distanceM }
}

const base: SortContext = { sortBy: 'distance', partySize: 2, taste: {}, ratings: new Map(), budgetPerPerson: null }
const order = (items: Sortable[], ctx: Partial<SortContext>) =>
  [...items].sort((a, b) => compareItems(a, b, { ...base, ...ctx })).map((i) => i.place.id)

describe('nextSort', () => {
  it('cycles through every option and back to the first', () => {
    let s: SortBy = SORT_OPTIONS[0]
    const seen: SortBy[] = [s]
    for (let i = 1; i < SORT_OPTIONS.length; i++) seen.push((s = nextSort(s)))
    expect(seen).toEqual([...SORT_OPTIONS])
    expect(nextSort(s)).toBe(SORT_OPTIONS[0])
  })
})

describe('best match (M3 score without an original place)', () => {
  it('without a taste profile is the nearest place first', () => {
    expect(order([item('far', 900), item('near', 100)], { sortBy: 'match' })).toEqual(['near', 'far'])
  })

  it('a liked tag can beat a slightly shorter walk', () => {
    const liked = item('liked', 400, { tags: ['quiet'] })
    const plain = item('plain', 300)
    expect(order([plain, liked], { sortBy: 'match', taste: { quiet: 1 } })).toEqual(['liked', 'plain'])
  })

  it('ranks an over-budget place lower', () => {
    const pricey = item('pricey', 100, { pricePerPerson: { min: 50_000, max: 60_000 } })
    const cheap = item('cheap', 300, { pricePerPerson: { min: 10_000, max: 15_000 } })
    expect(matchScore(pricey, 20_000, {})).toBeLessThan(matchScore(cheap, 20_000, {}))
    expect(order([pricey, cheap], { sortBy: 'match', budgetPerPerson: 20_000 })).toEqual(['cheap', 'pricey'])
  })
})

describe('rating and price sorts', () => {
  it('puts the highest own rating first and unrated places last, ties by distance', () => {
    const items = [item('unrated', 50), item('three', 500), item('five', 900), item('threeNear', 100)]
    const ratings = new Map([['three', 3], ['five', 5], ['threeNear', 3]])
    expect(order(items, { sortBy: 'rating', ratings })).toEqual(['five', 'threeNear', 'three', 'unrated'])
  })

  it('puts places without a price last', () => {
    const items = [item('none', 10), item('dear', 20, { pricePerPerson: { min: 30_000, max: 40_000 } }), item('cheap', 30, { pricePerPerson: { min: 8_000, max: 9_000 } })]
    expect(order(items, { sortBy: 'price' })).toEqual(['cheap', 'dear', 'none'])
  })

  it('puts solo-friendly places first for a party of one', () => {
    expect(order([item('a', 10), item('solo', 900, { soloFriendly: true })], { partySize: 1 })).toEqual(['solo', 'a'])
  })
})
