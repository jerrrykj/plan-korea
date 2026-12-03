// Insights (proposal M9: F9.1–F9.5). Pure, no React. Turns expenses, Plan B events and the
// itinerary into chart rows and short insight "sentences" (ids + numbers; the UI translates them).
import type { Place } from '../data/placeSchema'
import type { Expense, ExpenseCategory, ItineraryStop, PlanBEvent, Traveler } from '../data/tripSchema'
import { EXPENSE_CATEGORIES } from '../data/tripSchema'
import { addDays } from './dates'
import { activeStopsOfDay, toPlanItems } from './itinerary'
import { dayWeekday } from './optimizer'
import type { LatLng } from './geo'
import { optimizeOrder } from './route'
import { scheduleDay, type PlanItem } from './schedule'

export type CategoryTotals = Record<ExpenseCategory, number>

export interface DaySpending extends CategoryTotals {
  day: number
  date: string
  total: number
}

const emptyTotals = (): CategoryTotals =>
  Object.fromEntries(EXPENSE_CATEGORIES.map((c) => [c, 0])) as CategoryTotals

/** F9.1: one row per trip day (also days without spending), split by category. */
export function spendingByDay(expenses: readonly Expense[], startDate: string, totalDays: number): DaySpending[] {
  return Array.from({ length: totalDays }, (_, i) => {
    const date = addDays(startDate, i)
    const row: DaySpending = { day: i + 1, date, total: 0, ...emptyTotals() }
    for (const e of expenses) {
      if (e.date !== date) continue
      row[e.category] += e.amount
      row.total += e.amount
    }
    return row
  })
}

/** F9.1: totals per category over the whole trip. */
export function spendingByCategory(expenses: readonly Expense[]): CategoryTotals {
  const totals = emptyTotals()
  for (const e of expenses) totals[e.category] += e.amount
  return totals
}

/** F9.1 per traveler: what each person consumed (their shares) and what each paid. */
export function spendingByTraveler(expenses: readonly Expense[], travelers: readonly Traveler[]) {
  return travelers.map((t) => ({
    id: t.id,
    name: t.name,
    consumed: expenses.reduce((sum, e) => sum + (e.split.find((s) => s.travelerId === t.id)?.share ?? 0), 0),
    paid: expenses.filter((e) => e.payerId === t.id).reduce((sum, e) => sum + e.amount, 0),
  }))
}

export interface PlanBStats {
  total: number
  accepted: number
  /** 0..1, null without events. */
  acceptanceRate: number | null
  byReason: Partial<Record<PlanBEvent['reason'], number>>
}

/** F9.3: how often Plan B was used, why, and how often a suggestion was taken. */
export function planBStats(events: readonly PlanBEvent[]): PlanBStats {
  const byReason: PlanBStats['byReason'] = {}
  for (const e of events) byReason[e.reason] = (byReason[e.reason] ?? 0) + 1
  const accepted = events.filter((e) => e.chosenPlaceId !== undefined).length
  return { total: events.length, accepted, acceptanceRate: events.length > 0 ? accepted / events.length : null, byReason }
}

/** F9.2: travel minutes of a day in the current order vs. the best order (same stops). */
export function travelComparison(items: readonly PlanItem[], hotel: LatLng, weekday: number) {
  const current = scheduleDay(items, hotel, weekday).travelMinutes
  const optimized = scheduleDay(optimizeOrder(items, hotel, weekday).items, hotel, weekday).travelMinutes
  return { current, optimized: Math.min(current, optimized) }
}

export interface DayTravel {
  day: number
  current: number
  optimized: number
}

/** F9.2 for the whole trip: days with at least one active stop, current vs. best order. */
export function travelByDay(
  stops: readonly ItineraryStop[],
  places: readonly Place[],
  hotel: LatLng,
  startDate: string,
  totalDays: number,
): DayTravel[] {
  const byId = new Map(places.map((p) => [p.id, p]))
  return Array.from({ length: totalDays }, (_, i) => i + 1).flatMap((day) => {
    const items = toPlanItems(activeStopsOfDay(stops, day), byId)
    return items.length > 0 ? [{ day, ...travelComparison(items, hotel, dayWeekday(startDate, day)) }] : []
  })
}

export type Insight =
  | { id: 'overBudgetDay'; day: number; percent: number; category: ExpenseCategory }
  | { id: 'topCategory'; category: ExpenseCategory; percent: number }
  | { id: 'tripBudget'; percent: number }
  | { id: 'topPayer'; name: string; amount: number }
  | { id: 'planB'; total: number; accepted: number }
  | { id: 'travelSaving'; day: number; minutes: number }

export interface InsightInput {
  days: readonly DaySpending[]
  groupDailyBudget: number
  travelers: readonly Traveler[]
  expenses: readonly Expense[]
  planB: PlanBStats
  /** Per trip day, current vs. optimized travel minutes (omit days without stops). */
  travel: readonly DayTravel[]
}

/** Minutes of saving worth mentioning (smaller gaps are noise in the estimate). */
export const MIN_SAVING_MINUTES = 10

function topCategoryOf(totals: CategoryTotals): ExpenseCategory {
  return EXPENSE_CATEGORIES.reduce((best, c) => (totals[c] > totals[best] ? c : best), EXPENSE_CATEGORIES[0])
}

/** F9.5: up to 5 short insights, most useful first. Empty when there is no data. */
export function insightSentences(input: InsightInput): Insight[] {
  const out: Insight[] = []
  const total = input.days.reduce((sum, d) => sum + d.total, 0)

  // Worst over-budget day, with the category that cost the most that day.
  const over = input.days
    .filter((d) => input.groupDailyBudget > 0 && d.total > input.groupDailyBudget)
    .sort((a, b) => b.total - a.total)[0]
  if (over) {
    const percent = Math.round(((over.total - input.groupDailyBudget) / input.groupDailyBudget) * 100)
    out.push({ id: 'overBudgetDay', day: over.day, percent, category: topCategoryOf(over) })
  }

  if (total > 0) {
    const totals = spendingByCategory(input.expenses)
    const category = topCategoryOf(totals)
    out.push({ id: 'topCategory', category, percent: Math.round((totals[category] / total) * 100) })
    const budget = input.groupDailyBudget * input.days.length
    if (budget > 0) out.push({ id: 'tripBudget', percent: Math.round((total / budget) * 100) })
    const payer = spendingByTraveler(input.expenses, input.travelers).sort((a, b) => b.paid - a.paid)[0]
    if (payer && payer.paid > 0) out.push({ id: 'topPayer', name: payer.name, amount: payer.paid })
  }

  if (input.planB.total > 0) out.push({ id: 'planB', total: input.planB.total, accepted: input.planB.accepted })

  const saving = input.travel
    .map((t) => ({ day: t.day, minutes: t.current - t.optimized }))
    .filter((t) => t.minutes >= MIN_SAVING_MINUTES)
    .sort((a, b) => b.minutes - a.minutes)[0]
  if (saving) out.push({ id: 'travelSaving', ...saving })

  return out.slice(0, 5)
}
