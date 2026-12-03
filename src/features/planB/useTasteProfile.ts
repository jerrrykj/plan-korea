// Learned taste profile of a trip (proposal M5), rebuilt from its ratings and Plan B history.
import { useMemo } from 'react'
import { buildTasteProfile, tasteSignals, type TasteWeights } from '../../core/taste'
import type { Place } from '../../data/placeSchema'
import type { Trip } from '../../data/tripSchema'

const EMPTY: TasteWeights = {}

export function useTasteProfile(trip: Trip | null, places: readonly Place[]): TasteWeights {
  const ratings = trip?.ratings
  const planBEvents = trip?.planBEvents
  return useMemo(() => {
    if (!ratings && !planBEvents) return EMPTY
    const byId = new Map(places.map((p) => [p.id, p]))
    return buildTasteProfile(tasteSignals(ratings ?? [], planBEvents ?? []), byId)
  }, [ratings, planBEvents, places])
}
