// Keeps IndexedDB in step with the trips: when photo metadata disappears (photo deleted, trip deleted,
// data reset, backup or sample replacing the trips), the stored image bytes are deleted too; the same for
// a deleted trend's reference screenshot.
import type { Trip } from '../../data/tripSchema'
import { useTripStore } from '../../store/tripStore'
import { deletePhotoBlobs, trendShotKey } from './photoStorage'

const photoIds = (trips: Record<string, Trip>): Set<string> =>
  new Set(Object.values(trips).flatMap((t) => (t.photos ?? []).map((p) => p.id)))

/** Trend screenshots are stored under trendShotKey(trend id); they go when their trend goes. */
const trendShotKeys = (trips: Record<string, Trip>): Set<string> =>
  new Set(Object.values(trips).flatMap((t) => (t.trends ?? []).map((x) => trendShotKey(x.id))))

/** Starts watching the trip store; returns a function that stops it. */
export function watchPhotoCleanup(): () => void {
  return useTripStore.subscribe((state, previous) => {
    if (state.trips === previous.trips) return
    const now = new Set([...photoIds(state.trips), ...trendShotKeys(state.trips)])
    const removed = [...photoIds(previous.trips), ...trendShotKeys(previous.trips)].filter((id) => !now.has(id))
    if (removed.length > 0) void deletePhotoBlobs(removed).catch((error: unknown) => console.error(error))
  })
}
