// Insights shown in the Plan tab: travel time per day (F9.2), Plan B use (F9.3) and the visited-places map (F9.4).
import type { Place } from '../../data/placeSchema'
import type { Trip } from '../../data/tripSchema'
import { TripStatsCard } from './TripStatsCard'
import { VisitedMapCard } from './VisitedMapCard'
import { useTripInsights } from './useTripInsights'

export default function PlanInsights({ trip, places }: { trip: Trip; places: readonly Place[] }) {
  const insights = useTripInsights(trip, places)
  return (
    <>
      <VisitedMapCard trip={trip} places={places} />
      <TripStatsCard insights={insights} />
    </>
  )
}
