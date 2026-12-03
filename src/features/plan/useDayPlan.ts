// Everything the Plan screen shows for one day, computed from the stored stops with src/core.
import { useMemo } from 'react'
import { activeStopsOfDay, stopsOfDay } from '../../core/itinerary'
import { dayWeekday } from '../../core/optimizer'
import { scheduleDay, type DaySchedule, type PlanItem } from '../../core/schedule'
import type { Place } from '../../data/placeSchema'
import type { ItineraryStop, Trip } from '../../data/tripSchema'

export interface StopItem extends PlanItem {
  stop: ItineraryStop
}

export interface DayPlan {
  weekday: number
  /** Planned and visited stops with times; null when the trip has no hotel. */
  schedule: DaySchedule<StopItem> | null
  /** Stops in order without times (used when there is no hotel). */
  active: StopItem[]
  /** Skipped and replaced stops. */
  inactive: StopItem[]
}

export function useDayPlan(trip: Trip, places: readonly Place[], day: number): DayPlan {
  return useMemo(() => {
    const byId = new Map(places.map((p) => [p.id, p]))
    const stops = trip.stops ?? []
    const toItems = (list: ItineraryStop[]): StopItem[] =>
      list.flatMap((stop) => {
        const place = byId.get(stop.placeId)
        return place ? [{ stop, place, isMeal: stop.isMeal || place.category === 'restaurant' }] : []
      })
    const weekday = dayWeekday(trip.startDate, day)
    const active = toItems(activeStopsOfDay(stops, day))
    const inactive = toItems(stopsOfDay(stops, day).filter((s) => s.status === 'SKIPPED' || s.status === 'REPLACED'))
    const schedule = trip.hotel ? scheduleDay(active, trip.hotel, weekday) : null
    return { weekday, schedule, active, inactive }
  }, [trip.stops, trip.startDate, trip.hotel, places, day])
}
