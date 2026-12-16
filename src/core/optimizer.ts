// Auto-plan for a whole trip (proposal M4: F4.2–F4.6, 8.1 "Optimizer"). Pure, no React.
// 1. Keep what cannot move: past days, visited/skipped/replaced stops.
// 2. Cluster the movable places into the remaining days (k-means), choosing which cluster goes on
//    which day so that as few places as possible are closed on their weekday.
// 3. Order each day from the hotel, add missing meals, order again.
import type { Place } from '../data/placeSchema'
import type { ItineraryStop } from '../data/tripSchema'
import { balanceDays } from './balanceDays'
import { addDays, weekdayOf } from './dates'
import type { LatLng } from './geo'
import { isClosedAllDay } from './hours'
import { activeStopsOfDay, toPlanItem } from './itinerary'
import { DEFAULT_MAX_PER_DAY, kMeans } from './kmeans'
import { insertMeals } from './meals'
import { optimizeOrder } from './route'
import { endsLate, scheduleDay, type PlanItem } from './schedule'
import type { TasteWeights } from './taste'

export interface AutoPlanInput {
  stops: readonly ItineraryStop[]
  places: readonly Place[]
  hotel: LatLng
  startDate: string
  totalDays: number
  /** First day that may change (today's day during the trip, else 1). */
  fromDay: number
  taste: TasteWeights
  budgetPerPerson: number | null
  newId: () => string
  /** Most stops (without meals) on one day, e.g. the pace chosen in "Plan from my wishes". */
  maxPerDay?: number
}

export interface DayPlanInfo {
  day: number
  travelMinutes: number
  approximate: boolean
  /** Places closed all day on this weekday (infeasible, 8.1 "Hours"). */
  closedPlaceIds: string[]
  mealsAdded: number
  /** Still runs after 21:00 with meals (no other day had room). */
  endsLate: boolean
}

export interface AutoPlanResult {
  stops: ItineraryStop[]
  days: DayPlanInfo[]
  /** Travel minutes of the user's order vs. the optimized order (both without new meals). */
  beforeMinutes: number
  afterMinutes: number
  savedMinutes: number
}

interface Item extends PlanItem {
  stop: ItineraryStop | null // null = new meal stop
}

export const dayWeekday = (startDate: string, day: number) => weekdayOf(addDays(startDate, day - 1))

const toItem = (stop: ItineraryStop | null, place: Place): Item =>
  stop ? toPlanItem(stop, place) : { stop, place, isMeal: true }

const permutations = (n: number): number[][] =>
  n <= 1 ? [[0].slice(0, n)] : permutations(n - 1).flatMap((p) => Array.from({ length: n }, (_, i) => [...p.slice(0, i), n - 1, ...p.slice(i)]))

/** Which cluster goes on which day: fewest weekday closures, tried exhaustively for up to 7 days. */
function assignClustersToDays(clusters: Place[][], days: number[], startDate: string): Place[][] {
  const closures = (cluster: Place[], day: number) =>
    cluster.filter((p) => isClosedAllDay(p.hours, dayWeekday(startDate, day))).length
  if (days.length > 7) return clusters
  let best = { perm: clusters.map((_, i) => i), cost: Infinity }
  for (const perm of permutations(days.length)) {
    const cost = perm.reduce((sum, c, d) => sum + closures(clusters[c] ?? [], days[d]!), 0)
    if (cost < best.cost) best = { perm, cost }
  }
  return best.perm.map((c) => clusters[c] ?? [])
}

export function autoPlan(input: AutoPlanInput): AutoPlanResult {
  const { stops, hotel, startDate, totalDays, fromDay } = input
  const byId = new Map(input.places.map((p) => [p.id, p]))
  const days = Array.from({ length: Math.max(0, totalDays - fromDay + 1) }, (_, i) => fromDay + i)

  if (days.length === 0) return { stops: [...stops], days: [], beforeMinutes: 0, afterMinutes: 0, savedMinutes: 0 }

  const changeable = (s: ItineraryStop) => s.day >= fromDay && s.status === 'PLANNED'
  const kept = stops.filter((s) => !changeable(s))
  // Old auto meals are dropped and chosen again; unknown place ids are kept untouched.
  const movable = stops.filter((s) => changeable(s) && !s.isMeal && byId.has(s.placeId))
  const orphans = stops.filter((s) => changeable(s) && !byId.has(s.placeId))

  const beforeMinutes = days.reduce((sum, day) => {
    const items = activeStopsOfDay(stops, day).filter((s) => changeable(s) && !s.isMeal).flatMap((s) => (byId.has(s.placeId) ? [toItem(s, byId.get(s.placeId)!)] : []))
    return sum + scheduleDay(items, hotel, dayWeekday(startDate, day)).travelMinutes
  }, 0)

  // Locked stops stay on their day; the rest are clustered.
  const free = movable.filter((s) => !s.locked)
  const labels = kMeans(free.map((s) => byId.get(s.placeId)!), days.length, input.maxPerDay ?? DEFAULT_MAX_PER_DAY)
  const clusters: Place[][] = days.map((_, c) => free.filter((_, i) => labels[i] === c).map((s) => byId.get(s.placeId)!))
  const stopOf = new Map(free.map((s) => [s.placeId, s]))
  const byCluster = assignClustersToDays(clusters, days, startDate).map((group) => group.map((p) => stopOf.get(p.id)!))
  const byUserDay = days.map((day) => free.filter((s) => s.day === day).sort((a, b) => a.order - b.order))

  // Order every day for one grouping. Both the k-means grouping and the user's own days are tried,
  // and the cheaper one wins, so Auto-plan is never worse than the user's day split.
  const orderGroups = (groups: ItineraryStop[][]) =>
    days.map((day, d) => {
      const items = [...movable.filter((s) => s.locked && s.day === day), ...groups[d]!].map((s) => toItem(s, byId.get(s.placeId)!))
      return optimizeOrder(items, hotel, dayWeekday(startDate, day))
    })
  const totalCost = (routes: { cost: number }[]) => routes.reduce((sum, r) => sum + r.cost, 0)
  const clustered = orderGroups(byCluster)
  const userSplit = orderGroups(byUserDay)
  // Then move stops off days that would run past 21:00, where another day has room.
  const routes = balanceDays(totalCost(clustered) <= totalCost(userSplit) ? clustered : userSplit, {
    hotel,
    weekdays: days.map((day) => dayWeekday(startDate, day)),
    maxPerDay: input.maxPerDay ?? DEFAULT_MAX_PER_DAY,
    canMove: (item) => !item.stop?.locked && item.fixedStart === undefined,
  })

  // Places already in the trip are not picked as meals (dropped auto meals may be picked again).
  const usedIds = new Set([...kept, ...movable, ...orphans].filter((s) => s.status !== 'REPLACED' && s.status !== 'SKIPPED').map((s) => s.placeId))
  const newStops: ItineraryStop[] = []
  const info: DayPlanInfo[] = []
  let afterMinutes = 0

  days.forEach((day, d) => {
    const weekday = dayWeekday(startDate, day)
    const first = routes[d]!
    afterMinutes += scheduleDay(first.items, hotel, weekday).travelMinutes

    const withMeals = insertMeals(
      first.items,
      { hotel, weekday, restaurants: input.places, excludeIds: usedIds, taste: input.taste, budgetPerPerson: input.budgetPerPerson },
      (place) => toItem(null, place),
    )
    withMeals.forEach((i) => usedIds.add(i.place.id))
    const final = withMeals.length === first.items.length ? first : optimizeOrder(withMeals, hotel, weekday)

    // Kept (visited/skipped/replaced) stops of this day come first, in their old order.
    const keptToday = kept.filter((s) => s.day === day).sort((a, b) => a.order - b.order)
    const offset = keptToday.length
    final.items.forEach((item, i) => {
      const base = item.stop ?? { id: input.newId(), placeId: item.place.id, locked: false, isMeal: true, status: 'PLANNED' as const }
      newStops.push({ ...base, day, order: offset + i })
    })
    info.push({
      day,
      travelMinutes: scheduleDay(final.items, hotel, weekday).travelMinutes,
      approximate: final.approximate,
      closedPlaceIds: final.items.filter((i) => isClosedAllDay(i.place.hours, weekday)).map((i) => i.place.id),
      mealsAdded: withMeals.length - first.items.length,
      endsLate: endsLate(scheduleDay(final.items, hotel, weekday)),
    })
  })

  return {
    stops: [...kept, ...orphans, ...newStops],
    days: info,
    beforeMinutes,
    afterMinutes,
    savedMinutes: Math.max(0, beforeMinutes - afterMinutes),
  }
}
