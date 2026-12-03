// Group wallet math (proposal M6: F6.1, F6.2, 8.1 "Wallet"). Pure, no React. All amounts are integer KRW.

export interface Share {
  travelerId: string
  share: number
}

export interface ExpenseLike {
  amount: number
  payerId: string
  split: readonly Share[]
}

/** A payment that settles debts. Derived, never stored. */
export interface Transfer {
  from: string
  to: string
  amount: number
}

/**
 * Equal split in whole won. The remainder goes to the payer when the payer takes part,
 * otherwise to the first participant, so the shares always add up to the amount exactly.
 * Example: ₩10,000 / 3 with payer A -> A 3,334, B 3,333, C 3,333.
 */
export function equalSplit(amount: number, participantIds: readonly string[], payerId: string): Share[] {
  if (participantIds.length === 0) return []
  const base = Math.floor(amount / participantIds.length)
  const remainder = amount - base * participantIds.length
  const extraTo = participantIds.includes(payerId) ? payerId : participantIds[0]
  return participantIds.map((travelerId) => ({ travelerId, share: base + (travelerId === extraTo ? remainder : 0) }))
}

/**
 * Net balance per traveler: paid minus owed. Positive = should get money back, negative = owes.
 * Every traveler in `travelerIds` appears, even with 0. The balances always add up to 0.
 */
export function balances(expenses: readonly ExpenseLike[], travelerIds: readonly string[]): Record<string, number> {
  const net: Record<string, number> = Object.fromEntries(travelerIds.map((id) => [id, 0]))
  for (const e of expenses) {
    net[e.payerId] = (net[e.payerId] ?? 0) + e.amount
    for (const s of e.split) net[s.travelerId] = (net[s.travelerId] ?? 0) - s.share
  }
  return net
}

/**
 * F6.2 "Settle up": repeatedly match the largest creditor with the largest debtor.
 * Gives at most (travelers - 1) transfers. Ties are broken by id so the result is stable.
 */
export function settleUp(net: Readonly<Record<string, number>>): Transfer[] {
  const people = Object.entries(net).map(([id, amount]) => ({ id, amount }))
  const transfers: Transfer[] = []
  const pick = (sign: 1 | -1) =>
    people
      .filter((p) => sign * p.amount > 0)
      .sort((a, b) => sign * (b.amount - a.amount) || a.id.localeCompare(b.id))[0]

  for (;;) {
    const creditor = pick(1)
    const debtor = pick(-1)
    if (!creditor || !debtor) return transfers
    const amount = Math.min(creditor.amount, -debtor.amount)
    transfers.push({ from: debtor.id, to: creditor.id, amount })
    creditor.amount -= amount
    debtor.amount += amount
  }
}

/** Total of all expenses on one date. */
export function totalOn(expenses: readonly (ExpenseLike & { date: string })[], date: string): number {
  return expenses.filter((e) => e.date === date).reduce((sum, e) => sum + e.amount, 0)
}

/** Total of all expenses. */
export function totalOf(expenses: readonly ExpenseLike[]): number {
  return expenses.reduce((sum, e) => sum + e.amount, 0)
}

export type BudgetLevel = 'ok' | 'warning' | 'over'

/** F6.4: warning from 80 %, over from 100 %. A budget of 0 means any spending is over. */
export function budgetLevel(spent: number, budget: number): { ratio: number; level: BudgetLevel } {
  const ratio = budget > 0 ? spent / budget : spent > 0 ? Infinity : 0
  return { ratio, level: ratio >= 1 ? 'over' : ratio >= 0.8 ? 'warning' : 'ok' }
}
