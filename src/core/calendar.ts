// Trip calendar (Checklist page): month grids covering the trip, and an .ics file for phone calendars.
// Pure, no React. Dates are "YYYY-MM-DD" strings in Korea time.
import { addDays, daysBetween, weekdayOf } from './dates'

export interface CalendarMonth {
  /** "2026-12" */
  month: string
  /** Weeks from Sunday to Saturday; null = a day of another month. */
  weeks: (string | null)[][]
}

const pad = (n: number) => String(n).padStart(2, '0')

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

/** Every month from the trip's first to its last day (at most 12). */
export function calendarMonths(start: string, end: string): CalendarMonth[] {
  const months: CalendarMonth[] = []
  let year = Number(start.slice(0, 4))
  let month = Number(start.slice(5, 7))
  const last = end.slice(0, 7)
  while (months.length < 12) {
    const key = `${year}-${pad(month)}`
    const first = `${key}-01`
    const cells: (string | null)[] = Array.from({ length: weekdayOf(first) }, () => null)
    for (let d = 1; d <= daysInMonth(year, month); d++) cells.push(`${key}-${pad(d)}`)
    while (cells.length % 7 !== 0) cells.push(null)
    const weeks: (string | null)[][] = []
    for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
    months.push({ month: key, weeks })
    if (key >= last) break
    month += 1
    if (month > 12) {
      month = 1
      year += 1
    }
  }
  return months
}

export type TripDayKind = 'start' | 'end' | 'during' | null

/** How a calendar day relates to the trip: arrival day, last day, a day in between, or none. */
export function tripDayKind(day: string, start: string, end: string): TripDayKind {
  if (day === start) return 'start'
  if (day === end) return 'end'
  return day > start && day < end ? 'during' : null
}

/** Trip day number (1-based) of a date, or null outside the trip. */
export function tripDayNumber(day: string, start: string, end: string): number | null {
  return day < start || day > end ? null : daysBetween(start, day) + 1
}

/** Escapes text for an iCalendar field (RFC 5545). */
function icsText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
}

const icsDate = (iso: string) => iso.replace(/-/g, '')

export interface IcsDay {
  date: string
  title: string
  /** One line per stop. */
  lines: string[]
}

/**
 * An .ics file with one all-day event for the whole trip and one per trip day (its stops in the notes).
 * `stamp` is the creation time in UTC ("20261216T090000Z"), passed in so the output is testable.
 */
export function tripIcs(trip: { id: string; name: string; startDate: string; endDate: string }, days: readonly IcsDay[], stamp: string): string {
  const event = (uid: string, start: string, endExclusive: string, summary: string, description?: string) => [
    'BEGIN:VEVENT',
    `UID:${uid}@plan-korea`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${icsDate(start)}`,
    `DTEND;VALUE=DATE:${icsDate(endExclusive)}`,
    `SUMMARY:${icsText(summary)}`,
    ...(description ? [`DESCRIPTION:${icsText(description)}`] : []),
    'END:VEVENT',
  ]
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Plan Korea//Trip//EN',
    'CALSCALE:GREGORIAN',
    ...event(`${trip.id}-trip`, trip.startDate, addDays(trip.endDate, 1), trip.name),
    ...days.flatMap((d) => event(`${trip.id}-${d.date}`, d.date, addDays(d.date, 1), d.title, d.lines.join('\n') || undefined)),
    'END:VCALENDAR',
  ]
  return `${lines.join('\r\n')}\r\n`
}
