// Keeps IndexedDB in step with the trips: when photo metadata disappears (photo deleted, trip deleted,
// data reset, backup or sample replacing the trips), the stored image bytes are deleted too.
import type { Trip } from '../../data/tripSchema'
import { useTripStore } from '../../store/tripStore'
import { deletePhotoBlobs } from './photoStorage'

const photoIds = (trips: Record<string, Trip>): Set<string> =>
  new Set(Object.values(trips).flatMap((t) => (t.photos ?? []).map((p) => p.id)))

/** Starts watching the trip store; returns a function that stops it. */
export function watchPhotoCleanup(): () => void {
  return useTripStore.subscribe((state, previous) => {
    if (state.trips === previous.trips) return
    const now = photoIds(state.trips)
    const removed = [...photoIds(previous.trips)].filter((id) => !now.has(id))
    if (removed.length > 0) void deletePhotoBlobs(removed).catch((error: unknown) => console.error(error))
  })
}
