import { describe, expect, it } from 'vitest'
import {
  assignPhoto, assignToPlace, dayOfPhoto, fitWithin, linkPhotoToTrend, photosByDay, sortPhotos, stopsToMarkVisited, unassignedPhotos,
} from '../../src/core/photos'
import type { ItineraryStop, PhotoMeta, TrendRef } from '../../src/data/tripSchema'

const stop = (id: string, placeId: string, day: number, status: ItineraryStop['status'] = 'PLANNED'): ItineraryStop => ({
  id, placeId, day, order: 0, status, locked: false, isMeal: false,
})
// A at the origin, B about 100 m north of A, C far away.
const locations = new Map([['A', { lat: 37.55, lng: 126.92 }], ['B', { lat: 37.5509, lng: 126.92 }], ['C', { lat: 37.6, lng: 127 }]])
const stops = [stop('1', 'A', 1), stop('2', 'B', 2), stop('3', 'C', 2)]
const photo = (id: string, extra: Partial<PhotoMeta> = {}): PhotoMeta => ({
  id, width: 1080, height: 720, bytes: 1000, favorite: false, addedAt: '2026-12-03T00:00:00.000Z', ...extra,
})

describe('photo size (F12.6)', () => {
  it('fits the long edge into 1080 px and never enlarges', () => {
    expect(fitWithin(4032, 3024)).toEqual({ width: 1080, height: 810 })
    expect(fitWithin(3000, 4000)).toEqual({ width: 810, height: 1080 })
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 })
  })
})

describe('matching photos to places (F12.4)', () => {
  it('finds the trip day from the camera time', () => {
    expect(dayOfPhoto('2026-12-11T09:00:00', '2026-12-10', 3)).toBe(2)
    expect(dayOfPhoto('2026-12-20T09:00:00', '2026-12-10', 3)).toBeUndefined()
    expect(dayOfPhoto(undefined, '2026-12-10', 3)).toBeUndefined()
  })
  it('picks the nearest place within 150 m', () => {
    const atA = { lat: 37.5501, lng: 126.92 } // ~11 m from A, ~89 m from B
    expect(assignPhoto(atA, stops, locations, '2026-12-10', 3)).toEqual({ placeId: 'A', day: 1 })
  })
  it('prefers a place planned on the photo day even when another is a bit closer', () => {
    const between = { lat: 37.5504, lng: 126.92, takenAt: '2026-12-11T15:00:00' } // day 2; A 44 m, B 56 m
    expect(assignPhoto(between, stops, locations, '2026-12-10', 3)).toEqual({ placeId: 'B', day: 2 })
  })
  it('sends photos without GPS or far from every place to the Unassigned tray', () => {
    expect(assignPhoto({ takenAt: '2026-12-10T10:00:00' }, stops, locations, '2026-12-10', 3)).toEqual({ day: 1 })
    expect(assignPhoto({ lat: 35.1, lng: 129 }, stops, locations, '2026-12-10', 3)).toEqual({})
  })
})

describe('photo actions (F12.5, F12.7)', () => {
  const trends: TrendRef[] = [{ id: 'T', placeId: 'A', url: 'https://x.com/', platform: 'other', type: 'POSE', hashtags: [], status: 'TO_SHOOT', createdAt: '2026-12-01T00:00:00.000Z' }]
  it('links a photo to a trend and marks the trend shot; unlinking keeps the status', () => {
    const linked = linkPhotoToTrend([photo('p', { placeId: 'A' })], trends, 'p', 'T')
    expect(linked.photos[0]!.trendId).toBe('T')
    expect(linked.trends[0]!.status).toBe('SHOT')
    const unlinked = linkPhotoToTrend(linked.photos, linked.trends, 'p', null)
    expect(unlinked.photos[0]!.trendId).toBeUndefined()
    expect(unlinked.trends[0]!.status).toBe('SHOT')
  })
  it('moves a photo to a place; moving to another place drops the trend link', () => {
    const p = photo('p', { placeId: 'A', day: 1, trendId: 'T' })
    expect(assignToPlace([p], 'p', 'A', 2)[0]).toMatchObject({ placeId: 'A', day: 2, trendId: 'T' })
    const moved = assignToPlace([p], 'p', 'B', 2)[0]!
    expect(moved).toMatchObject({ placeId: 'B', day: 2 })
    expect(moved.trendId).toBeUndefined()
    expect(unassignedPhotos(assignToPlace([p], 'p', undefined, undefined)).map((x) => x.id)).toEqual(['p'])
  })
  it('groups by day with photos without a day last, favorites first', () => {
    const list = [photo('a', { day: 2 }), photo('b'), photo('c', { day: 1 }), photo('d', { day: 2, favorite: true })]
    expect(photosByDay(list).map((g) => [g.day, g.photos.map((p) => p.id)])).toEqual([[1, ['c']], [2, ['d', 'a']], [null, ['b']]])
    expect(sortPhotos([photo('x', { takenAt: '2026-12-10T10:00:00' }), photo('y', { takenAt: '2026-12-10T09:00:00' })]).map((p) => p.id)).toEqual(['y', 'x'])
  })
  it('suggests marking planned stops visited once the place has photos', () => {
    const list = [stop('1', 'A', 1), stop('2', 'A', 2, 'VISITED')]
    expect(stopsToMarkVisited(list, [photo('p', { placeId: 'A' })], 'A')).toEqual(['1'])
    expect(stopsToMarkVisited(list, [], 'A')).toEqual([])
  })
})
