// Photo memories (proposal M12: F12.4-F12.7). Pure, no React: matching photos to trip places by
// GPS and time, linking photos to trends, and grouping for the album. Image bytes are handled elsewhere.
import type { ItineraryStop, PhotoMeta, TrendRef } from '../data/tripSchema'
import { daysBetween } from './dates'
import { haversineMeters, type LatLng } from './geo'

/** F12.6: longest edge after resizing. */
export const MAX_PHOTO_EDGE = 1080
/** F12.4: a photo belongs to a trip place taken at most this far away. */
export const MATCH_RADIUS_M = 150

/** Size that fits inside `max` x `max` without enlarging, keeping the aspect ratio. */
export function fitWithin(width: number, height: number, max = MAX_PHOTO_EDGE): { width: number; height: number } {
  const scale = Math.min(1, max / Math.max(width, height))
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) }
}

/** Trip day (1-based) of a camera time "YYYY-MM-DDTHH:mm:ss", or undefined outside the trip. */
export function dayOfPhoto(takenAt: string | undefined, startDate: string, totalDays: number): number | undefined {
  if (!takenAt) return undefined
  const day = daysBetween(startDate, takenAt.slice(0, 10)) + 1
  return day >= 1 && day <= totalDays ? day : undefined
}

interface PhotoClues {
  lat?: number
  lng?: number
  takenAt?: string
}

/**
 * F12.4: the nearest trip place within 150 m, preferring places planned on the photo's day.
 * Without GPS (or nothing near) the photo goes to the Unassigned tray (placeId undefined).
 */
export function assignPhoto(
  clues: PhotoClues,
  stops: readonly ItineraryStop[],
  placeLocations: ReadonlyMap<string, LatLng>,
  startDate: string,
  totalDays: number,
): { placeId?: string; day?: number } {
  const photoDay = dayOfPhoto(clues.takenAt, startDate, totalDays)
  if (clues.lat === undefined || clues.lng === undefined) return photoDay ? { day: photoDay } : {}
  const here = { lat: clues.lat, lng: clues.lng }
  const near = stops
    .flatMap((s) => {
      const loc = placeLocations.get(s.placeId)
      return loc ? [{ stop: s, distance: haversineMeters(here, loc) }] : []
    })
    .filter((c) => c.distance <= MATCH_RADIUS_M)
    .sort((a, b) => Number(b.stop.day === photoDay) - Number(a.stop.day === photoDay) || a.distance - b.distance)
  const best = near[0]
  if (!best) return photoDay ? { day: photoDay } : {}
  return { placeId: best.stop.placeId, day: photoDay ?? best.stop.day }
}

/** Moves a photo to a place and day (manual assignment from the Unassigned tray, or a correction). */
export function assignToPlace(photos: readonly PhotoMeta[], photoId: string, placeId: string | undefined, day: number | undefined): PhotoMeta[] {
  return photos.map((p) => {
    if (p.id !== photoId) return p
    const next: PhotoMeta = { ...p }
    delete next.placeId
    delete next.day
    // A trend belongs to one place, so moving the photo to another place drops the link.
    if (placeId !== p.placeId) delete next.trendId
    if (placeId) next.placeId = placeId
    if (day) next.day = day
    return next
  })
}

/** F12.5: link a photo to the trend it follows (the trend becomes SHOT), or unlink with null. */
export function linkPhotoToTrend(
  photos: readonly PhotoMeta[],
  trends: readonly TrendRef[],
  photoId: string,
  trendId: string | null,
): { photos: PhotoMeta[]; trends: TrendRef[] } {
  return {
    photos: photos.map((p) => {
      if (p.id !== photoId) return p
      if (trendId) return { ...p, trendId }
      const copy = { ...p }
      delete copy.trendId
      return copy
    }),
    trends: trendId ? trends.map((t) => (t.id === trendId ? { ...t, status: 'SHOT' as const } : t)) : [...trends],
  }
}

/** Favorites first, then by camera time, then by import time. */
export function sortPhotos(photos: readonly PhotoMeta[]): PhotoMeta[] {
  return [...photos].sort(
    (a, b) =>
      Number(b.favorite) - Number(a.favorite) ||
      (a.takenAt ?? a.addedAt).localeCompare(b.takenAt ?? b.addedAt) ||
      a.addedAt.localeCompare(b.addedAt),
  )
}

/** F12.7: album groups by day (photos without a day last), each sorted. */
export function photosByDay(photos: readonly PhotoMeta[]): { day: number | null; photos: PhotoMeta[] }[] {
  const days = [...new Set(photos.map((p) => p.day ?? null))].sort((a, b) => (a ?? Infinity) - (b ?? Infinity))
  return days.map((day) => ({ day, photos: sortPhotos(photos.filter((p) => (p.day ?? null) === day)) }))
}

export function photosOfPlace(photos: readonly PhotoMeta[], placeId: string): PhotoMeta[] {
  return sortPhotos(photos.filter((p) => p.placeId === placeId))
}

export function unassignedPhotos(photos: readonly PhotoMeta[]): PhotoMeta[] {
  return sortPhotos(photos.filter((p) => p.placeId === undefined))
}

/** F12.5: planned stops of a place that could be marked visited because it has photos (the user confirms). */
export function stopsToMarkVisited(stops: readonly ItineraryStop[], photos: readonly PhotoMeta[], placeId: string): string[] {
  if (!photos.some((p) => p.placeId === placeId)) return []
  return stops.filter((s) => s.placeId === placeId && s.status === 'PLANNED').map((s) => s.id)
}
