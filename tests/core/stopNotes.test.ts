import { describe, expect, it } from 'vitest'
import { buildStopNotes, draftFromNotes, EMPTY_NOTES_DRAFT, plannedSpend, setStopNotes } from '../../src/core/stopNotes'
import type { ItineraryStop } from '../../src/data/tripSchema'

const stop = (id: string, day: number, extra: Partial<ItineraryStop> = {}): ItineraryStop => ({
  id, placeId: `P-${id}`, day, order: 0, locked: false, isMeal: false, status: 'PLANNED', ...extra,
})

describe('buildStopNotes', () => {
  it('keeps only filled fields, adds https:// and reads amounts with commas', () => {
    const r = buildStopNotes({ text: '  Book the window seat ', dressCode: 'Hanbok', link: 'tiktok.com/@x/video/1', budget: '45,000원' })
    expect(r).toEqual({ notes: { text: 'Book the window seat', dressCode: 'Hanbok', link: 'https://tiktok.com/@x/video/1', budget: 45000 } })
  })
  it('returns undefined notes when everything is empty', () => {
    expect(buildStopNotes(EMPTY_NOTES_DRAFT)).toEqual({ notes: undefined })
  })
  it('reports a bad amount or link', () => {
    expect(buildStopNotes({ ...EMPTY_NOTES_DRAFT, budget: 'ten' })).toEqual({ problem: 'budget' })
    expect(buildStopNotes({ ...EMPTY_NOTES_DRAFT, link: 'not a link' })).toEqual({ problem: 'link' })
  })
  it('round-trips through the form draft', () => {
    expect(draftFromNotes({ budget: 3000, dressCode: 'Warm coat' })).toEqual({ text: '', dressCode: 'Warm coat', link: '', budget: '3000' })
  })
})

describe('stop notes on the itinerary', () => {
  const stops = [stop('a', 1, { notes: { budget: 20000 } }), stop('b', 1, { notes: { budget: 5000 }, status: 'SKIPPED' }), stop('c', 2, { notes: { budget: 7000 } })]
  it('sets and clears notes on one stop', () => {
    const set = setStopNotes(stops, 'c', { text: 'x' })
    expect(set[2]!.notes).toEqual({ text: 'x' })
    expect('notes' in setStopNotes(set, 'c', undefined)[2]!).toBe(false)
  })
  it('adds up planned spend per day, without skipped stops', () => {
    expect(plannedSpend(stops, 1)).toBe(20000)
    expect(plannedSpend(stops)).toBe(27000)
  })
})
