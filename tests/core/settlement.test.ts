import { describe, expect, it } from 'vitest'
import { balances, budgetLevel, equalSplit, settleUp, totalOf, totalOn } from '../../src/core/settlement'

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)

describe('equalSplit (8.1 rounding)', () => {
  it('splits ₩10,000 / 3 into whole won; the payer takes the remainder', () => {
    expect(equalSplit(10000, ['A', 'B', 'C'], 'B')).toEqual([
      { travelerId: 'A', share: 3333 },
      { travelerId: 'B', share: 3334 },
      { travelerId: 'C', share: 3333 },
    ])
  })
  it('gives the remainder to the first participant when the payer does not take part', () => {
    expect(equalSplit(10, ['A', 'B', 'C'], 'Z').map((s) => s.share)).toEqual([4, 3, 3])
  })
  it('always adds up to the amount', () => {
    for (const amount of [1, 7, 9999, 123457]) {
      expect(sum(equalSplit(amount, ['A', 'B', 'C', 'D'], 'A').map((s) => s.share))).toBe(amount)
    }
  })
  it('returns nothing without participants', () => {
    expect(equalSplit(1000, [], 'A')).toEqual([])
  })
})

describe('balances', () => {
  const expenses = [
    { amount: 30000, payerId: 'A', split: equalSplit(30000, ['A', 'B', 'C'], 'A') },
    { amount: 9000, payerId: 'B', split: [{ travelerId: 'A', share: 4500 }, { travelerId: 'B', share: 4500 }] },
  ]
  it('is paid minus owed for each traveler', () => {
    expect(balances(expenses, ['A', 'B', 'C', 'D'])).toEqual({ A: 15500, B: -5500, C: -10000, D: 0 })
  })
  it('always sums to zero', () => {
    expect(sum(Object.values(balances(expenses, ['A', 'B', 'C'])))).toBe(0)
  })
})

describe('settleUp (F6.2)', () => {
  it('matches the largest creditor with the largest debtor', () => {
    expect(settleUp({ A: 15500, B: -5500, C: -10000 })).toEqual([
      { from: 'C', to: 'A', amount: 10000 },
      { from: 'B', to: 'A', amount: 5500 },
    ])
  })
  it('needs no transfer when everyone is even', () => {
    expect(settleUp({ A: 0, B: 0 })).toEqual([])
  })
  it('uses at most travelers - 1 transfers and clears every balance', () => {
    const net = { A: 40000, B: -25000, C: 12000, D: -17000, E: -10000 }
    const transfers = settleUp(net)
    expect(transfers.length).toBeLessThanOrEqual(4)
    const after: Record<string, number> = { ...net }
    for (const t of transfers) {
      after[t.from]! += t.amount
      after[t.to]! -= t.amount
    }
    expect(Object.values(after).every((v) => v === 0)).toBe(true)
  })
  it('does not change its input', () => {
    const net = { A: 100, B: -100 }
    settleUp(net)
    expect(net).toEqual({ A: 100, B: -100 })
  })
})

describe('totals and budget (F6.4)', () => {
  const list = [
    { amount: 1000, payerId: 'A', split: [], date: '2026-12-03' },
    { amount: 2500, payerId: 'A', split: [], date: '2026-12-04' },
  ]
  it('adds up per date and overall', () => {
    expect(totalOn(list, '2026-12-03')).toBe(1000)
    expect(totalOf(list)).toBe(3500)
  })
  it('warns from 80 % and is over from 100 %', () => {
    expect(budgetLevel(79, 100).level).toBe('ok')
    expect(budgetLevel(80, 100).level).toBe('warning')
    expect(budgetLevel(100, 100).level).toBe('over')
    expect(budgetLevel(0, 0).level).toBe('ok')
  })
})
