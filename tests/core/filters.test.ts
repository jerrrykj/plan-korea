import { describe, expect, it } from 'vitest'
import {
  activeFilterCount,
  clampPartySize,
  DEFAULT_FILTERS,
  defaultOpenAt,
  findPlaces,
  type FinderContext,
  type FinderFilters,
} from '../../src/core/filters'
import type { Place } from '../../src/data/placeSchema'

const ORIGIN = { lat: 37.5563, lng: 126.9236 } // Hongdae
const OPEN_ALL_WEEK = Object.fromEntries(['0', '1', '2', '3', '4', '5', '6'].map((d) => [d, [{ open: '11:00', close: '22:00' }]]))

function place(id: string, extra: Partial<Place> = {}): Place {
  return {
    id,
    source: 'curated',
    nameKo: id,
    nameEn: id,
    category: 'restaurant',
    lat: ORIGIN.lat,
    lng: ORIGIN.lng,
    hours: OPEN_ALL_WEEK,
    visitMinutes: 60,
    tags: [],
    ...extra,
  }
}

const ctx: FinderContext = { origin: ORIGIN, weekday: 3, minutes: 13 * 60 } // Wednesday 13:00
const run = (places: Place[], f: Partial<FinderFilters> = {}) => findPlaces(places, { ...DEFAULT_FILTERS, ...f }, ctx)
const ids = (places: Place[], f: Partial<FinderFilters> = {}) => run(places, f).items.map((i) => i.place.id)

describe('findPlaces: party size', () => {
  const places = [place('small', { maxGroupSize: 4 }), place('big', { maxGroupSize: 8 }), place('unknown')]

  it('keeps places whose largest table fits the party', () => {
    expect(ids(places, { partySize: 6 })).toEqual(['big'])
  })

  it('assumes any table seats 2, so unknown size only hides parties of 3+', () => {
    expect(ids(places, { partySize: 2 })).toContain('unknown')
    expect(run(places, { partySize: 3 }).hiddenByMissing).toEqual({ groupSize: 1 })
  })

  it('never limits sights, shopping or activities by group size', () => {
    expect(ids([place('palace', { category: 'sight' })], { partySize: 8 })).toEqual(['palace'])
  })

  it('relaxes to the largest table when nobody fits the party (8.1 "Finder")', () => {
    const r = run([place('a', { maxGroupSize: 4 }), place('b', { maxGroupSize: 6 })], { partySize: 8 })
    expect(r.partyRelaxedTo).toBe(6)
    expect(r.items.map((i) => i.place.id)).toEqual(['b'])
  })

  it('computes the total for the party', () => {
    const r = run([place('p', { pricePerPerson: { min: 9000, max: 13000 } })], { partySize: 2 })
    expect(r.items[0]!.partyTotal).toEqual({ min: 18000, max: 26000 })
  })

  it('shows solo-friendly places first for a party of one (혼밥)', () => {
    const near = place('near')
    const soloFar = place('soloFar', { soloFriendly: true, lat: ORIGIN.lat + 0.01 })
    expect(ids([near, soloFar], { partySize: 1 })).toEqual(['soloFar', 'near'])
    expect(ids([near, soloFar], { partySize: 2 })).toEqual(['near', 'soloFar'])
  })
})

describe('findPlaces: price (F2.7, F2.12)', () => {
  const places = [
    place('cheap', { pricePerPerson: { min: 8000, max: 12000 } }),
    place('pricey', { pricePerPerson: { min: 40000, max: 60000 } }),
    place('noPrice'),
  ]

  it('keeps places whose price range starts at or below the maximum', () => {
    expect(ids(places, { maxPricePerPerson: 10000 })).toEqual(['cheap'])
    expect(ids(places, { maxPricePerPerson: 8000 })).toEqual(['cheap'])
  })

  it('hides places without price only while the price filter is on, and counts them', () => {
    expect(run(places, { maxPricePerPerson: 10000 }).hiddenByMissing).toEqual({ price: 1 })
    expect(ids(places)).toContain('noPrice')
  })
})

describe('findPlaces: other filters', () => {
  it('filters by cuisine (any of the selected)', () => {
    const places = [place('bbq', { cuisine: 'bbq' }), place('noodles', { cuisine: 'noodles' }), place('palace', { category: 'sight' })]
    expect(ids(places, { cuisines: ['bbq', 'noodles'] })).toEqual(['bbq', 'noodles'])
  })

  it('filters open now and hides unknown hours with a count', () => {
    const places = [place('open'), place('closed', { hours: { '3': [] } }), place('unknown', { hours: {} })]
    const r = run(places, { openNow: true })
    expect(r.items.map((i) => i.place.id)).toEqual(['open'])
    expect(r.hiddenByMissing).toEqual({ hours: 1 })
  })

  it('filters open late (after 22:00)', () => {
    const late = place('late', { hours: { '3': [{ open: '18:00', close: '26:00' }] } })
    expect(ids([place('early'), late], { openLate: true })).toEqual(['late'])
  })

  it('filters by walking time from the origin', () => {
    const far = place('far', { lat: ORIGIN.lat + 0.05 }) // about 5.6 km
    expect(ids([place('here'), far], { maxWalkMinutes: 10 })).toEqual(['here'])
  })

  it('requires every selected dietary option', () => {
    const places = [place('veg', { dietary: ['vegetarian', 'mild'] }), place('halal', { dietary: ['halal'] }), place('unknown')]
    const r = run(places, { dietary: ['vegetarian', 'mild'] })
    expect(r.items.map((i) => i.place.id)).toEqual(['veg'])
    expect(r.hiddenByMissing).toEqual({ dietary: 1 })
  })

  it('filters English menu and reservation, counting unknown values', () => {
    const places = [place('yes', { englishMenu: true, reservable: true }), place('no', { englishMenu: false }), place('unknown')]
    expect(ids(places, { englishMenu: true })).toEqual(['yes'])
    expect(run(places, { reservable: true }).hiddenByMissing).toEqual({ reservable: 2 })
  })

  it('combines filters: a place must pass all of them', () => {
    const places = [
      place('ok', { cuisine: 'korean', englishMenu: true, pricePerPerson: { min: 9000, max: 12000 } }),
      place('noEnglish', { cuisine: 'korean', englishMenu: false, pricePerPerson: { min: 9000, max: 12000 } }),
    ]
    expect(ids(places, { cuisines: ['korean'], englishMenu: true, maxPricePerPerson: 10000 })).toEqual(['ok'])
  })

  it('counts a failing place as a non-match, not as hidden for missing data', () => {
    const r = run([place('x', { englishMenu: false })], { englishMenu: true, maxPricePerPerson: 5000 })
    expect(r.items).toEqual([])
    expect(r.hiddenByMissing).toEqual({})
  })
})

describe('findPlaces: sorting (F2.8)', () => {
  const near = place('near', { pricePerPerson: { min: 20000, max: 30000 } })
  const far = place('far', { lat: ORIGIN.lat + 0.01, pricePerPerson: { min: 5000, max: 9000 } })
  const noPrice = place('noPrice', { lat: ORIGIN.lat + 0.001 })

  it('sorts by distance by default', () => {
    expect(ids([far, noPrice, near])).toEqual(['near', 'noPrice', 'far'])
  })

  it('sorts by price with unknown prices last', () => {
    expect(ids([near, noPrice, far], { sortBy: 'price' })).toEqual(['far', 'near', 'noPrice'])
  })

  it('returns an empty result for no places', () => {
    expect(run([])).toEqual({ items: [], hiddenByMissing: {}, partyRelaxedTo: null })
  })
})

describe('helpers', () => {
  it('clamps party size to 1..8', () => {
    expect(clampPartySize(0)).toBe(1)
    expect(clampPartySize(12)).toBe(8)
    expect(clampPartySize(3.4)).toBe(3)
  })

  it('counts active filters (party size and sort are not filters)', () => {
    expect(activeFilterCount(DEFAULT_FILTERS)).toBe(0)
    expect(activeFilterCount({ ...DEFAULT_FILTERS, partySize: 5, sortBy: 'price' })).toBe(0)
    expect(activeFilterCount({ ...DEFAULT_FILTERS, openNow: true, cuisines: ['bbq'] })).toBe(2)
  })
})

describe('findPlaces: open at a chosen time and tags (F2.4)', () => {
  const lunch = place('lunch', { hours: Object.fromEntries(['0', '1', '2', '3', '4', '5', '6'].map((d) => [d, [{ open: '11:00', close: '15:00' }]])) })
  const allDay = place('allDay')
  const noHours = place('noHours', { hours: {} })

  it('keeps only places open at the chosen time today', () => {
    expect(ids([lunch, allDay], { openAt: 20 * 60 })).toEqual(['allDay'])
    expect(ids([lunch, allDay], { openAt: 12 * 60 }).sort()).toEqual(['allDay', 'lunch'])
  })

  it('counts places with unknown hours as hidden, not as closed', () => {
    expect(run([allDay, noHours], { openAt: 20 * 60 }).hiddenByMissing).toEqual({ hours: 1 })
  })

  it('needs every chosen tag; places without any tags are hidden for missing info', () => {
    const quietView = place('quietView', { tags: ['quiet', 'view'] })
    const quiet = place('quiet', { tags: ['quiet'] })
    const untagged = place('untagged')
    const result = run([quietView, quiet, untagged], { tags: ['quiet', 'view'] })
    expect(result.items.map((i) => i.place.id)).toEqual(['quietView'])
    expect(result.hiddenByMissing).toEqual({ tags: 1 })
  })

  it('counts both as active filters', () => {
    expect(activeFilterCount({ ...DEFAULT_FILTERS, openAt: 600, tags: ['quiet'] })).toBe(2)
  })

  it('starts "open at" on the next full hour, at most 23:00', () => {
    expect(defaultOpenAt(13 * 60 + 20)).toBe(14 * 60)
    expect(defaultOpenAt(23 * 60 + 30)).toBe(23 * 60)
  })
})
