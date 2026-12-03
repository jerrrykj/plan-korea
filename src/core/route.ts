// Day ordering (proposal F4.3): exhaustive search for up to 8 stops, otherwise
// nearest neighbor + 2-opt (labeled "approximate"). Always starts and ends at the hotel. Pure, no React.
import { travelEstimate, type LatLng, type TravelEstimate } from './geo'
import { DAY_START_MINUTES, visitAt, visitCost, type PlanItem } from './schedule'

export const EXHAUSTIVE_LIMIT = 8

export interface RouteResult<T> {
  items: T[]
  cost: number
  /** True when the heuristic was used (more than 8 stops). */
  approximate: boolean
}

/** Travel matrix over [hotel, ...items]; index 0 is the hotel. */
function travelMatrix(hotel: LatLng, items: readonly PlanItem[]): TravelEstimate[][] {
  const points: LatLng[] = [hotel, ...items.map((i) => i.place)]
  return points.map((a) => points.map((b) => travelEstimate(a, b)))
}

/** Cost of visiting items in `order` (indexes into items), hotel to hotel. */
function orderCost(order: readonly number[], items: readonly PlanItem[], m: TravelEstimate[][], weekday: number, start: number) {
  let clock = start
  let last = 0
  let cost = 0
  for (const i of order) {
    const travel = m[last]![i + 1]!
    const visit = visitAt(items[i]!, clock + travel.minutes, travel, weekday)
    cost += visitCost(visit)
    clock = visit.leave
    last = i + 1
  }
  return cost + (order.length > 0 ? m[last]![0]!.minutes : 0)
}

/** Depth-first search over all orders with pruning (partial cost only grows). */
function exhaustive(items: readonly PlanItem[], m: TravelEstimate[][], weekday: number, start: number) {
  const n = items.length
  let best = { order: items.map((_, i) => i), cost: orderCost(items.map((_, i) => i), items, m, weekday, start) }
  const order: number[] = []
  const used = new Array<boolean>(n).fill(false)

  const search = (clock: number, last: number, cost: number) => {
    if (cost >= best.cost) return
    if (order.length === n) {
      const total = cost + m[last]![0]!.minutes
      if (total < best.cost) best = { order: [...order], cost: total }
      return
    }
    for (let i = 0; i < n; i++) {
      if (used[i]) continue
      const travel = m[last]![i + 1]!
      const visit = visitAt(items[i]!, clock + travel.minutes, travel, weekday)
      used[i] = true
      order.push(i)
      search(visit.leave, i + 1, cost + visitCost(visit))
      order.pop()
      used[i] = false
    }
  }
  search(start, 0, 0)
  return best
}

/** Nearest neighbor by travel minutes, then 2-opt segment reversals while they lower the cost. */
function heuristic(items: readonly PlanItem[], m: TravelEstimate[][], weekday: number, start: number) {
  const left = new Set(items.map((_, i) => i))
  const order: number[] = []
  let last = 0
  while (left.size > 0) {
    let next = -1
    for (const i of left) if (next === -1 || m[last]![i + 1]!.minutes < m[last]![next + 1]!.minutes) next = i
    order.push(next)
    left.delete(next)
    last = next + 1
  }

  let cost = orderCost(order, items, m, weekday, start)
  let improved = true
  while (improved) {
    improved = false
    for (let i = 0; i < order.length - 1; i++) {
      for (let j = i + 1; j < order.length; j++) {
        const candidate = [...order.slice(0, i), ...order.slice(i, j + 1).reverse(), ...order.slice(j + 1)]
        const c = orderCost(candidate, items, m, weekday, start)
        if (c < cost) {
          order.splice(0, order.length, ...candidate)
          cost = c
          improved = true
        }
      }
    }
  }
  return { order, cost }
}

/** Best visiting order for one day. 0 or 1 stop is returned as is (8.1 "Optimizer"). */
export function optimizeOrder<T extends PlanItem>(
  items: readonly T[],
  hotel: LatLng,
  weekday: number,
  startMinutes: number = DAY_START_MINUTES,
): RouteResult<T> {
  const m = travelMatrix(hotel, items)
  if (items.length <= 1) {
    return { items: [...items], cost: orderCost(items.map((_, i) => i), items, m, weekday, startMinutes), approximate: false }
  }
  const approximate = items.length > EXHAUSTIVE_LIMIT
  const best = approximate ? heuristic(items, m, weekday, startMinutes) : exhaustive(items, m, weekday, startMinutes)
  return { items: best.order.map((i) => items[i]!), cost: best.cost, approximate }
}
