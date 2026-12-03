// "Add to plan" on a place detail (proposal 6.2): adds the place to the active trip, on today's day
// during the trip or on Day 1 before it. Hidden when there is no trip.
import { useTranslation } from 'react-i18next'
import { addStop } from '../../core/itinerary'
import { tripPhase } from '../../core/tripProgress'
import type { Place } from '../../data/placeSchema'
import { newId, useActiveTrip, useTripStore } from '../../store/tripStore'
import { useSeoulToday } from '../home/useSeoulToday'

export function AddToPlanButton({ place }: { place: Place }) {
  const { t } = useTranslation()
  const trip = useActiveTrip()
  const setStops = useTripStore((s) => s.setStops)
  const today = useSeoulToday()
  if (!trip) return null

  const stops = trip.stops ?? []
  const existing = stops.find((s) => s.placeId === place.id && (s.status === 'PLANNED' || s.status === 'VISITED'))
  const phase = tripPhase(trip, today)
  const day = phase.phase === 'during' ? phase.day : phase.phase === 'after' ? phase.totalDays : 1

  if (existing) {
    return (
      <p className="flex min-h-11 items-center justify-center rounded-xl bg-emerald-50 text-sm font-semibold text-emerald-800">
        {t('itinerary.inPlan', { day: existing.day })}
      </p>
    )
  }
  return (
    <button
      type="button"
      onClick={() => setStops(trip.id, addStop(stops, place.id, day, newId))}
      className="flex min-h-11 w-full items-center justify-center rounded-xl border border-accent text-sm font-semibold text-accent"
    >
      {t('itinerary.addToPlan', { day })}
    </button>
  )
}
