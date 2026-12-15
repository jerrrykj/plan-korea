// Loads the curated seed places (Tier A) and the public places of one region (Tier B) and validates them.
import { dropDuplicates } from '../core/publicData'
import { PlaceListSchema, type Place } from './placeSchema'
import { RegionFileSchema } from './regionFile'
import { loadDataFile, loadRegionFile } from './staticData'

export async function loadPlaces(fetchFn: typeof fetch = fetch): Promise<Place[]> {
  return PlaceListSchema.parse(await loadDataFile('places.seoul.json', fetchFn))
}

export interface PublicPlaces {
  places: Place[]
  snapshot: string
}

/**
 * Public places of `region` minus duplicates of `curated` and ids already used, or null when the
 * region has no file. A broken file is logged and skipped, so the curated places still work.
 */
export async function loadPublicPlaces(region: string, curated: readonly Place[], fetchFn: typeof fetch = fetch): Promise<PublicPlaces | null> {
  try {
    const raw = await loadRegionFile(region, fetchFn)
    if (raw === null) return null
    const file = RegionFileSchema.parse(raw)
    const ids = new Set(curated.map((p) => p.id))
    return { places: dropDuplicates(file.places, curated).filter((p) => !ids.has(p.id)), snapshot: file.snapshot }
  } catch (error) {
    console.warn(`Public places for ${region} skipped:`, error)
    return null
  }
}
