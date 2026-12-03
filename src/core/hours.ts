// Opening-hours logic (pure). Times are minutes since midnight; weekday 0 = Sunday.
// Stored close times may go past 24:00 (e.g. "26:00" = 02:00 next day), see src/data/parseHours.ts.
import type { OpeningHours } from '../data/placeSchema'

const DAY = 24 * 60
/** "Late" = still open after 22:00 (proposal F2.7). */
export const LATE_MINUTES = 22 * 60

export function timeToMinutes(time: string): number {
  return Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5))
}

const rangesOf = (hours: OpeningHours, weekday: number) =>
  hours[String(((weekday % 7) + 7) % 7) as keyof OpeningHours]

/** Minutes left until closing if open at that moment, otherwise null. Also tells whether hours are known. */
function openWindow(hours: OpeningHours, weekday: number, minutes: number): { known: boolean; left: number | null } {
  const today = rangesOf(hours, weekday)
  const yesterday = rangesOf(hours, weekday - 1)

  // A range from yesterday that runs past midnight (close > 24:00) may still be open now.
  for (const r of yesterday ?? []) {
    const close = timeToMinutes(r.close) - DAY
    if (close > 0 && minutes < close) return { known: true, left: close - minutes }
  }
  for (const r of today ?? []) {
    const open = timeToMinutes(r.open)
    const close = timeToMinutes(r.close)
    if (minutes >= open && minutes < close) return { known: true, left: close - minutes }
  }
  return { known: today !== undefined, left: null }
}

/** true = open, false = closed, null = hours unknown for that day. */
export function isOpenAt(hours: OpeningHours, weekday: number, minutes: number): boolean | null {
  const w = openWindow(hours, weekday, minutes)
  if (w.left !== null) return true
  return w.known ? false : null
}

/** Minutes until the place closes, or null when it is closed or hours are unknown. */
export function minutesUntilClose(hours: OpeningHours, weekday: number, minutes: number): number | null {
  return openWindow(hours, weekday, minutes).left
}

/** Open after 22:00 on that day? null = hours unknown for that day. */
export function isOpenLate(hours: OpeningHours, weekday: number): boolean | null {
  const today = rangesOf(hours, weekday)
  if (today === undefined) return null
  return today.some((r) => timeToMinutes(r.close) > LATE_MINUTES)
}

const WEEKDAY_INDEX: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }

/** Weekday and minutes of a moment in Korea time, whatever the device timezone is (proposal 8.1 "Time"). */
export function seoulTime(date: Date): { weekday: number; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Seoul',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  return {
    weekday: WEEKDAY_INDEX[get('weekday')] ?? 0,
    minutes: (Number(get('hour')) % 24) * 60 + Number(get('minute')),
  }
}

/** Minutes since midnight -> "HH:mm" on a 24-hour clock; values past midnight wrap (26:30 -> "02:30"). */
export function minutesToTime(minutes: number): string {
  const m = ((Math.round(minutes) % DAY) + DAY) % DAY
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

/** Earliest opening time later today after `minutes`, or null when the place does not open again today. */
export function nextOpening(hours: OpeningHours, weekday: number, minutes: number): number | null {
  const opens = (rangesOf(hours, weekday) ?? []).map((r) => timeToMinutes(r.open)).filter((open) => open > minutes)
  return opens.length > 0 ? Math.min(...opens) : null
}

/** Closed all day on that weekday (an empty list). Unknown hours are not "closed". */
export function isClosedAllDay(hours: OpeningHours, weekday: number): boolean {
  return rangesOf(hours, weekday)?.length === 0
}
