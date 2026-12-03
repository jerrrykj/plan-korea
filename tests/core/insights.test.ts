import { describe, expect, it } from 'vitest'
import {
  insightSentences, planBStats, spendingByCategory, spendingByDay, spendingByTraveler, travelByDay, travelComparison, type InsightInput,
} from '../../src/core/insights'
import { equalSplit } from '../../src/core/settlement'
import type { Expense, PlanBEvent } from '../../src/data/tripSchema'
import { HOTEL, placeAt } from './planFixtures'

const travelers = [{ id: 'a', name: 'Minh' }, { id: 'b', name: 'Ji-woo' }]
let n = 0
const expense = (date: string, amount: number, category: Expense['category'], payerId = 'a'): Expense => ({
  id: `e${++n}`, amount, payerId, split: equalSplit(amount, ['a', 'b'], payerId), category, date,
})
const expenses = [
  expense('2026-12-07', 60000, 'food'),
  expense('2026-12-07', 20000, 'transport', 'b'),
  expense('2026-12-08', 10000, 'tickets', 'b'),
]
const event = (reason: PlanBEvent['reason'], chosen?: string): PlanBEvent => ({
  id: `p${++n}`, stopId: 's', originalPlaceId: 'X', reason, candidates: [], createdAt: '2026-12-07T10:00:00.000Z',
  ...(chosen ? { chosenPlaceId: chosen } : {}),
})

describe('spending breakdowns (F9.1)', () => {
  it('has one row per trip day, split by category', () => {
    const days = spendingByDay(expenses, '2026-12-07', 3)
    expect(days.map((d) => d.total)).toEqual([80000, 10000, 0])
    expect(days[0]).toMatchObject({ day: 1, food: 60000, transport: 20000 })
  })
  it('totals per category', () => {
    expect(spendingByCategory(expenses)).toMatchObject({ food: 60000, transport: 20000, tickets: 10000, lodging: 0 })
  })
  it('shows consumed and paid per traveler', () => {
    expect(spendingByTraveler(expenses, travelers)).toEqual([
      { id: 'a', name: 'Minh', consumed: 45000, paid: 60000 },
      { id: 'b', name: 'Ji-woo', consumed: 45000, paid: 30000 },
    ])
  })
})

describe('planBStats (F9.3)', () => {
  it('counts reasons and acceptance', () => {
    const s = planBStats([event('LONG_QUEUE', 'Y'), event('LONG_QUEUE'), event('CLOSED', 'Z')])
    expect(s).toMatchObject({ total: 3, accepted: 2, byReason: { LONG_QUEUE: 2, CLOSED: 1 } })
    expect(s.acceptanceRate).toBeCloseTo(2 / 3)
  })
  it('has no rate without events', () => {
    expect(planBStats([]).acceptanceRate).toBeNull()
  })
})

describe('travelComparison (F9.2)', () => {
  it('never reports the optimized order as slower', () => {
    const zigzag = [placeAt('far', 1200), placeAt('near', 300), placeAt('mid', 700)].map((place) => ({ place, isMeal: false }))
    const r = travelComparison(zigzag, HOTEL, 1)
    expect(r.optimized).toBeLessThanOrEqual(r.current)
  })
})

describe('insightSentences (F9.5)', () => {
  const base = (patch: Partial<InsightInput> = {}): InsightInput => ({
    days: spendingByDay(expenses, '2026-12-07', 3),
    groupDailyBudget: 50000,
    travelers,
    expenses,
    planB: planBStats([]),
    travel: [],
    ...patch,
  })

  it('names the over-budget day and its main category', () => {
    expect(insightSentences(base())[0]).toEqual({ id: 'overBudgetDay', day: 1, percent: 60, category: 'food' })
  })
  it('reports the top category, trip budget use and top payer', () => {
    const ids = insightSentences(base()).map((i) => i.id)
    expect(ids).toEqual(['overBudgetDay', 'topCategory', 'tripBudget', 'topPayer'])
    expect(insightSentences(base()).find((i) => i.id === 'topCategory')).toMatchObject({ category: 'food', percent: 67 })
  })
  it('mentions Plan B and a real travel saving, ignoring tiny ones', () => {
    const r = insightSentences(base({
      groupDailyBudget: 1_000_000,
      planB: planBStats([event('FULL', 'Y')]),
      travel: [{ day: 1, current: 50, optimized: 45 }, { day: 2, current: 90, optimized: 60 }],
    }))
    expect(r).toContainEqual({ id: 'planB', total: 1, accepted: 1 })
    expect(r).toContainEqual({ id: 'travelSaving', day: 2, minutes: 30 })
  })
  it('returns nothing without data', () => {
    expect(insightSentences(base({ days: spendingByDay([], '2026-12-07', 2), expenses: [] }))).toEqual([])
  })
})

describe('travelByDay (F9.2 per day)', () => {
  const places = [placeAt('A', 1000), placeAt('B', -1000), placeAt('C', 1100)]
  const stop = (id: string, placeId: string, day: number, order: number, status: 'PLANNED' | 'SKIPPED' = 'PLANNED') => ({
    id, placeId, day, order, status, locked: false, isMeal: false,
  })
  it('compares current and best order for days with active stops only', () => {
    // Day 1 goes north, south, north again: the best order saves travel.
    const stops = [stop('1', 'A', 1, 0), stop('2', 'B', 1, 1), stop('3', 'C', 1, 2), stop('4', 'A', 3, 0, 'SKIPPED')]
    const rows = travelByDay(stops, places, HOTEL, '2026-12-07', 3)
    expect(rows.map((r) => r.day)).toEqual([1])
    expect(rows[0]!.optimized).toBeLessThan(rows[0]!.current)
  })
  it('ignores stops whose place is unknown', () => {
    expect(travelByDay([stop('1', 'ZZ', 1, 0)], places, HOTEL, '2026-12-07', 1)).toEqual([])
  })
})
