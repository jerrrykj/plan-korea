// Tier C: places the user added (proposal F2.2, F2.3). Kept on the device (localStorage).
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { PlaceSchema, type Place } from '../data/placeSchema'

export const CUSTOM_PLACES_STORAGE_KEY = 'plan-korea-custom-places'

interface CustomPlacesState {
  places: Place[]
  add: (place: Place) => void
  /** Adds places from a pack (ids already made unique by mergePack). */
  addMany: (places: readonly Place[]) => void
  remove: (id: string) => void
}

export const useCustomPlacesStore = create<CustomPlacesState>()(
  persist(
    (set) => ({
      places: [],
      add: (place) => set((s) => ({ places: [...s.places.filter((p) => p.id !== place.id), place] })),
      addMany: (list) => set((s) => ({ places: [...s.places, ...list] })),
      remove: (id) => set((s) => ({ places: s.places.filter((p) => p.id !== id) })),
    }),
    {
      name: CUSTOM_PLACES_STORAGE_KEY,
      version: 1,
      // Drop anything that is not a valid place (edited storage, older format).
      merge: (stored, current) => {
        const list = (stored as { places?: unknown[] } | undefined)?.places ?? []
        const places = list.flatMap((p) => {
          const r = PlaceSchema.safeParse(p)
          return r.success && r.data.source === 'user' ? [r.data] : []
        })
        return { ...current, places }
      },
    },
  ),
)
