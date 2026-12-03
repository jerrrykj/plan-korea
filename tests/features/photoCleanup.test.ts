// When photo metadata disappears from the trips, the stored image bytes are deleted too.
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Trip } from '../../src/data/tripSchema'

const deleted: string[][] = []
vi.mock('../../src/features/memories/photoStorage', () => ({
  deletePhotoBlobs: (ids: string[]) => {
    deleted.push(ids)
    return Promise.resolve()
  },
}))

const { watchPhotoCleanup } = await import('../../src/features/memories/photoCleanup')
const { useTripStore } = await import('../../src/store/tripStore')

const photo = (id: string) => ({ id, width: 1, height: 1, bytes: 1, favorite: false, addedAt: '2026-12-03T00:00:00.000Z' })
const trip = (id: string, photoIds: string[]): Trip => ({
  id, name: 'T', city: 'Seoul', startDate: '2026-12-10', endDate: '2026-12-11', travelers: [{ id: 'a', name: 'A' }],
  dailyBudgetPerPerson: 1000, homeCurrency: 'USD', status: 'DRAFT', createdAt: '2026-12-03T00:00:00.000Z',
  photos: photoIds.map(photo),
})

describe('photo cleanup', () => {
  beforeEach(() => {
    deleted.length = 0
    useTripStore.setState({ trips: { A: trip('A', ['p1', 'p2']), B: trip('B', ['p3']) }, activeTripId: 'A' })
  })

  it('deletes the bytes of removed photos and of deleted trips only', () => {
    const stop = watchPhotoCleanup()
    useTripStore.getState().setMemories('A', { photos: [photo('p1')] })
    useTripStore.getState().deleteTrip('B')
    useTripStore.getState().setActiveTrip('A') // no trip change: nothing to delete
    stop()
    useTripStore.getState().reset() // after stop(): not watched
    expect(deleted).toEqual([['p2'], ['p3']])
  })
})
