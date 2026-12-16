// Day schedule simulation (proposal F4.1, F4.4, F4.6). Pure, no React.
// Walks through a day's stops in order from the hotel, computing arrival time, waiting for opening,
// travel mode and minutes, and the objective cost used by the optimizer.
import type { Place } from '../data/placeSchema'
import { travelEstimate, type LatLng, type TravelEstimate } from './geo'
import { isOpenAt, nextOpening } from './hours'

/** Days start at the hotel at 10:00. */
export const DAY_START_MINUTES = 10 * 60
/** A day should be over by 21:00 (last stop left); later days are moved or flagged. */
export const DAY_END_MINUTES = 21 * 60
export const LUNCH_WINDOW = { start: 11 * 60 + 30, end: 13 * 60 + 30 } as const
export const DINNER_WINDOW = { start: 18 * 60, end: 20 * 60 } as const
/** F4.4 penalties: a meal outside its window costs 30 points; a closed place makes the plan infeasible. */
export const MEAL_PENALTY = 30
export const INFEASIBLE_PENALTY = 1000
/** Arriving after a fixed time costs this much plus the minutes late (8.1: keep the lock, warn). */
export const FIXED_LATE_PENALTY = 200

export interface PlanItem {
  place: Place
  /** Meal stops (restaurants) should start inside the lunch or dinner window. */
  isMeal: boolean
  /** F4.7: the stop is fixed to start at this minute of the day (the user's lock). */
  fixedStart?: number
}

export interface Visit<T extends PlanItem = PlanItem> {
  item: T
  travel: TravelEstimate // from the previous point
  arrive: number // minutes since midnight
  start: number // after waiting for opening
  leave: number
  waitMinutes: number
  /** Closed when we arrive and does not open again that day. */
  closed: boolean
  hoursUnknown: boolean
  mealOutsideWindow: boolean
  /** Minutes after the fixed time we arrive (0 when on time or not fixed). */
  lateMinutes: number
}

export interface DaySchedule<T extends PlanItem = PlanItem> {
  visits: Visit<T>[]
  /** Back to the hotel after the last stop; null for an empty day. */
  back: TravelEstimate | null
  travelMinutes: number
  end: number
  cost: number
}

const inWindow = (m: number, w: { start: number; end: number }) => m >= w.start && m <= w.end

export function inMealWindow(minutes: number): boolean {
  return inWindow(minutes, LUNCH_WINDOW) || inWindow(minutes, DINNER_WINDOW)
}

/** One step of the simulation: arrive at `item` at `arrive` after `travel`, on `weekday`. */
export function visitAt<T extends PlanItem>(item: T, arrive: number, travel: TravelEstimate, weekday: number): Visit<T> {
  // A fixed stop waits for its time; arriving late keeps the lock and is reported.
  const ready = item.fixedStart === undefined ? arrive : Math.max(arrive, item.fixedStart)
  const open = isOpenAt(item.place.hours, weekday, ready)
  let start = ready
  let closed = false
  if (open === false) {
    const next = nextOpening(item.place.hours, weekday, ready)
    if (next === null) closed = true
    else start = next
  }
  return {
    item,
    travel,
    arrive,
    start,
    leave: start + item.place.visitMinutes,
    waitMinutes: start - arrive,
    closed,
    hoursUnknown: open === null,
    mealOutsideWindow: item.isMeal && item.fixedStart === undefined && !inMealWindow(start),
    lateMinutes: item.fixedStart === undefined ? 0 : Math.max(0, arrive - item.fixedStart),
  }
}

/** Objective contribution of one visit (F4.4). */
export function visitCost(v: Visit): number {
  return (
    v.travel.minutes +
    v.waitMinutes +
    (v.mealOutsideWindow ? MEAL_PENALTY : 0) +
    (v.closed ? INFEASIBLE_PENALTY : 0) +
    (v.lateMinutes > 0 ? FIXED_LATE_PENALTY + v.lateMinutes : 0)
  )
}

/** Simulates a day in the given order: hotel -> stops -> hotel. */
export function scheduleDay<T extends PlanItem>(
  items: readonly T[],
  hotel: LatLng,
  weekday: number,
  startMinutes: number = DAY_START_MINUTES,
): DaySchedule<T> {
  const visits: Visit<T>[] = []
  let point: LatLng = hotel
  let clock = startMinutes
  let cost = 0
  let travelMinutes = 0
  for (const item of items) {
    const travel = travelEstimate(point, item.place)
    const visit = visitAt(item, clock + travel.minutes, travel, weekday)
    visits.push(visit)
    cost += visitCost(visit)
    travelMinutes += travel.minutes
    clock = visit.leave
    point = item.place
  }
  const back = items.length > 0 ? travelEstimate(point, hotel) : null
  if (back) {
    cost += back.minutes
    travelMinutes += back.minutes
  }
  return { visits, back, travelMinutes, end: clock + (back?.minutes ?? 0), cost }
}

/** Minute the last stop is left (the day's real end before going back), or null for an empty day. */
export function lastLeave(day: DaySchedule): number | null {
  return day.visits.length > 0 ? day.visits[day.visits.length - 1]!.leave : null
}

/** The day keeps going after DAY_END_MINUTES. */
export function endsLate(day: DaySchedule): boolean {
  const leave = lastLeave(day)
  return leave !== null && leave > DAY_END_MINUTES
}
