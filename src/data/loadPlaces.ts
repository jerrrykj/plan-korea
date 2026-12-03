// Loads the curated seed places (Tier A) from public/data and validates them.
import { PlaceListSchema, type Place } from './placeSchema'
import { loadDataFile } from './staticData'

export async function loadPlaces(fetchFn: typeof fetch = fetch): Promise<Place[]> {
  return PlaceListSchema.parse(await loadDataFile('places.seoul.json', fetchFn))
}
