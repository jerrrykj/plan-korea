// Shared test helpers for the optimizer tests (not a test file itself).
import type { Place } from '../../src/data/placeSchema'

export const HOTEL = { lat: 37.5563, lng: 126.9236 }
export const DAILY = Object.fromEntries(['0', '1', '2', '3', '4', '5', '6'].map((d) => [d, [{ open: '09:00', close: '22:00' }]]))

/** A place `north` / `east` meters away from the hotel (about 111 m per 0.001 degree latitude). */
export function placeAt(id: string, north: number, east = 0, extra: Partial<Place> = {}): Place {
  return {
    id, source: 'curated', nameKo: id, nameEn: id, category: 'sight',
    lat: HOTEL.lat + north / 111_000, lng: HOTEL.lng + east / 88_000,
    hours: DAILY, visitMinutes: 60, tags: [], ...extra,
  }
}
