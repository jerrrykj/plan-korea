// Places in memory: curated seed places (Tier A), the user's own places (Tier C, customPlacesStore) and
// the public places (Tier B) of each region that was opened. Tiers A and B are re-read on each visit.
// `destination` = the city shown in Explore (one of DESTINATIONS); it starts at the active trip's city.
import { useMemo } from 'react'
import { create } from 'zustand'
import { DEFAULT_DESTINATION, DESTINATIONS, type Destination } from '../config/destinations'
import { pickDestination } from '../core/publicData'
import { loadPlaces, loadPublicPlaces } from '../data/loadPlaces'
import type { Place } from '../data/placeSchema'
import en from '../i18n/en.json'
import ko from '../i18n/ko.json'
import { useCustomPlacesStore } from './customPlacesStore'
import { useTripStore } from './tripStore'

type LoadStatus = 'idle' | 'loading' | 'ready' | 'error'

interface PlacesState {
  /** Curated + user places + every loaded region: used to look places up by id (plan stops, expenses). */
  places: Place[]
  curated: Place[]
  /** Public places per region slug, once loaded. */
  regionPlaces: Record<string, Place[]>
  status: LoadStatus
  /** Download day of the public places, or null when none are loaded. */
  publicSnapshot: string | null
  destination: string
  /** Loads once; calling again while loading or after success does nothing. */
  load: () => Promise<void>
  /** Shows another destination; loads its region file the first time. */
  setDestination: (slug: string) => Promise<void>
}

/** Every known name of each destination (English and Korean), to match a trip's free-text city. */
const DESTINATION_NAMES: Readonly<Record<string, readonly string[]>> = Object.fromEntries(
  DESTINATIONS.map((d) => [
    d.slug,
    [d.slug, (en.destinations as Record<string, string>)[d.slug], (ko.destinations as Record<string, string>)[d.slug]].filter(
      (n): n is string => Boolean(n),
    ),
  ]),
)

export const destinationOf = (slug: string): Destination =>
  DESTINATIONS.find((d) => d.slug === slug) ?? DESTINATIONS[0]!

/** Destination of the active trip (by city name, then hotel); Seoul when unknown. */
export function tripDestination(): string {
  const { trips, activeTripId } = useTripStore.getState()
  const trip = activeTripId ? trips[activeTripId] : undefined
  return pickDestination(trip ?? null, DESTINATIONS, DESTINATION_NAMES) ?? DEFAULT_DESTINATION
}

const combine = (curated: Place[], regionPlaces: Record<string, Place[]>): Place[] => [
  ...curated,
  ...useCustomPlacesStore.getState().places,
  ...Object.values(regionPlaces).flat(),
]

export const usePlacesStore = create<PlacesState>()((set, get) => {
  async function addRegion(region: string) {
    if (get().regionPlaces[region]) return
    const extra = await loadPublicPlaces(region, get().curated)
    const regionPlaces = { ...get().regionPlaces, [region]: extra?.places ?? [] }
    set({
      regionPlaces,
      places: combine(get().curated, regionPlaces),
      publicSnapshot: extra?.snapshot ?? get().publicSnapshot,
    })
  }

  return {
    places: [],
    curated: [],
    regionPlaces: {},
    status: 'idle',
    publicSnapshot: null,
    destination: DEFAULT_DESTINATION,
    load: async () => {
      const { status } = get()
      if (status === 'loading' || status === 'ready') return
      const destination = tripDestination()
      set({ status: 'loading', destination })
      try {
        const curated = await loadPlaces()
        set({ curated, places: combine(curated, get().regionPlaces) })
        await addRegion(destinationOf(destination).region)
        set({ status: 'ready' })
      } catch (error) {
        console.error(error)
        set({ status: 'error' })
      }
    },
    setDestination: async (slug) => {
      set({ destination: slug })
      if (get().status === 'ready') await addRegion(destinationOf(slug).region)
    },
  }
})

/** Region of the curated places (public/data/places.seoul.json). */
const CURATED_REGION = 'seoul'

/**
 * Places shown in Explore and the Places list: the public places of the destination's region,
 * plus the curated places when the destination is in Seoul, plus the user's own places (any city).
 */
export function useDestinationPlaces(): Place[] {
  const curated = usePlacesStore((s) => s.curated)
  const region = usePlacesStore((s) => destinationOf(s.destination).region)
  const regional = usePlacesStore((s) => s.regionPlaces[region])
  const mine = useCustomPlacesStore((s) => s.places)
  return useMemo(() => {
    const own = region === CURATED_REGION ? curated : []
    return [...own, ...mine, ...(regional ?? [])]
  }, [curated, mine, regional, region])
}

// Adding or removing a user place updates the combined list straight away.
useCustomPlacesStore.subscribe(() => {
  const { curated, regionPlaces } = usePlacesStore.getState()
  usePlacesStore.setState({ places: combine(curated, regionPlaces) })
})
