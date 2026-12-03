// Join links and "Send my expenses" codes (expense sync between phones).
import { compressToEncodedURIComponent } from 'lz-string'
import { describe, expect, it } from 'vitest'
import { decodeExpenses, encodeExpenses, expensesUrl, groupKeyOf, joinedTrip, joinUrl } from '../../src/data/expenseSync'
import { decodeTrip } from '../../src/data/shareTrip'
import type { Expense, Trip } from '../../src/data/tripSchema'

const trip: Trip = {
  id: 'trip-1', name: 'Seoul', city: 'Seoul', startDate: '2026-12-02', endDate: '2026-12-05',
  travelers: [{ id: 'u-an', name: 'An' }, { id: 'u-binh', name: 'Binh' }],
  dailyBudgetPerPerson: 100000, homeCurrency: 'VND', status: 'ACTIVE', createdAt: '2026-12-01T00:00:00.000Z',
  expenses: [], sync: { groupKey: 'trip-1', meId: 'u-binh' },
}
const exp: Expense = {
  id: 'a1b2c3d4-0000-4000-8000-000000000001', amount: 21000, payerId: 'u-binh', category: 'food', date: '2026-12-03',
  split: [{ travelerId: 'u-an', share: 10500 }, { travelerId: 'u-binh', share: 10500 }], note: 'Lunch, noodles',
  updatedAt: '2026-12-03T05:00:00.000Z',
}

describe('join link', () => {
  it('shares the trip without expenses or sync settings, marked as a join link', () => {
    const url = joinUrl('https://x.io/app/#/wallet', { ...trip, expenses: [exp] })
    expect(url).toMatch(/^https:\/\/x\.io\/app\/#\/share\?d=.+&join=1$/)
    const decoded = decodeTrip(new URLSearchParams(url.split('?')[1]).get('d')!)
    expect(decoded.ok && decoded.trip.id).toBe('trip-1')
    expect(decoded.ok && decoded.trip.expenses).toBeUndefined()
    expect(decoded.ok && decoded.trip.sync).toBeUndefined()
  })

  it('uses the group key as id when the trip itself was joined', () => {
    const member: Trip = { ...trip, id: 'copy', sync: { groupKey: 'trip-1' } }
    const decoded = decodeTrip(new URLSearchParams(joinUrl('https://x.io/', member).split('?')[1]).get('d')!)
    expect(decoded.ok && decoded.trip.id).toBe('trip-1')
  })

  it('saves a joined trip with an empty wallet and the group key', () => {
    const joined = joinedTrip(trip)
    expect(joined.expenses).toEqual([])
    expect(groupKeyOf(joined)).toBe('trip-1')
    expect(joined.sync?.meId).toBeUndefined()
  })
})

describe('expense codes', () => {
  it('round-trips expenses with ids, positions and the sender', () => {
    const r = decodeExpenses(encodeExpenses(trip, [exp]))
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r).toMatchObject({ groupKey: 'trip-1', senderName: 'Binh' })
    expect(r.senderTravelers).toEqual([{ id: '0', name: 'An' }, { id: '1', name: 'Binh' }])
    expect(r.expenses[0]).toEqual({ ...exp, payerId: '1', split: [{ travelerId: '0', share: 10500 }, { travelerId: '1', share: 10500 }] })
  })

  it('builds a link to the receive page', () => {
    expect(expensesUrl('https://x.io/app/#/wallet/sync', 'abc')).toBe('https://x.io/app/#/expenses?d=abc')
  })

  it('rejects broken, newer and invalid codes', () => {
    expect(decodeExpenses('nonsense%%')).toEqual({ ok: false, error: 'corrupt' })
    const code = (o: unknown) => compressToEncodedURIComponent(JSON.stringify(o))
    expect(decodeExpenses(code({ v: 99 }))).toEqual({ ok: false, error: 'newerVersion' })
    const base = { v: 1, k: 'trip-1', f: 0, t: ['An'] }
    expect(decodeExpenses(code({ ...base, e: [['x', 100, 0, 'food', '2026-12-03', [[0, 99]], '', '', '']] }))).toEqual({ ok: false, error: 'invalidData' }) // shares != amount
    expect(decodeExpenses(code({ ...base, e: [['x', 100, 0, 'spaceship', '2026-12-03', [[0, 100]], '', '', '']] }))).toEqual({ ok: false, error: 'invalidData' })
    expect(decodeExpenses(code({ ...base, f: 3, e: [] }))).toEqual({ ok: false, error: 'invalidData' })
  })

  it('fits about 20 expenses in a QR-sized link', () => {
    const many = Array.from({ length: 20 }, (_, i) => ({ ...exp, id: crypto.randomUUID(), amount: 1000 * (i + 1), split: [{ travelerId: 'u-an', share: 1000 * (i + 1) }] }))
    expect(expensesUrl('https://jerrrykj.github.io/plan-korea/', encodeExpenses(trip, many)).length).toBeLessThan(2000)
  })
})
