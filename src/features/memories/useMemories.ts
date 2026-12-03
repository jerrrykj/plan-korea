// Everything the Memories screens need for the active trip: places of the trip, trends, photos, and save helpers.
import { useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { Place } from '../../data/placeSchema'
import type { PhotoMeta, TrendRef, Trip } from '../../data/tripSchema'
import { usePlacesStore } from '../../store/placesStore'
import { useActiveTrip, useTripStore } from '../../store/tripStore'

export interface Memories {
  trip: Trip
  trends: TrendRef[]
  photos: PhotoMeta[]
  /** Places of the trip in itinerary order (day, then order), each once. */
  tripPlaces: Place[]
  placeName: (id: string | undefined) => string
  save: (memories: { trends?: TrendRef[]; photos?: PhotoMeta[] }) => void
}

export function useMemories(): Memories | null {
  const { i18n, t } = useTranslation()
  const trip = useActiveTrip()
  const setMemories = useTripStore((s) => s.setMemories)
  const { places, load } = usePlacesStore()

  useEffect(() => {
    void load()
  }, [load])

  const tripPlaces = useMemo(() => {
    const byId = new Map(places.map((p) => [p.id, p]))
    const ids = [...(trip?.stops ?? [])].sort((a, b) => a.day - b.day || a.order - b.order).map((s) => s.placeId)
    return [...new Set(ids)].flatMap((id) => (byId.has(id) ? [byId.get(id)!] : []))
  }, [trip?.stops, places])

  if (!trip) return null
  const placeName = (id: string | undefined) => {
    const p = id ? places.find((x) => x.id === id) : undefined
    return p ? (i18n.language === 'ko' ? p.nameKo : p.nameEn) : t('memories.unassigned')
  }
  return {
    trip,
    trends: trip.trends ?? [],
    photos: trip.photos ?? [],
    tripPlaces,
    placeName,
    save: (memories) => setMemories(trip.id, memories),
  }
}
