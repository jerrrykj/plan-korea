// Visited checklist (proposal F10.5). Pure, no React: every place of the trip with its status,
// day, date, rating and photo count, plus counts per status for the summary line.
import type { ItineraryStop, PhotoMeta, Rating, StopStatus } from '../data/tripSchema'
import { STOP_STATUSES } from '../data/tripSchema'
import { addDays } from './dates'

export interface VisitRow {
  stopId: string
  placeId: string
  day: number
  date: string
  status: StopStatus
  /** 1-5, only when the place was rated. */
  stars?: number
  /** Photos of this place (Memories). */
  photoCount: number
}

/** One row per stop, by day and visiting order. `day` (1-based) keeps only that day. */
export function visitRows(
  stops: readonly ItineraryStop[],
  ratings: readonly Rating[],
  startDate: string,
  day?: number,
  photos: readonly PhotoMeta[] = [],
): VisitRow[] {
  const stars = new Map(ratings.map((r) => [r.placeId, r.stars]))
  const photoCount = (placeId: string) => photos.filter((p) => p.placeId === placeId).length
  return stops
    .filter((s) => day === undefined || s.day === day)
    .sort((a, b) => a.day - b.day || a.order - b.order)
    .map((s) => {
      const rated = stars.get(s.placeId)
      return {
        stopId: s.id,
        placeId: s.placeId,
        day: s.day,
        date: addDays(startDate, s.day - 1),
        status: s.status,
        photoCount: photoCount(s.placeId),
        ...(rated !== undefined ? { stars: rated } : {}),
      }
    })
}

/** How many rows have each status (every status appears, also with 0). */
export function statusCounts(rows: readonly VisitRow[]): Record<StopStatus, number> {
  const counts = Object.fromEntries(STOP_STATUSES.map((s) => [s, 0])) as Record<StopStatus, number>
  for (const r of rows) counts[r.status] += 1
  return counts
}

/** F9.4 visited-places map: each place the user checked in at, once, in visiting order. */
export function visitedPlaces<P extends { id: string }>(stops: readonly ItineraryStop[], places: readonly P[]): P[] {
  const byId = new Map(places.map((p) => [p.id, p]))
  const seen = new Set<string>()
  const result: P[] = []
  for (const s of [...stops].sort((a, b) => a.day - b.day || a.order - b.order)) {
    const place = byId.get(s.placeId)
    if (s.status !== 'VISITED' || !place || seen.has(place.id)) continue
    seen.add(place.id)
    result.push(place)
  }
  return result
}
