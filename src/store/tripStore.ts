// Trips store, saved to localStorage. One trip is "active" and drives Home and Plan.
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { TripFields } from '../core/tripForm'
import type { BackupData } from '../data/backup'
import { clampToDays } from '../core/itinerary'
import { tripLength } from '../core/tripProgress'
import { upsertRating } from '../core/taste'
import type { ChecklistItem, Expense, ExpenseSync, ItineraryStop, PhotoMeta, PlanBEvent, Rating, TrendRef, Trip } from '../data/tripSchema'

export const TRIPS_STORAGE_KEY = 'plan-korea-trips'

interface TripState {
  trips: Record<string, Trip>
  activeTripId: string | null
  /** Creates a new trip (no id) or updates an existing one, and makes it active. Returns its id. */
  saveTrip: (fields: TripFields, id?: string) => string
  deleteTrip: (id: string) => void
  /** Replaces the itinerary of a trip (all stop changes go through src/core/itinerary.ts first). */
  setStops: (tripId: string, stops: ItineraryStop[]) => void
  addPlanBEvent: (tripId: string, event: PlanBEvent) => void
  /** Saves a 1-5 star rating; a new rating of the same place replaces the old one (F5.1). */
  ratePlace: (tripId: string, rating: Rating) => void
  /** Adds an expense, or replaces the one with the same id (edit). Stamps updatedAt (expense sync). */
  saveExpense: (tripId: string, expense: Expense) => void
  /** Replaces the whole expense list as given (merge of received expenses keeps their updatedAt). */
  setExpenses: (tripId: string, expenses: Expense[]) => void
  /** Changes this phone's expense sync settings (who I am, last send). */
  updateSync: (tripId: string, changes: Partial<ExpenseSync>) => void
  deleteExpense: (tripId: string, expenseId: string) => void
  /** Replaces every trip at once (import, sample data). */
  setChecklist: (tripId: string, items: ChecklistItem[]) => void
  /** Memories (M12): replaces the trend list and/or the photo list of a trip. */
  setMemories: (tripId: string, memories: { trends?: TrendRef[]; photos?: PhotoMeta[] }) => void
  /** Appends imported photos to the latest list (an import can take a while). */
  addPhotos: (tripId: string, photos: PhotoMeta[]) => void
  setActiveTrip: (id: string) => void
  /** Adds (or replaces, same id) one trip, e.g. from a share link, and makes it active. */
  importTrip: (trip: Trip) => void
  replaceAll: (data: BackupData) => void
  /** Deletes all trips (F10.4). */
  reset: () => void
}

export const newId = (): string => crypto.randomUUID()

export const useTripStore = create<TripState>()(
  persist(
    (set, get) => ({
      trips: {},
      activeTripId: null,
      saveTrip: (fields, id) => {
        const existing = id ? get().trips[id] : undefined
        const trip: Trip = existing
          ? // Rebuild from the old record so fields removed in the form (hotel, rate) really go away.
            {
              id: existing.id,
              status: existing.status,
              createdAt: existing.createdAt,
              ...fields,
              // A shorter trip moves stops of removed days to the new last day.
              stops: existing.stops && clampToDays(existing.stops, tripLength(fields.startDate, fields.endDate)),
              planBEvents: existing.planBEvents,
              ratings: existing.ratings,
              expenses: existing.expenses,
              checklist: existing.checklist,
              trends: existing.trends,
              photos: existing.photos,
              sync: existing.sync,
            }
          : { id: newId(), status: 'DRAFT', createdAt: new Date().toISOString(), ...fields }
        set((s) => ({ trips: { ...s.trips, [trip.id]: trip }, activeTripId: trip.id }))
        return trip.id
      },
      deleteTrip: (id) =>
        set((s) => {
          const trips = { ...s.trips }
          delete trips[id]
          const remaining = Object.keys(trips)
          return { trips, activeTripId: s.activeTripId === id ? (remaining[0] ?? null) : s.activeTripId }
        }),
      setStops: (tripId, stops) =>
        set((s) => {
          const trip = s.trips[tripId]
          return trip ? { trips: { ...s.trips, [tripId]: { ...trip, stops } } } : {}
        }),
      addPlanBEvent: (tripId, event) =>
        set((s) => {
          const trip = s.trips[tripId]
          if (!trip) return {}
          return { trips: { ...s.trips, [tripId]: { ...trip, planBEvents: [...(trip.planBEvents ?? []), event] } } }
        }),
      ratePlace: (tripId, rating) =>
        set((s) => {
          const trip = s.trips[tripId]
          if (!trip) return {}
          return { trips: { ...s.trips, [tripId]: { ...trip, ratings: upsertRating(trip.ratings ?? [], rating) } } }
        }),
      saveExpense: (tripId, expense) =>
        set((s) => {
          const trip = s.trips[tripId]
          if (!trip) return {}
          const others = (trip.expenses ?? []).filter((e) => e.id !== expense.id)
          const stamped = { ...expense, updatedAt: new Date().toISOString() }
          return { trips: { ...s.trips, [tripId]: { ...trip, expenses: [...others, stamped] } } }
        }),
      setExpenses: (tripId, expenses) =>
        set((s) => {
          const trip = s.trips[tripId]
          return trip ? { trips: { ...s.trips, [tripId]: { ...trip, expenses } } } : {}
        }),
      updateSync: (tripId, changes) =>
        set((s) => {
          const trip = s.trips[tripId]
          if (!trip) return {}
          const sync: ExpenseSync = { groupKey: trip.sync?.groupKey ?? trip.id, ...trip.sync, ...changes }
          return { trips: { ...s.trips, [tripId]: { ...trip, sync } } }
        }),
      deleteExpense: (tripId, expenseId) =>
        set((s) => {
          const trip = s.trips[tripId]
          if (!trip) return {}
          return { trips: { ...s.trips, [tripId]: { ...trip, expenses: (trip.expenses ?? []).filter((e) => e.id !== expenseId) } } }
        }),
      setChecklist: (tripId, items) =>
        set((s) => {
          const trip = s.trips[tripId]
          return trip ? { trips: { ...s.trips, [tripId]: { ...trip, checklist: items } } } : {}
        }),
      setMemories: (tripId, memories) =>
        set((s) => {
          const trip = s.trips[tripId]
          return trip ? { trips: { ...s.trips, [tripId]: { ...trip, ...memories } } } : {}
        }),
      addPhotos: (tripId, photos) =>
        set((s) => {
          const trip = s.trips[tripId]
          return trip ? { trips: { ...s.trips, [tripId]: { ...trip, photos: [...(trip.photos ?? []), ...photos] } } } : {}
        }),
      setActiveTrip: (id) => set((s) => (s.trips[id] ? { activeTripId: id } : {})),
      importTrip: (trip) => set((s) => ({ trips: { ...s.trips, [trip.id]: trip }, activeTripId: trip.id })),
      replaceAll: ({ trips, activeTripId }) => set({ trips, activeTripId }),
      reset: () => set({ trips: {}, activeTripId: null }),
    }),
    { name: TRIPS_STORAGE_KEY, version: 1 },
  ),
)

/** True when there is any user data that an import, sample load or reset would replace. */
export const hasUserData = (s: Pick<TripState, 'trips'>): boolean => Object.keys(s.trips).length > 0

/** The active trip, or null when there is none. */
export const useActiveTrip = (): Trip | null =>
  useTripStore((s) => (s.activeTripId ? (s.trips[s.activeTripId] ?? null) : null))
