// Memories metrics (proposal F9.6): photos per day and per place, and how much of the trend shot list
// is done. Pure, no React.
import type { PhotoMeta, TrendRef } from '../data/tripSchema'

export interface MemoryStats {
  total: number
  /** One row per trip day, also days without photos. */
  perDay: { day: number; count: number }[]
  /** Photos without a day (no EXIF time, outside the trip dates). */
  withoutDay: number
  /** Places with the most photos, most first; ties by place id so the order is stable. */
  topPlaces: { placeId: string; count: number }[]
  /** 0..100, null when no trend was saved. */
  shotPercent: number | null
}

export const TOP_PLACES = 3

export function memoryStats(photos: readonly PhotoMeta[], trends: readonly TrendRef[], totalDays: number): MemoryStats {
  const perDay = Array.from({ length: totalDays }, (_, i) => ({ day: i + 1, count: 0 }))
  let withoutDay = 0
  const byPlace = new Map<string, number>()
  for (const p of photos) {
    const row = p.day !== undefined ? perDay[p.day - 1] : undefined
    if (row) row.count += 1
    else withoutDay += 1
    if (p.placeId) byPlace.set(p.placeId, (byPlace.get(p.placeId) ?? 0) + 1)
  }
  const topPlaces = [...byPlace]
    .map(([placeId, count]) => ({ placeId, count }))
    .sort((a, b) => b.count - a.count || a.placeId.localeCompare(b.placeId))
    .slice(0, TOP_PLACES)
  const shot = trends.filter((t) => t.status === 'SHOT').length
  return {
    total: photos.length,
    perDay,
    withoutDay,
    topPlaces,
    shotPercent: trends.length === 0 ? null : Math.round((shot / trends.length) * 100),
  }
}
