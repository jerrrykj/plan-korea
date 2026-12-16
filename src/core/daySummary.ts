// One line per trip day for the Home day cards: date, where it stands, how many stops are done,
// the next places in order and the planned spend. Pure, no React.
import { addDays } from './dates'
import { activeStopsOfDay } from './itinerary'
import { plannedSpend } from './stopNotes'
import type { ItineraryStop } from '../data/tripSchema'

export type DayState = 'past' | 'today' | 'coming'

export interface DaySummary {
  day: number
  date: string
  state: DayState
  /** Stops still in the plan (planned or visited). */
  total: number
  visited: number
  /** Place ids in visiting order, places still to visit first when the day has started. */
  placeIds: string[]
  spend: number
}

/** `todayDay` is the trip day number of today (null before or after the trip). */
export function daySummaries(
  stops: readonly ItineraryStop[],
  startDate: string,
  totalDays: number,
  todayDay: number | null,
  pastAll = false,
): DaySummary[] {
  return Array.from({ length: totalDays }, (_, i) => {
    const day = i + 1
    const active = activeStopsOfDay(stops, day)
    const visited = active.filter((s) => s.status === 'VISITED')
    const state: DayState = pastAll || (todayDay !== null && day < todayDay) ? 'past' : day === todayDay ? 'today' : 'coming'
    const order = state === 'today' ? [...active.filter((s) => s.status === 'PLANNED'), ...visited] : active
    return {
      day,
      date: addDays(startDate, i),
      state,
      total: active.length,
      visited: visited.length,
      placeIds: order.map((s) => s.placeId),
      spend: plannedSpend(stops, day),
    }
  })
}
