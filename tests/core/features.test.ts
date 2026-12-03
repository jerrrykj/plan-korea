import { describe, expect, it } from 'vitest'
import { cosineSimilarity, featureVector, priceLevelOf } from '../../src/core/features'
import type { Place } from '../../src/data/placeSchema'
import { CATEGORIES, TAGS } from '../../src/data/vocabulary'

function place(extra: Partial<Place> = {}): Place {
  return {
    id: 'AA-001', source: 'curated', nameKo: 'a', nameEn: 'a', category: 'restaurant',
    lat: 37.55, lng: 126.92, hours: {}, visitMinutes: 60, tags: [], ...extra,
  }
}

describe('priceLevelOf', () => {
  it('prefers the stored price level', () => {
    expect(priceLevelOf(place({ priceLevel: 3, pricePerPerson: { min: 5000, max: 8000 } }))).toBe(3)
  })
  it('derives the level from the max price per person', () => {
    expect(priceLevelOf(place({ pricePerPerson: { min: 12000, max: 18000 } }))).toBe(2)
  })
  it('returns null when price is unknown', () => {
    expect(priceLevelOf(place())).toBeNull()
  })
})

describe('featureVector', () => {
  it('has one slot per category, one for price and one per tag', () => {
    expect(featureVector(place())).toHaveLength(CATEGORIES.length + 1 + TAGS.length)
  })
  it('one-hot encodes the category and multi-hot encodes tags', () => {
    const v = featureVector(place({ category: 'cafe', tags: ['quiet', 'view'] }))
    expect(v[CATEGORIES.indexOf('cafe')]).toBe(1)
    expect(v.slice(0, CATEGORIES.length).reduce((a, b) => a + b)).toBe(1)
    const tags = v.slice(CATEGORIES.length + 1)
    expect(tags[TAGS.indexOf('quiet')]).toBe(1)
    expect(tags[TAGS.indexOf('view')]).toBe(1)
    expect(tags.reduce((a, b) => a + b)).toBe(2)
  })
  it('maps price level 1..4 to 0..1 and unknown price to 0', () => {
    const priceSlot = CATEGORIES.length
    expect(featureVector(place({ priceLevel: 1 }))[priceSlot]).toBe(0)
    expect(featureVector(place({ priceLevel: 4 }))[priceSlot]).toBe(1)
    expect(featureVector(place())[priceSlot]).toBe(0)
  })
})

describe('cosineSimilarity', () => {
  it('is 1 for identical directions and 0 for orthogonal vectors', () => {
    expect(cosineSimilarity([1, 2, 0], [2, 4, 0])).toBeCloseTo(1)
    expect(cosineSimilarity([1, 0], [0, 1])).toBe(0)
  })
  it('returns 0 for an all-zero vector instead of NaN', () => {
    expect(cosineSimilarity([0, 0], [1, 1])).toBe(0)
  })
  it('throws when lengths differ', () => {
    expect(() => cosineSimilarity([1], [1, 2])).toThrow()
  })
  it('rates places sharing category and tags as more similar', () => {
    const base = featureVector(place({ tags: ['cozy', 'quiet'] }))
    const close = featureVector(place({ tags: ['cozy'] }))
    const far = featureVector(place({ category: 'sight', tags: ['view'] }))
    expect(cosineSimilarity(base, close)).toBeGreaterThan(cosineSimilarity(base, far))
  })
})
