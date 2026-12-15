import { describe, expect, it } from 'vitest'
import { bestMedia, buildSlides, coverCrop, positionAt, slideSeconds, totalSeconds, TITLE_SECONDS, type SlideMedia } from '../../src/core/slideshow'

const media = (id: string, placeId: string | undefined, extra: Partial<SlideMedia> = {}): SlideMedia => ({
  id, placeId, day: 1, favorite: false, addedAt: '2026-12-15T10:00:00.000Z', ...extra,
})
const stop = (placeId: string, day: number, order: number, status = 'VISITED') => ({ placeId, day, order, status })

describe('bestMedia', () => {
  it('prefers a favourite, then the earliest taken', () => {
    const a = media('a', 'p', { takenAt: '2026-12-15T09:00:00' })
    const b = media('b', 'p', { takenAt: '2026-12-15T08:00:00' })
    const c = media('c', 'p', { takenAt: '2026-12-15T11:00:00', favorite: true })
    expect(bestMedia([a, b])!.id).toBe('b')
    expect(bestMedia([a, b, c])!.id).toBe('c')
  })
})

describe('slideSeconds', () => {
  it('gives photos 3 s and clips their length up to 5 s', () => {
    expect(slideSeconds({ kind: 'photo' })).toBe(3)
    expect(slideSeconds({ kind: 'video', durationS: 2.5 })).toBe(2.5)
    expect(slideSeconds({ kind: 'video', durationS: 30 })).toBe(5)
    expect(slideSeconds({ kind: 'video', durationS: 0.2 })).toBe(1)
  })
})

describe('buildSlides', () => {
  const stops = [stop('B', 1, 1), stop('A', 1, 0), stop('C', 2, 0), stop('X', 1, 2, 'SKIPPED')]
  const all = [
    media('a1', 'A'), media('a2', 'A', { favorite: true }), media('b1', 'B', { kind: 'video', durationS: 4 }),
    media('c1', 'C', { day: 2 }), media('x1', 'X'), media('free', undefined), media('z1', 'Z', { takenAt: '2026-12-15T12:00:00' }),
  ]

  it('takes one media per place in itinerary order, then photo-only places', () => {
    const slides = buildSlides(stops, all)
    expect(slides.map((s) => [s.placeId, s.mediaId])).toEqual([['A', 'a2'], ['B', 'b1'], ['C', 'c1'], ['Z', 'z1']])
    expect(slides[1]).toMatchObject({ kind: 'video', seconds: 4 })
  })

  it('limits to one day and leaves out skipped stops and unassigned photos', () => {
    expect(buildSlides(stops, all, 2).map((s) => s.placeId)).toEqual(['C'])
    expect(buildSlides(stops, all).map((s) => s.placeId)).not.toContain('X')
  })

  it('is empty without photos', () => {
    expect(buildSlides(stops, [])).toEqual([])
  })
})

describe('positionAt and totalSeconds', () => {
  const slides = [{ seconds: 3 }, { seconds: 4 }]
  it('walks through the title card and the slides', () => {
    expect(totalSeconds(slides)).toBe(TITLE_SECONDS + 7)
    expect(totalSeconds([])).toBe(0)
    expect(positionAt(slides, 0).index).toBe(-1)
    expect(positionAt(slides, TITLE_SECONDS + 1.5)).toEqual({ index: 0, progress: 0.5, done: false })
    expect(positionAt(slides, TITLE_SECONDS + 5)).toEqual({ index: 1, progress: 0.5, done: false })
    expect(positionAt(slides, 100).done).toBe(true)
  })
})

describe('coverCrop', () => {
  it('crops a wide photo to fill a tall frame, centred', () => {
    expect(coverCrop(2000, 1000, 720, 1280)).toEqual({ sx: 718.75, sy: 0, sw: 562.5, sh: 1000 })
  })

  it('zooms in from the centre', () => {
    const c = coverCrop(1000, 1000, 500, 500, 2)
    expect(c).toEqual({ sx: 250, sy: 250, sw: 500, sh: 500 })
  })
})
