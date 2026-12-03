// Merging expenses received from another phone (expense sync, no server).
import { describe, expect, it } from 'vitest'
import { mergeExpenses, unsentExpenses } from '../../src/core/mergeExpenses'
import type { Expense, Traveler } from '../../src/data/tripSchema'

// The treasurer's phone and a member's phone know the same people under different ids.
const local: Traveler[] = [{ id: 'uuid-an', name: 'An' }, { id: 'uuid-binh', name: 'Binh' }]
const sender: Traveler[] = [{ id: '0', name: 'An' }, { id: '1', name: 'Binh' }]

const expense = (id: string, over: Partial<Expense> = {}): Expense => ({
  id, amount: 20000, payerId: '1', category: 'food', date: '2026-12-03',
  split: [{ travelerId: '0', share: 10000 }, { travelerId: '1', share: 10000 }],
  updatedAt: '2026-12-03T10:00:00.000Z', ...over,
})
const localExpense = (id: string, over: Partial<Expense> = {}): Expense => ({
  ...expense(id), payerId: 'uuid-binh',
  split: [{ travelerId: 'uuid-an', share: 10000 }, { travelerId: 'uuid-binh', share: 10000 }], ...over,
})

describe('mergeExpenses', () => {
  it('adds new expenses and maps people to the local ids', () => {
    const r = mergeExpenses([], [expense('x1')], sender, local)
    expect(r.added).toBe(1)
    expect(r.expenses[0]).toEqual(localExpense('x1'))
  })

  it('skips an expense merged before (same id, same content), also when scanned twice', () => {
    const once = mergeExpenses([], [expense('x1')], sender, local)
    const twice = mergeExpenses(once.expenses, [expense('x1')], sender, local)
    expect(twice).toMatchObject({ added: 0, duplicates: 1 })
    expect(twice.expenses).toHaveLength(1)
  })

  it('counts an id repeated inside one code once', () => {
    expect(mergeExpenses([], [expense('x1'), expense('x1')], sender, local)).toMatchObject({ added: 1, duplicates: 1 })
  })

  it('treats a different updatedAt alone as the same expense', () => {
    const r = mergeExpenses([localExpense('x1')], [expense('x1', { updatedAt: '2026-12-04T00:00:00.000Z' })], sender, local)
    expect(r.duplicates).toBe(1)
  })

  it('replaces an edited expense when the received version is newer', () => {
    const edited = expense('x1', { amount: 30000, split: [{ travelerId: '0', share: 15000 }, { travelerId: '1', share: 15000 }], updatedAt: '2026-12-03T12:00:00.000Z' })
    const r = mergeExpenses([localExpense('x1'), localExpense('mine')], [edited], sender, local)
    expect(r).toMatchObject({ updated: 1, added: 0 })
    expect(r.expenses.map((e) => [e.id, e.amount])).toEqual([['x1', 30000], ['mine', 20000]])
  })

  it('keeps the local version when it is newer than the received edit', () => {
    const localNewer = localExpense('x1', { note: 'fixed by treasurer', updatedAt: '2026-12-03T15:00:00.000Z' })
    const r = mergeExpenses([localNewer], [expense('x1', { note: 'old' })], sender, local)
    expect(r.keptLocal).toBe(1)
    expect(r.expenses[0]!.note).toBe('fixed by treasurer')
  })

  it('rejects an expense with a person this phone does not know (stranger)', () => {
    const withStranger = [...sender, { id: '2', name: 'Chi' }]
    const r = mergeExpenses([], [expense('x1', { payerId: '2', split: [{ travelerId: '2', share: 20000 }] }), expense('x2')], withStranger, local)
    expect(r.rejected).toEqual([{ id: 'x1', reason: 'unknownTraveler' }])
    expect(r.added).toBe(1)
  })

  it('rejects when the same position has another name (lists do not match)', () => {
    const renamed = [{ id: '0', name: 'Anh' }, { id: '1', name: 'Binh' }]
    expect(mergeExpenses([], [expense('x1')], renamed, local).rejected).toHaveLength(1)
    // Case and spaces do not matter.
    expect(mergeExpenses([], [expense('x1')], [{ id: '0', name: ' an ' }, { id: '1', name: 'BINH' }], local).added).toBe(1)
  })

  it('never removes local expenses that were not received', () => {
    const r = mergeExpenses([localExpense('a'), localExpense('b')], [], sender, local)
    expect(r.expenses.map((e) => e.id)).toEqual(['a', 'b'])
  })
})

describe('unsentExpenses', () => {
  const list = [expense('old', { updatedAt: '2026-12-02T09:00:00.000Z' }), expense('new', { updatedAt: '2026-12-03T09:00:00.000Z' }), expense('legacy', { updatedAt: undefined })]

  it('sends everything before the first send', () => {
    expect(unsentExpenses(list, undefined)).toHaveLength(3)
  })

  it('sends only expenses changed after the last send, or all when asked', () => {
    expect(unsentExpenses(list, '2026-12-02T12:00:00.000Z').map((e) => e.id)).toEqual(['new'])
    expect(unsentExpenses(list, '2026-12-02T12:00:00.000Z', true)).toHaveLength(3)
  })
})
