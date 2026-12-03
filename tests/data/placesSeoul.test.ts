// Checks the generated seed file (proposal 5.3 step 4 and 7.4 data tests).
import { describe, expect, it } from 'vitest'
import places from '../../public/data/places.seoul.json'
import { PlaceListSchema } from '../../src/data/placeSchema'
import { KOREA_BOUNDS } from '../../src/data/vocabulary'

describe('public/data/places.seoul.json', () => {
  it('passes the Place schema (unique ids, valid hours, known tags)', () => {
    const result = PlaceListSchema.safeParse(places)
    expect(result.success, result.success ? '' : JSON.stringify(result.error.issues, null, 2)).toBe(true)
  })

  it('has at least 10 places', () => {
    expect(places.length).toBeGreaterThanOrEqual(10)
  })

  it('has every place inside Korea', () => {
    for (const p of places) {
      expect(p.lat, p.id).toBeGreaterThanOrEqual(KOREA_BOUNDS.minLat)
      expect(p.lat, p.id).toBeLessThanOrEqual(KOREA_BOUNDS.maxLat)
      expect(p.lng, p.id).toBeGreaterThanOrEqual(KOREA_BOUNDS.minLng)
      expect(p.lng, p.id).toBeLessThanOrEqual(KOREA_BOUNDS.maxLng)
    }
  })

  it('contains no EXAMPLE rows', () => {
    expect(places.some((p) => p.id.startsWith('EXAMPLE'))).toBe(false)
  })
})
