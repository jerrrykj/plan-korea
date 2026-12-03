// Converts the CSV "hours" text into OpeningHours.
// Format: segments split by ";", each "<days> <times>" where
//   days  = Mon | Mon-Fri | Fri-Mon (wraps around the week)
//   times = 09:00-18:00 | 11:00-15:00/17:00-22:00 | closed
// Later segments override earlier ones: "Mon-Sun 11:00-22:00; Tue closed".
// A close time at or before the open time means "after midnight": 18:00-02:00 -> close "26:00".
import type { OpeningHours } from './placeSchema.ts'

const DAY_NAMES = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const

function dayIndex(name: string): number {
  const i = DAY_NAMES.indexOf(name.toLowerCase().slice(0, 3) as (typeof DAY_NAMES)[number])
  if (i === -1 || name.length < 3) throw new Error(`unknown day "${name}" (use Mon, Tue, ... Sun)`)
  return i
}

function expandDays(spec: string): number[] {
  const [from, to] = spec.split('-')
  const start = dayIndex(from ?? '')
  if (to === undefined) return [start]
  const end = dayIndex(to)
  const days: number[] = []
  for (let d = start; ; d = (d + 1) % 7) {
    days.push(d)
    if (d === end) return days
  }
}

function toMinutes(time: string): number {
  const m = /^(\d{1,2}):(\d{2})$/.exec(time)
  if (!m) throw new Error(`time "${time}" must look like HH:mm`)
  const h = Number(m[1])
  const min = Number(m[2])
  if (h > 24 || min > 59) throw new Error(`time "${time}" is not a valid clock time`)
  return h * 60 + min
}

const fmt = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`

function parseRange(range: string): { open: string; close: string } {
  const [openText, closeText, extra] = range.split('-')
  if (!openText || !closeText || extra !== undefined) throw new Error(`time range "${range}" must look like 09:00-18:00`)
  const open = toMinutes(openText)
  let close = toMinutes(closeText)
  if (close <= open) close += 24 * 60 // closes after midnight
  return { open: fmt(open), close: fmt(close) }
}

export function parseHours(text: string): OpeningHours {
  const hours: OpeningHours = {}
  const segments = text.split(';').map((s) => s.trim()).filter(Boolean)
  if (segments.length === 0) throw new Error('hours is empty')

  for (const segment of segments) {
    const [daysSpec, ...rest] = segment.split(/\s+/)
    const timesSpec = rest.join('')
    if (!daysSpec || !timesSpec) throw new Error(`"${segment}" must look like "Mon-Fri 09:00-18:00"`)
    const ranges = timesSpec.toLowerCase() === 'closed' ? [] : timesSpec.split('/').map(parseRange)
    for (const day of expandDays(daysSpec)) {
      hours[String(day) as keyof OpeningHours] = ranges
    }
  }
  return hours
}
