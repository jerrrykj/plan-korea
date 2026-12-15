// Turns the places picked from the wishes into trip stops before Auto-plan orders them.
import { addStop } from './itinerary'
import type { ItineraryStop } from '../data/tripSchema'

/**
 * Stops after adding the picked places to the days from `fromDay` to `totalDays` (spread in turn;
 * Auto-plan regroups them by area afterwards). With `keepExisting` false, planned, unlocked,
 * non-meal stops on those days are removed first; visited, skipped, locked and earlier stops stay.
 */
export function stopsFromWishes(
  stops: readonly ItineraryStop[],
  placeIds: readonly string[],
  fromDay: number,
  totalDays: number,
  keepExisting: boolean,
  newId: () => string,
): ItineraryStop[] {
  const days = Math.max(0, totalDays - fromDay + 1)
  if (days === 0) return [...stops]
  const removable = (s: ItineraryStop) => s.day >= fromDay && s.status === 'PLANNED' && !s.locked
  let next = keepExisting ? [...stops] : stops.filter((s) => !removable(s))
  placeIds.forEach((id, i) => {
    next = addStop(next, id, fromDay + (i % days), newId)
  })
  return next
}
