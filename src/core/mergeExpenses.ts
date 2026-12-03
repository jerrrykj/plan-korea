// Expense sync between phones without a server: each member sends their new expenses as a link/QR code,
// the treasurer's phone merges them here. Pure functions, no React.
//
// Travelers have different ids on each phone, so a received expense names people by their position in the
// sender's traveler list. A position maps to the local traveler at the same position, but only when the
// names match too; otherwise the expense is rejected as "unknown traveler" instead of being booked to the
// wrong person.
import type { Expense, Traveler } from '../data/tripSchema'

export type RejectReason = 'unknownTraveler'

export interface MergeResult {
  /** The merged list: local expenses (some replaced by newer versions) followed by the new ones. */
  expenses: Expense[]
  added: number
  /** Same id, different content, received version is newer. */
  updated: number
  /** Same id and same content (already merged before), or repeated inside the code. */
  duplicates: number
  /** Same id, different content, local version is newer or equally new: the local one is kept. */
  keptLocal: number
  rejected: { id: string; reason: RejectReason }[]
}

const sameName = (a: string, b: string) => a.trim().toLocaleLowerCase() === b.trim().toLocaleLowerCase()

/** Maps sender traveler ids to local ids (same position + same name); null when someone is unknown here. */
function toLocal(expense: Expense, senderTravelers: readonly Traveler[], localTravelers: readonly Traveler[]): Expense | null {
  const map = (senderId: string): string | null => {
    const index = senderTravelers.findIndex((t) => t.id === senderId)
    const local = index >= 0 ? localTravelers[index] : undefined
    return local && sameName(local.name, senderTravelers[index]!.name) ? local.id : null
  }
  const payerId = map(expense.payerId)
  const split = expense.split.map((s) => ({ ...s, travelerId: map(s.travelerId) }))
  if (payerId === null || split.some((s) => s.travelerId === null)) return null
  return { ...expense, payerId, split: split as Expense['split'] }
}

/** Content without updatedAt, with the split in a fixed order, for "is this the same expense?". */
function contentKey(e: Expense): string {
  const { updatedAt: _ignored, ...rest } = e
  void _ignored
  const split = [...rest.split].sort((a, b) => a.travelerId.localeCompare(b.travelerId))
  return JSON.stringify({ ...rest, split, placeId: rest.placeId ?? null, note: rest.note ?? null })
}

/** Merges received expenses into the local list. Never changes or removes a local expense that was not received. */
export function mergeExpenses(
  local: readonly Expense[],
  incoming: readonly Expense[],
  senderTravelers: readonly Traveler[],
  localTravelers: readonly Traveler[],
): MergeResult {
  const byId = new Map(local.map((e) => [e.id, e]))
  const order = local.map((e) => e.id)
  const seen = new Set<string>()
  const result: Omit<MergeResult, 'expenses'> = { added: 0, updated: 0, duplicates: 0, keptLocal: 0, rejected: [] }

  for (const received of incoming) {
    if (seen.has(received.id)) {
      result.duplicates++
      continue
    }
    seen.add(received.id)
    const mapped = toLocal(received, senderTravelers, localTravelers)
    if (!mapped) {
      result.rejected.push({ id: received.id, reason: 'unknownTraveler' })
      continue
    }
    const existing = byId.get(mapped.id)
    if (!existing) {
      byId.set(mapped.id, mapped)
      order.push(mapped.id)
      result.added++
    } else if (contentKey(existing) === contentKey(mapped)) {
      result.duplicates++
    } else if ((mapped.updatedAt ?? '') > (existing.updatedAt ?? '')) {
      byId.set(mapped.id, mapped)
      result.updated++
    } else {
      result.keptLocal++
    }
  }
  return { ...result, expenses: order.map((id) => byId.get(id)!) }
}

/** Expenses to send: changed after the last send (all of them before the first send or when `all`). */
export function unsentExpenses(expenses: readonly Expense[], lastSentAt: string | undefined, all = false): Expense[] {
  if (all || !lastSentAt) return [...expenses]
  return expenses.filter((e) => (e.updatedAt ?? '') > lastSentAt)
}
