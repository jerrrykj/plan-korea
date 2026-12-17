// Meal insertion (proposal F4.5). Pure, no React.
// If a day has no meal stop in the lunch (11:30–13:30) or dinner (18:00–20:00) window, pick the best
// open restaurant near the point of the route where the window falls, using the M3 weights.
// Restaurants with unknown hours are a fallback; a food market or a 3-hour visit in the window already is a meal.
import type { Place } from '../data/placeSchema'
import { haversineMeters, type LatLng } from './geo'
import { isOpenAt, minutesUntilClose } from './hours'
import { DEFAULT_WEIGHTS } from './recommender'
import { DINNER_WINDOW, LUNCH_WINDOW, scheduleDay, type PlanItem } from './schedule'
import { tasteScore, type TasteWeights } from './taste'

/** Restaurants farther off the route than this (extra meters) are not used as meals. */
export const MAX_MEAL_DETOUR_M = 2000
/**
 * A restaurant with unknown hours (most public data) is used only when no restaurant with known,
 * open hours fits: this penalty is larger than any other difference in the score.
 */
export const UNKNOWN_HOURS_PENALTY = 100

const FOOD_MARKET = /market|food street|시장|먹자골목|먹거리/i
const NOT_FOOD = /mall|department|outlet|electronic|fashion|clothing|book|몰|백화점|아울렛|전자|의류|서점/i

/**
 * A visit this long (a theme park, a full palace tour) that overlaps a meal window includes the meal:
 * people eat inside, so no restaurant is added that would end up hours after the window.
 */
export const LONG_VISIT_MINUTES = 180

/** A traditional or food market: eating there counts as the meal (Gwangjang, Tongin, Noryangjin). */
export function isFoodMarket(place: Pick<Place, 'nameEn' | 'nameKo' | 'category'>): boolean {
  if (place.category === 'restaurant') return false
  const name = `${place.nameEn} ${place.nameKo}`
  return FOOD_MARKET.test(name) && !NOT_FOOD.test(name)
}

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
    // Known hours: must be open for a full visit. Unknown hours: allowed, but only as a fallback.
    const open = isOpenAt(place.hours, ctx.weekday, window.start)
    if (open === false) continue
    const left = minutesUntilClose(place.hours, ctx.weekday, window.start)
    if (open && left !== null && left < place.visitMinutes) continue
    const detour = haversineMeters(prev, place) + haversineMeters(place, next) - direct
    if (detour > MAX_MEAL_DETOUR_M) continue
    const overBudget =
      ctx.budgetPerPerson !== null && place.pricePerPerson !== undefined && place.pricePerPerson.min > ctx.budgetPerPerson
    const score =
      DEFAULT_WEIGHTS.taste * tasteScore(place, ctx.taste) -
      DEFAULT_WEIGHTS.distance * (detour / MAX_MEAL_DETOUR_M) -
      DEFAULT_WEIGHTS.overBudget * (overBudget ? 1 : 0) -
      (open === null ? UNKNOWN_HOURS_PENALTY : 0)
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
    // A food market visited during the window is the meal; so is a meal stop (F4.5).
    const hasMeal = day.visits.some(
      (v) =>
        (v.item.isMeal || isFoodMarket(v.item.place) || v.leave - v.start >= LONG_VISIT_MINUTES) &&
        v.start <= window.end &&
        v.leave >= window.start,
    )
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
