// Place packs (proposal F2.13): which city a user place belongs to, and merging a friend's pack into
// the user's own places without duplicates or id clashes. Pure, no React.
import type { Place } from '../data/placeSchema'
import { nextUserId } from './customPlace'
import { haversineMeters, type LatLng } from './geo'

/** A place belongs to the nearest destination within this distance of its centre. */
export const CITY_RADIUS_M = 40_000
/** The same name within this distance is the same place (already imported, or added twice). */
export const DUPLICATE_RADIUS_M = 100

export interface CityCentre {
  slug: string
  center: LatLng
}

/** Slug of the nearest destination, or null when the place is far from all of them. */
export function cityOf(place: LatLng, cities: readonly CityCentre[]): string | null {
  let best: { slug: string; d: number } | null = null
  for (const c of cities) {
    const d = haversineMeters(place, c.center)
    if (d <= CITY_RADIUS_M && (!best || d < best.d)) best = { slug: c.slug, d }
  }
  return best?.slug ?? null
}

/** Places to put in a pack: one city, or all when `city` is null. */
export function placesForCity(places: readonly Place[], city: string | null, cities: readonly CityCentre[]): Place[] {
  return city === null ? [...places] : places.filter((p) => cityOf(p, cities) === city)
}

const sameName = (a: Place, b: Place) =>
  a.nameEn.trim().toLowerCase() === b.nameEn.trim().toLowerCase() || a.nameKo.trim() === b.nameKo.trim()

export const isDuplicate = (a: Place, b: Place) => sameName(a, b) && haversineMeters(a, b) <= DUPLICATE_RADIUS_M

export interface MergeResult {
  added: Place[]
  skipped: number
}

/**
 * Adds the pack's places that the user does not have yet. Every added place gets a fresh US- id,
 * counted on from `takenIds` (all ids in the app), so it can never replace another place.
 */
export function mergePack(own: readonly Place[], incoming: readonly Place[], takenIds: Iterable<string>): MergeResult {
  const ids = new Set(takenIds)
  const kept: Place[] = [...own]
  const added: Place[] = []
  let skipped = 0
  for (const place of incoming) {
    if (kept.some((p) => isDuplicate(p, place))) {
      skipped++
      continue
    }
    const id = nextUserId(ids)
    ids.add(id)
    const copy: Place = { ...place, id, source: 'user' }
    kept.push(copy)
    added.push(copy)
  }
  return { added, skipped }
}
