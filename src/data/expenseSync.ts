// Links for expense sync between phones (no server, no account):
// - "Join trip": the share link of F10.3 (src/data/shareTrip.ts) without expenses, plus "&join=1".
//   The trip id in it is the group key, the same on every phone.
// - "Send my expenses": #/expenses?d=... with the sender's new expenses, packed and lz-string compressed.
//   People are written as positions in the sender's traveler list, with the names for checking
//   (see src/core/mergeExpenses.ts). Everything is checked with zod before it is used.
import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string'
import { z } from 'zod'
import { encodeTrip, shareUrl } from './shareTrip'
import { EXPENSE_CATEGORIES, ExpenseSchema, TravelerSchema, type Expense, type Traveler, type Trip } from './tripSchema'

export const EXPENSE_SYNC_VERSION = 1
export const EXPENSES_PATH = '/expenses'
export const JOIN_PARAM = 'join'

/** The group key of a trip: set when the trip was joined, else the trip's own id (organizer). */
export const groupKeyOf = (trip: Trip): string => trip.sync?.groupKey ?? trip.id

/** Join link: the trip and its plan, without expenses or anything private. */
export function joinUrl(pageUrl: string, trip: Trip): string {
  const shell: Trip = { ...trip, id: groupKeyOf(trip) }
  delete shell.expenses
  return `${shareUrl(pageUrl, encodeTrip(shell))}&${JOIN_PARAM}=1`
}

/** The trip to save on a member's phone after opening a Join link. */
export function joinedTrip(received: Trip): Trip {
  return { ...received, expenses: [], sync: { groupKey: received.id } }
}

// Expense: [id, amount, payer, category, date, [[traveler, share], ...], placeId or '', note or '', updatedAt or '']
// where payer and traveler are positions in `t`.
const PackedExpense = z.tuple([
  // Positions are not limited to the list: an unknown one is rejected per expense by mergeExpenses.
  z.string().min(1), z.number(), z.number().int(), z.enum(EXPENSE_CATEGORIES), z.string(),
  z.array(z.tuple([z.number().int(), z.number()])), z.string(), z.string(), z.string(),
])

const PayloadSchema = z.object({
  v: z.number(),
  /** Group key. */
  k: z.string().min(1),
  /** Sender: position in `t`. */
  f: z.number().int().min(0),
  /** Sender's traveler names, in order. */
  t: z.array(z.string().min(1)).min(1),
  e: z.array(PackedExpense),
})

export function encodeExpenses(trip: Trip, expenses: readonly Expense[]): string {
  const index = new Map(trip.travelers.map((tr, i) => [tr.id, i]))
  const position = (id: string) => index.get(id) ?? -1
  const payload: z.infer<typeof PayloadSchema> = {
    v: EXPENSE_SYNC_VERSION,
    k: groupKeyOf(trip),
    f: Math.max(0, position(trip.sync?.meId ?? '')),
    t: trip.travelers.map((tr) => tr.name),
    e: expenses.map((e) => [
      e.id, e.amount, position(e.payerId), e.category, e.date,
      e.split.map((s): [number, number] => [position(s.travelerId), s.share]), e.placeId ?? '', e.note ?? '', e.updatedAt ?? '',
    ]),
  }
  return compressToEncodedURIComponent(JSON.stringify(payload))
}

export function expensesUrl(pageUrl: string, code: string): string {
  return `${pageUrl.split('#')[0]}#${EXPENSES_PATH}?d=${code}`
}

export type ExpenseCodeError = 'corrupt' | 'newerVersion' | 'invalidData'
export interface ReceivedExpenses {
  groupKey: string
  senderName: string
  /** Sender's travelers with their positions as ids ("0", "1", ...), as used in `expenses`. */
  senderTravelers: Traveler[]
  expenses: Expense[]
}
export type ExpenseCodeResult = ({ ok: true } & ReceivedExpenses) | { ok: false; error: ExpenseCodeError }

export function decodeExpenses(code: string): ExpenseCodeResult {
  let raw: unknown
  try {
    const json = decompressFromEncodedURIComponent(code)
    if (!json) return { ok: false, error: 'corrupt' }
    raw = JSON.parse(json)
  } catch {
    return { ok: false, error: 'corrupt' }
  }
  const version = (raw as { v?: unknown } | null)?.v
  if (typeof version === 'number' && version > EXPENSE_SYNC_VERSION) return { ok: false, error: 'newerVersion' }
  const payload = PayloadSchema.safeParse(raw)
  if (!payload.success || payload.data.v !== EXPENSE_SYNC_VERSION || payload.data.f >= payload.data.t.length) {
    return { ok: false, error: 'invalidData' }
  }
  const { k, f, t, e } = payload.data
  const senderTravelers = z.array(TravelerSchema).parse(t.map((name, i) => ({ id: String(i), name })))
  const expenses = z.array(ExpenseSchema).safeParse(
    e.map(([id, amount, payer, category, date, split, placeId, note, updatedAt]) => ({
      id, amount, payerId: String(payer), category, date,
      split: split.map(([traveler, share]) => ({ travelerId: String(traveler), share })),
      ...(placeId ? { placeId } : {}),
      ...(note ? { note } : {}),
      ...(updatedAt ? { updatedAt } : {}),
    })),
  )
  if (!expenses.success) return { ok: false, error: 'invalidData' }
  return { ok: true, groupKey: k, senderName: t[f]!, senderTravelers, expenses: expenses.data }
}
