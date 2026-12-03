// Seed places in memory. Not persisted: they are re-read from public/data on each visit.
import { create } from 'zustand'
import { loadPlaces } from '../data/loadPlaces'
import type { Place } from '../data/placeSchema'

type LoadStatus = 'idle' | 'loading' | 'ready' | 'error'

interface PlacesState {
  places: Place[]
  status: LoadStatus
  /** Loads once; calling again while loading or after success does nothing. */
  load: () => Promise<void>
}

export const usePlacesStore = create<PlacesState>()((set, get) => ({
  places: [],
  status: 'idle',
  load: async () => {
    const { status } = get()
    if (status === 'loading' || status === 'ready') return
    set({ status: 'loading' })
    try {
      set({ places: await loadPlaces(), status: 'ready' })
    } catch (error) {
      console.error(error)
      set({ status: 'error' })
    }
  },
}))
