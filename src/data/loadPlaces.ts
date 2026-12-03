// Loads the curated seed places (Tier A) from public/data and validates them.
import { PlaceListSchema, type Place } from './placeSchema'

export const PLACES_URL = `${import.meta.env.BASE_URL}data/places.seoul.json`

export async function loadPlaces(fetchFn: typeof fetch = fetch): Promise<Place[]> {
  const response = await fetchFn(PLACES_URL)
  if (!response.ok) throw new Error(`Could not load places (HTTP ${response.status})`)
  return PlaceListSchema.parse(await response.json())
}
