import { describe, expect, it } from 'vitest'
import { memoryStats } from '../../src/core/memoryStats'
import type { PhotoMeta, TrendRef } from '../../src/data/tripSchema'

const photo = (id: string, extra: Partial<PhotoMeta> = {}): PhotoMeta => ({
  id, width: 1, height: 1, bytes: 1, favorite: false, addedAt: '2026-12-10T00:00:00.000Z', ...extra,
})
const trend = (id: string, status: TrendRef['status']): TrendRef => ({
  id, placeId: 'A', url: 'https://example.com', platform: 'other', type: 'POSE', hashtags: [], status, createdAt: '2026-12-10T00:00:00.000Z',
})

describe('memoryStats (F9.6)', () => {
  const photos = [
    photo('1', { day: 1, placeId: 'B' }),
    photo('2', { day: 1, placeId: 'A' }),
    photo('3', { day: 3, placeId: 'A' }),
    photo('4'),
    photo('5', { day: 9, placeId: 'C' }),
  ]

  it('counts photos per trip day, also empty days, and those without a day', () => {
    const s = memoryStats(photos, [], 3)
    expect(s.total).toBe(5)
    expect(s.perDay).toEqual([{ day: 1, count: 2 }, { day: 2, count: 0 }, { day: 3, count: 1 }])
    expect(s.withoutDay).toBe(2)
  })

  it('lists the places with the most photos first, at most three', () => {
    const more = [...photos, photo('6', { placeId: 'D' })]
    expect(memoryStats(more, [], 3).topPlaces).toEqual([
      { placeId: 'A', count: 2 }, { placeId: 'B', count: 1 }, { placeId: 'C', count: 1 },
    ])
  })

  it('gives the shot-list completion in percent, null without trends', () => {
    expect(memoryStats([], [], 2).shotPercent).toBeNull()
    expect(memoryStats([], [trend('a', 'SHOT'), trend('b', 'TO_SHOOT'), trend('c', 'TO_SHOOT')], 2).shotPercent).toBe(33)
  })
})
