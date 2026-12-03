// Turns stored OpeningHours into a Monday-first list for display (pure, no React).
import type { OpeningHours } from '../data/placeSchema'

export type DayStatus = 'open' | 'closed' | 'unknown'

export interface DayHours {
  weekday: number // 0 = Sunday
  status: DayStatus
  ranges: string[] // e.g. ["11:00–15:00", "17:00–02:00"]
}

const MONDAY_FIRST = [1, 2, 3, 4, 5, 6, 0] as const

/** "26:00" -> "02:00": close times after midnight are stored as 24:00+ but shown as clock time. */
export function toClockTime(time: string): string {
  const hours = Number(time.slice(0, 2))
  return hours >= 24 ? `${String(hours - 24).padStart(2, '0')}${time.slice(2)}` : time
}

export function weeklyHours(hours: OpeningHours): DayHours[] {
  return MONDAY_FIRST.map((weekday) => {
    const ranges = hours[String(weekday) as keyof OpeningHours]
    if (ranges === undefined) return { weekday, status: 'unknown', ranges: [] }
    if (ranges.length === 0) return { weekday, status: 'closed', ranges: [] }
    return {
      weekday,
      status: 'open',
      ranges: ranges.map((r) => `${r.open}–${toClockTime(r.close)}`),
    }
  })
}
