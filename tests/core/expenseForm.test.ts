import { describe, expect, it } from 'vitest'
import { draftFromExpense, emptyExpenseDraft, validateExpenseDraft, type ExpenseDraft } from '../../src/core/expenseForm'
import { ExpenseSchema } from '../../src/data/tripSchema'

const travelers = [{ id: 'a', name: 'Minh' }, { id: 'b', name: 'Ji-woo' }, { id: 'c', name: 'Lan' }]
const draft = (patch: Partial<ExpenseDraft> = {}): ExpenseDraft => ({ ...emptyExpenseDraft(travelers, '2026-12-03'), amount: '10,000', ...patch })
const run = (patch: Partial<ExpenseDraft> = {}) => validateExpenseDraft(draft(patch), travelers, 'e1')
const errorsOf = (patch: Partial<ExpenseDraft>) => {
  const r = run(patch)
  return r.ok ? {} : r.errors
}

describe('validateExpenseDraft', () => {
  it('builds a valid expense split equally, payer first by default', () => {
    const r = run()
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(ExpenseSchema.safeParse(r.value).success).toBe(true)
    expect(r.value.split.map((s) => s.share)).toEqual([3334, 3333, 3333])
    expect(r.value.payerId).toBe('a')
  })

  it('rejects amount 0, negative, non-integer, empty or above ₩10,000,000 (8.1)', () => {
    expect(errorsOf({ amount: '' }).amount).toBe('required')
    expect(errorsOf({ amount: '0' }).amount).toBe('notPositive')
    expect(errorsOf({ amount: '-500' }).amount).toBe('notPositive')
    expect(errorsOf({ amount: '12.5' }).amount).toBe('invalidNumber')
    expect(errorsOf({ amount: 'abc' }).amount).toBe('invalidNumber')
    expect(errorsOf({ amount: '10000001' }).amount).toBe('tooLarge')
  })

  it('needs a known payer, at least one participant and a valid date', () => {
    expect(errorsOf({ payerId: 'zzz' }).payer).toBe('noPayer')
    expect(errorsOf({ participantIds: [] }).participants).toBe('noParticipants')
    expect(errorsOf({ date: '2026-02-30' }).date).toBe('invalidDate')
  })

  it('blocks custom shares that do not add up and reports the difference (8.1)', () => {
    const r = run({ splitMode: 'custom', participantIds: ['a', 'b'], customShares: { a: '6000', b: '3000' } })
    expect(r.ok).toBe(false)
    if (r.ok) return
    expect(r.errors.shares).toBe('sharesMismatch')
    expect(r.difference).toBe(-1000)
  })

  it('accepts custom shares that add up', () => {
    const r = run({ splitMode: 'custom', participantIds: ['a', 'b'], customShares: { a: '7,000', b: '3000' } })
    expect(r.ok && r.value.split).toEqual([{ travelerId: 'a', share: 7000 }, { travelerId: 'b', share: 3000 }])
  })

  it('keeps the optional place and note only when given', () => {
    const plain = run()
    expect(plain.ok && 'placeId' in plain.value).toBe(false)
    const withExtras = run({ placeId: 'MD-001', note: '  dinner  ' })
    expect(withExtras.ok && withExtras.value).toMatchObject({ placeId: 'MD-001', note: 'dinner' })
  })
})

describe('draftFromExpense', () => {
  it('round-trips equal and custom splits', () => {
    const equal = run()
    const custom = run({ splitMode: 'custom', participantIds: ['a', 'b'], customShares: { a: '7000', b: '3000' } })
    if (!equal.ok || !custom.ok) throw new Error('setup')
    expect(draftFromExpense(equal.value).splitMode).toBe('equal')
    expect(draftFromExpense(custom.value)).toMatchObject({ splitMode: 'custom', customShares: { a: '7000', b: '3000' } })
  })
})

describe('emptyExpenseDraft payer', () => {
  it('starts with the person using this phone as payer, else the first traveler', () => {
    expect(emptyExpenseDraft(travelers, '2026-12-03', travelers[1]!.id).payerId).toBe(travelers[1]!.id)
    expect(emptyExpenseDraft(travelers, '2026-12-03', 'someone-else').payerId).toBe(travelers[0]!.id)
  })
})
