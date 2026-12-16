// Keeps days from running late (after DAY_END_MINUTES). Pure, no React.
// While a day would end too late, a movable stop goes to another day that has room, or is swapped with
// one of its stops, as long as that day stays on time. Moves that put the late day back on time win,
// then the cheapest. Days that cannot be fixed this way are left as they are (the UI warns).
import type { LatLng } from './geo'
import { optimizeOrder, type RouteResult } from './route'
import { DAY_END_MINUTES, lastLeave, scheduleDay, type PlanItem } from './schedule'

/** Meals are added after balancing: about an hour for lunch, and one more when the day runs into the evening. */
const MEAL_MINUTES = 60
const EVENING = 17 * 60

export interface BalanceOptions<T> {
  hotel: LatLng
  weekdays: readonly number[]
  maxPerDay: number
  /** Locked and fixed-time stops stay on their day. */
  canMove: (item: T) => boolean
}

/** Estimated end of the day once meals are added; null for an empty day. */
export function estimatedEnd(items: readonly PlanItem[], hotel: LatLng, weekday: number): number | null {
  const leave = lastLeave(scheduleDay(items, hotel, weekday))
  if (leave === null) return null
  return leave + MEAL_MINUTES + (leave > EVENING ? MEAL_MINUTES : 0)
}

const late = (end: number | null) => end !== null && end > DAY_END_MINUTES

/** Cheapest position for `item` in `items` (keeps the others in order). */
function cheapestInsert<T extends PlanItem>(items: readonly T[], item: T, hotel: LatLng, weekday: number) {
  let best: { items: T[]; cost: number } | null = null
  for (let at = 0; at <= items.length; at++) {
    const next = [...items.slice(0, at), item, ...items.slice(at)]
    const cost = scheduleDay(next, hotel, weekday).cost
    if (!best || cost < best.cost) best = { items: next, cost }
  }
  return best!
}

interface Move<T> {
  from: T[]
  to: number
  into: T[]
  /** 0 when the late day is on time afterwards, else its new end (lower is better). */
  stillLate: number
  delta: number
}

const better = <T>(a: Move<T>, b: Move<T> | null) =>
  !b || a.stillLate < b.stillLate || (a.stillLate === b.stillLate && a.delta < b.delta)

export function balanceDays<T extends PlanItem>(routes: readonly RouteResult<T>[], opts: BalanceOptions<T>): RouteResult<T>[] {
  const { hotel, weekdays, maxPerDay, canMove } = opts
  const result = [...routes]
  const endOf = (items: readonly T[], d: number) => estimatedEnd(items, hotel, weekdays[d]!)
  const costOf = (items: readonly T[], d: number) => scheduleDay(items, hotel, weekdays[d]!).cost
  const total = routes.reduce((n, r) => n + r.items.length, 0)

  for (let guard = 0; guard < total * 2; guard++) {
    // The latest day first.
    const ends = result.map((r, d) => endOf(r.items, d))
    const over = ends.reduce<number>((worst, end, d) => (late(end) && (worst === -1 || end! > ends[worst]!) ? d : worst), -1)
    if (over === -1) break

    const source = result[over]!
    let best: Move<T> | null = null
    const consider = (fromItems: T[], to: number, intoItems: T[]) => {
      if (late(endOf(intoItems, to))) return
      const newEnd = endOf(fromItems, over) ?? 0
      if (newEnd >= ends[over]!) return
      const move: Move<T> = {
        from: fromItems, to, into: intoItems,
        stillLate: late(newEnd) ? newEnd : 0,
        delta: costOf(fromItems, over) + costOf(intoItems, to) - source.cost - result[to]!.cost,
      }
      if (better(move, best)) best = move
    }

    for (const item of source.items) {
      if (!canMove(item)) continue
      const rest = source.items.filter((i) => i !== item)
      result.forEach((target, to) => {
        if (to === over) return
        // Move the stop when the other day has room...
        if (target.items.length < maxPerDay) consider(rest, to, cheapestInsert(target.items, item, hotel, weekdays[to]!).items)
        // ...or swap it with one of that day's stops.
        for (const other of target.items) {
          if (!canMove(other)) continue
          const back = cheapestInsert(rest, other, hotel, weekdays[over]!).items
          const there = cheapestInsert(target.items.filter((i) => i !== other), item, hotel, weekdays[to]!).items
          consider(back, to, there)
        }
      })
    }
    if (!best) break
    const move = best as Move<T>
    result[over] = optimizeOrder(move.from, hotel, weekdays[over]!)
    result[move.to] = optimizeOrder(move.into, hotel, weekdays[move.to]!)
  }
  return result
}
