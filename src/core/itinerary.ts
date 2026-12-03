// Itinerary stop operations (proposal 4.1 ItineraryStop, 4.3 stop states). Pure, no React:
// every function returns a new list and never changes the one it gets.
import type { ItineraryStop, StopStatus } from '../data/tripSchema'

/** Stops of one day in visiting order. */
export function stopsOfDay(stops: readonly ItineraryStop[], day: number): ItineraryStop[] {
  return stops.filter((s) => s.day === day).sort((a, b) => a.order - b.order)
}

/** Stops that are still part of the plan (not skipped or replaced), in order. */
export function activeStopsOfDay(stops: readonly ItineraryStop[], day: number): ItineraryStop[] {
  return stopsOfDay(stops, day).filter((s) => s.status === 'PLANNED' || s.status === 'VISITED')
}

/** Renumbers `order` 0..n-1 inside each day, keeping the current sequence. */
export function renumber(stops: readonly ItineraryStop[]): ItineraryStop[] {
  const days = [...new Set(stops.map((s) => s.day))]
  return days.flatMap((day) => stopsOfDay(stops, day).map((s, order) => ({ ...s, order })))
}

/** True when the place is already planned (not skipped/replaced) anywhere in the trip. */
export function isPlanned(stops: readonly ItineraryStop[], placeId: string): boolean {
  return stops.some((s) => s.placeId === placeId && (s.status === 'PLANNED' || s.status === 'VISITED'))
}

/** Adds a place at the end of `day`. Does nothing when it is already planned. */
export function addStop(stops: readonly ItineraryStop[], placeId: string, day: number, newId: () => string): ItineraryStop[] {
  if (isPlanned(stops, placeId)) return [...stops]
  const order = stopsOfDay(stops, day).length
  return [...stops, { id: newId(), placeId, day, order, locked: false, isMeal: false, status: 'PLANNED' }]
}

export function removeStop(stops: readonly ItineraryStop[], stopId: string): ItineraryStop[] {
  return renumber(stops.filter((s) => s.id !== stopId))
}

export function setStopStatus(stops: readonly ItineraryStop[], stopId: string, status: StopStatus): ItineraryStop[] {
  return stops.map((s) => (s.id === stopId ? { ...s, status } : s))
}

export function toggleLock(stops: readonly ItineraryStop[], stopId: string): ItineraryStop[] {
  return stops.map((s) => (s.id === stopId ? { ...s, locked: !s.locked } : s))
}

/**
 * Plan B choice (F3.6): the original becomes REPLACED and a new PLANNED stop for `placeId`
 * takes the next position on the same day.
 */
export function replaceStop(
  stops: readonly ItineraryStop[],
  stopId: string,
  placeId: string,
  newId: () => string,
): { stops: ItineraryStop[]; newStopId: string | null } {
  const original = stops.find((s) => s.id === stopId)
  if (!original) return { stops: [...stops], newStopId: null }
  const id = newId()
  const replacement: ItineraryStop = {
    id,
    placeId,
    day: original.day,
    order: original.order + 0.5, // right after the original; renumber() makes it whole again
    locked: false,
    isMeal: original.isMeal,
    status: 'PLANNED',
  }
  const updated = stops.map((s) => (s.id === stopId ? { ...s, status: 'REPLACED' as const, replacedById: id } : s))
  return { stops: renumber([...updated, replacement]), newStopId: id }
}

/** After the trip gets shorter, stops on removed days move to the last day (nothing is lost). */
export function clampToDays(stops: readonly ItineraryStop[], totalDays: number): ItineraryStop[] {
  if (stops.every((s) => s.day <= totalDays)) return [...stops]
  const last = Math.max(1, totalDays)
  const offset = stopsOfDay(stops, last).length
  const moved = stops
    .filter((s) => s.day > last)
    .sort((a, b) => a.day - b.day || a.order - b.order)
    .map((s, i) => ({ ...s, day: last, order: offset + i }))
  return [...stops.filter((s) => s.day <= last), ...moved]
}

/**
 * Places to leave out of Plan B on a day: everything already on that day (including skipped and
 * replaced places, 8.1) and anything still planned on another day, so the trip has no duplicates.
 */
export function planBExclusions(stops: readonly ItineraryStop[], day: number): string[] {
  const planned = stops.filter((s) => s.status === 'PLANNED' || s.status === 'VISITED').map((s) => s.placeId)
  return [...new Set([...stopsOfDay(stops, day).map((s) => s.placeId), ...planned])]
}

/** A stop with its place, ready for scheduling. Restaurants always count as meals. */
export interface StopPlanItem<P extends { category: string }> {
  stop: ItineraryStop
  place: P
  isMeal: boolean
}

/** Turns stops into plan items, dropping stops whose place is unknown (e.g. a removed place pack). */
export function toPlanItems<P extends { category: string }>(
  stops: readonly ItineraryStop[],
  places: ReadonlyMap<string, P>,
): StopPlanItem<P>[] {
  return stops.flatMap((stop) => {
    const place = places.get(stop.placeId)
    return place ? [{ stop, place, isMeal: stop.isMeal || place.category === 'restaurant' }] : []
  })
}
