// Insights shown in the Plan tab: travel time per day (F9.2) and Plan B use (F9.3).
import type { Place } from '../../data/placeSchema'
import type { Trip } from '../../data/tripSchema'
import { TripStatsCard } from './TripStatsCard'
import { useTripInsights } from './useTripInsights'

export default function PlanInsights({ trip, places }: { trip: Trip; places: readonly Place[] }) {
  return <TripStatsCard insights={useTripInsights(trip, places)} />
}
