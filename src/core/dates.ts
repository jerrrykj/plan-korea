// Calendar-date helpers (pure). Dates are "YYYY-MM-DD" strings; trip dates follow Korea time (8.1 "Time").

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const MS_PER_DAY = 86_400_000

/** True for a real calendar date such as "2026-12-10" (rejects "2026-02-30"). */
export function isIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false
  const d = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value
}

const toUtcMs = (iso: string) => Date.parse(`${iso}T00:00:00Z`)

/** Whole days from `from` to `to` (negative when `to` is earlier). */
export function daysBetween(from: string, to: string): number {
  return Math.round((toUtcMs(to) - toUtcMs(from)) / MS_PER_DAY)
}

export function addDays(iso: string, days: number): string {
  return new Date(toUtcMs(iso) + days * MS_PER_DAY).toISOString().slice(0, 10)
}

/** Today's date in Korea, whatever the device timezone is. */
export function seoulDate(now: Date): string {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}

/** "Dec 10 – 13, 2026" / "2026년 12월 10일~13일", using the browser's own date formatting. */
export function formatDateRange(start: string, end: string, locale: string): string {
  const fmt = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', year: 'numeric', month: 'short', day: 'numeric' })
  return fmt.formatRange(new Date(toUtcMs(start)), new Date(toUtcMs(end)))
}

/** Weekday of a calendar date, 0 = Sunday. */
export function weekdayOf(iso: string): number {
  return new Date(toUtcMs(iso)).getUTCDay()
}
