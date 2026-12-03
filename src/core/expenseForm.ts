// Expense form: checks what the user typed and turns it into an expense (proposal F6.1, 8.1 "Wallet").
// Pure: the caller passes the id. Amounts are typed as text and parsed here.
import { EXPENSE_CATEGORIES, MAX_EXPENSE_KRW, type Expense, type ExpenseCategory, type Traveler } from '../data/tripSchema'
import { isIsoDate } from './dates'
import { equalSplit } from './settlement'
import { parseAmount } from './tripForm'

export type SplitMode = 'equal' | 'custom'

export interface ExpenseDraft {
  amount: string
  category: ExpenseCategory
  payerId: string
  participantIds: string[]
  splitMode: SplitMode
  /** Custom share per participant, as typed. */
  customShares: Record<string, string>
  date: string
  placeId: string // '' = none
  note: string
}

export type ExpenseField = 'amount' | 'payer' | 'participants' | 'shares' | 'date'
export type ExpenseError =
  | 'required' | 'invalidNumber' | 'notPositive' | 'tooLarge' | 'noPayer' | 'noParticipants' | 'sharesMismatch' | 'invalidDate'

export type ExpenseFormResult =
  | { ok: true; value: Expense }
  | { ok: false; errors: Partial<Record<ExpenseField, ExpenseError>>; /** custom shares minus amount */ difference: number | null }

export const MAX_NOTE_LENGTH = 200

/** `meId`: who uses this phone (expense sync); they are the default payer when they are in the trip. */
export function emptyExpenseDraft(travelers: readonly Traveler[], date: string, meId?: string): ExpenseDraft {
  return {
    amount: '',
    category: EXPENSE_CATEGORIES[0],
    payerId: travelers.find((t) => t.id === meId)?.id ?? travelers[0]?.id ?? '',
    participantIds: travelers.map((t) => t.id),
    splitMode: 'equal',
    customShares: {},
    date,
    placeId: '',
    note: '',
  }
}

/** Fills the form from a saved expense, for editing. Equal splits come back as "equal". */
export function draftFromExpense(e: Expense): ExpenseDraft {
  const ids = e.split.map((s) => s.travelerId)
  const isEqual = JSON.stringify(equalSplit(e.amount, ids, e.payerId)) === JSON.stringify(e.split)
  return {
    amount: String(e.amount),
    category: e.category,
    payerId: e.payerId,
    participantIds: ids,
    splitMode: isEqual ? 'equal' : 'custom',
    customShares: isEqual ? {} : Object.fromEntries(e.split.map((s) => [s.travelerId, String(s.share)])),
    date: e.date,
    placeId: e.placeId ?? '',
    note: e.note ?? '',
  }
}

function checkAmount(text: string): { amount: number; error?: ExpenseError } {
  const amount = parseAmount(text)
  if (text.trim() === '') return { amount, error: 'required' }
  if (!Number.isInteger(amount)) return { amount, error: 'invalidNumber' }
  if (amount <= 0) return { amount, error: 'notPositive' }
  if (amount > MAX_EXPENSE_KRW) return { amount, error: 'tooLarge' }
  return { amount }
}

export function validateExpenseDraft(draft: ExpenseDraft, travelers: readonly Traveler[], id: string): ExpenseFormResult {
  const errors: Partial<Record<ExpenseField, ExpenseError>> = {}
  let difference: number | null = null
  const known = new Set(travelers.map((t) => t.id))

  const { amount, error: amountError } = checkAmount(draft.amount)
  if (amountError) errors.amount = amountError
  if (!known.has(draft.payerId)) errors.payer = 'noPayer'
  // Keep the travelers' order, and ignore ids of travelers who no longer exist.
  const participants = travelers.map((t) => t.id).filter((tid) => draft.participantIds.includes(tid))
  if (participants.length === 0) errors.participants = 'noParticipants'
  if (!isIsoDate(draft.date)) errors.date = 'invalidDate'

  let split = equalSplit(Number.isInteger(amount) ? amount : 0, participants, draft.payerId)
  if (draft.splitMode === 'custom' && participants.length > 0) {
    split = participants.map((travelerId) => ({ travelerId, share: parseAmount(draft.customShares[travelerId] ?? '') }))
    if (split.some((s) => !Number.isInteger(s.share) || s.share < 0)) errors.shares = 'invalidNumber'
    else if (!amountError) {
      difference = split.reduce((sum, s) => sum + s.share, 0) - amount
      if (difference !== 0) errors.shares = 'sharesMismatch'
    }
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors, difference }
  const note = draft.note.trim().slice(0, MAX_NOTE_LENGTH)
  return {
    ok: true,
    value: {
      id,
      amount,
      payerId: draft.payerId,
      split,
      category: draft.category,
      ...(draft.placeId ? { placeId: draft.placeId } : {}),
      date: draft.date,
      ...(note ? { note } : {}),
    },
  }
}
