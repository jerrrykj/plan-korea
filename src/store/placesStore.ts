// Places in memory: curated seed places (Tier A) plus the public places (Tier B) of the active
// trip's region. Not persisted: they are re-read from public/data on each visit.
import { create } from 'zustand'
import { DEFAULT_REGION, REGIONS } from '../config/regions'
import { nearestRegion } from '../core/publicData'
import { loadPlaces, loadPublicPlaces } from '../data/loadPlaces'
import type { Place } from '../data/placeSchema'
import { useTripStore } from './tripStore'

type LoadStatus = 'idle' | 'loading' | 'ready' | 'error'

interface PlacesState {
  places: Place[]
  status: LoadStatus
  /** Download day of the public places, or null when none are loaded. */
  publicSnapshot: string | null
  /** Loads once; calling again while loading or after success does nothing. */
  load: () => Promise<void>
}

/** Region of the active trip's hotel; Seoul when there is no hotel. */
function activeRegion(): string {
  const { trips, activeTripId } = useTripStore.getState()
  const hotel = activeTripId ? trips[activeTripId]?.hotel : undefined
  return (hotel && nearestRegion(hotel, REGIONS)) || DEFAULT_REGION
}

export const usePlacesStore = create<PlacesState>()((set, get) => ({
  places: [],
  status: 'idle',
  publicSnapshot: null,
  load: async () => {
    const { status } = get()
    if (status === 'loading' || status === 'ready') return
    set({ status: 'loading' })
    try {
      const curated = await loadPlaces()
      const extra = await loadPublicPlaces(activeRegion(), curated)
      set({
        places: extra ? [...curated, ...extra.places] : curated,
        publicSnapshot: extra?.snapshot ?? null,
        status: 'ready',
      })
    } catch (error) {
      console.error(error)
      set({ status: 'error' })
    }
  },
}))
