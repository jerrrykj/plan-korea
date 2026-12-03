// Meal insertion (proposal F4.5). Pure, no React.
// If a day has no meal stop in the lunch (11:30–13:30) or dinner (18:00–20:00) window, pick the best
// open restaurant near the point of the route where the window falls, using the M3 weights.
import type { Place } from '../data/placeSchema'
import { haversineMeters, type LatLng } from './geo'
import { minutesUntilClose } from './hours'
import { DEFAULT_WEIGHTS } from './recommender'
import { DINNER_WINDOW, LUNCH_WINDOW, scheduleDay, type PlanItem } from './schedule'
import { tasteScore, type TasteWeights } from './taste'

/** Restaurants farther off the route than this (extra meters) are not used as meals. */
export const MAX_MEAL_DETOUR_M = 2000

export interface MealContext {
  hotel: LatLng
  weekday: number
  startMinutes?: number
  restaurants: readonly Place[]
  /** Places already used anywhere in the trip. */
  excludeIds: ReadonlySet<string>
  taste: TasteWeights
  budgetPerPerson: number | null
}

type Window = { start: number; end: number }

const isRestaurant = (p: Place) => p.category === 'restaurant'

/** Best restaurant between `prev` and `next`, open for a full visit from the window start. */
function pickRestaurant(prev: LatLng, next: LatLng, window: Window, ctx: MealContext, taken: ReadonlySet<string>) {
  const direct = haversineMeters(prev, next)
  let best: { place: Place; score: number } | null = null
  for (const place of ctx.restaurants) {
    if (!isRestaurant(place) || ctx.excludeIds.has(place.id) || taken.has(place.id)) continue
    const left = minutesUntilClose(place.hours, ctx.weekday, window.start)
    if (left === null || left < place.visitMinutes) continue
    const detour = haversineMeters(prev, place) + haversineMeters(place, next) - direct
    if (detour > MAX_MEAL_DETOUR_M) continue
    const overBudget =
      ctx.budgetPerPerson !== null && place.pricePerPerson !== undefined && place.pricePerPerson.min > ctx.budgetPerPerson
    const score =
      DEFAULT_WEIGHTS.taste * tasteScore(place, ctx.taste) -
      DEFAULT_WEIGHTS.distance * (detour / MAX_MEAL_DETOUR_M) -
      DEFAULT_WEIGHTS.overBudget * (overBudget ? 1 : 0)
    if (!best || score > best.score) best = { place, score }
  }
  return best?.place ?? null
}

/**
 * Returns the day's items with a lunch and/or dinner stop added where missing, placed at the
 * position where the window falls. The caller re-optimizes the order afterwards.
 * Dinner is only added when the day still runs at 17:00.
 */
export function insertMeals<T extends PlanItem>(items: readonly T[], ctx: MealContext, makeItem: (place: Place) => T): T[] {
  if (items.length === 0) return []
  let result = [...items]
  const taken = new Set<string>()

  for (const window of [LUNCH_WINDOW, DINNER_WINDOW]) {
    const day = scheduleDay(result, ctx.hotel, ctx.weekday, ctx.startMinutes)
    const hasMeal = day.visits.some((v) => v.item.isMeal && v.start >= window.start && v.start <= window.end)
    const lastLeave = day.visits[day.visits.length - 1]!.leave
    if (hasMeal || (window === DINNER_WINDOW && lastLeave < window.start - 60)) continue

    // Insert before the first stop we would reach after the window opens.
    let index = day.visits.findIndex((v) => v.arrive >= window.start)
    if (index === -1) index = result.length
    const prev = index === 0 ? ctx.hotel : result[index - 1]!.place
    const next = index === result.length ? ctx.hotel : result[index]!.place
    const place = pickRestaurant(prev, next, window, ctx, taken)
    if (!place) continue
    taken.add(place.id)
    result = [...result.slice(0, index), makeItem(place), ...result.slice(index)]
  }
  return result
}
