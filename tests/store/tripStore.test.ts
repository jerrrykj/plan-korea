import { beforeEach, describe, expect, it } from 'vitest'
import type { TripFields } from '../../src/core/tripForm'
import { TripSchema } from '../../src/data/tripSchema'
import { TRIPS_STORAGE_KEY, useTripStore } from '../../src/store/tripStore'

const fields: TripFields = {
  name: 'Seoul',
  city: 'Seoul',
  startDate: '2026-12-10',
  endDate: '2026-12-13',
  travelers: [{ id: 't1', name: 'Minh' }],
  hotel: { name: 'Stay', addressKo: '', lat: 37.55, lng: 126.92 },
  dailyBudgetPerPerson: 50000,
  homeCurrency: 'USD',
}

describe('tripStore', () => {
  beforeEach(() => {
    localStorage.clear()
    useTripStore.setState({ trips: {}, activeTripId: null })
  })

  it('creates a valid trip, makes it active and saves it to localStorage', () => {
    const id = useTripStore.getState().saveTrip(fields)
    const { trips, activeTripId } = useTripStore.getState()
    expect(activeTripId).toBe(id)
    expect(TripSchema.safeParse(trips[id]).success).toBe(true)
    expect(trips[id]!.status).toBe('DRAFT')
    expect(JSON.parse(localStorage.getItem(TRIPS_STORAGE_KEY)!).state.activeTripId).toBe(id)
  })

  it('updates a trip in place, keeping id and createdAt, and can remove the hotel', () => {
    const id = useTripStore.getState().saveTrip(fields)
    const createdAt = useTripStore.getState().trips[id]!.createdAt
    useTripStore.getState().saveTrip({ ...fields, hotel: undefined, name: 'Busan' }, id)
    const trip = useTripStore.getState().trips[id]!
    expect(trip.name).toBe('Busan')
    expect(trip.createdAt).toBe(createdAt)
    expect(trip.hotel).toBeUndefined()
    expect(Object.keys(useTripStore.getState().trips)).toHaveLength(1)
  })

  it('deletes a trip and clears the active trip', () => {
    const id = useTripStore.getState().saveTrip(fields)
    useTripStore.getState().deleteTrip(id)
    expect(useTripStore.getState()).toMatchObject({ trips: {}, activeTripId: null })
  })
})

describe('tripStore replaceAll and reset', () => {
  beforeEach(() => {
    localStorage.clear()
    useTripStore.setState({ trips: {}, activeTripId: null })
  })

  it('replaces every trip at once', () => {
    useTripStore.getState().saveTrip(fields)
    const id = useTripStore.getState().saveTrip(fields)
    const trip = useTripStore.getState().trips[id]!
    useTripStore.getState().replaceAll({ trips: { [id]: trip }, activeTripId: id })
    expect(Object.keys(useTripStore.getState().trips)).toEqual([id])
  })

  it('reset removes all trips', () => {
    useTripStore.getState().saveTrip(fields)
    useTripStore.getState().reset()
    expect(useTripStore.getState()).toMatchObject({ trips: {}, activeTripId: null })
  })
})
