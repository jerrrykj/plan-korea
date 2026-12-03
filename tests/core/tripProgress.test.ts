import { describe, expect, it } from 'vitest'
import { tripLength, tripPhase } from '../../src/core/tripProgress'

const trip = { startDate: '2026-12-10', endDate: '2026-12-13' } // 4 days

describe('tripPhase', () => {
  it('counts down before the trip', () => {
    expect(tripPhase(trip, '2026-12-04')).toEqual({ phase: 'before', daysToGo: 6, totalDays: 4 })
    expect(tripPhase(trip, '2026-12-09')).toEqual({ phase: 'before', daysToGo: 1, totalDays: 4 })
  })

  it('shows Day X of N during the trip, including first and last day', () => {
    expect(tripPhase(trip, '2026-12-10')).toEqual({ phase: 'during', day: 1, totalDays: 4 })
    expect(tripPhase(trip, '2026-12-11')).toEqual({ phase: 'during', day: 2, totalDays: 4 })
    expect(tripPhase(trip, '2026-12-13')).toEqual({ phase: 'during', day: 4, totalDays: 4 })
  })

  it('is after the trip from the day after the last day', () => {
    expect(tripPhase(trip, '2026-12-14')).toEqual({ phase: 'after', totalDays: 4 })
  })

  it('handles a one-day trip', () => {
    expect(tripLength('2026-12-10', '2026-12-10')).toBe(1)
    expect(tripPhase({ startDate: '2026-12-10', endDate: '2026-12-10' }, '2026-12-10')).toEqual({ phase: 'during', day: 1, totalDays: 1 })
  })
})
