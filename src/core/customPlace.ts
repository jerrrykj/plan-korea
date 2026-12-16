// Tier C places added by the user (proposal F2.2, F2.3). Pure, no React.
// The form gives a draft; this file turns it into a valid Place (same zod schema as the seed data).
import { PlaceSchema, type OpeningHours, type Place } from '../data/placeSchema'
import { DEFAULT_VISIT_MINUTES, KOREA_BOUNDS, type Category } from '../data/vocabulary'
import type { LatLng } from './geo'

/** Ids of user places look like US-001 (the schema wants 2–3 letters, a dash and digits). */
export const USER_ID_PREFIX = 'US-'

export interface CustomHours {
  open: string // "HH:mm"
  close: string
  /** Weekdays closed all day (0 = Sunday). */
  closedDays: number[]
}

export interface CustomPlaceDraft {
  nameEn: string
  nameKo: string
  category: Category
  point: LatLng | null
  priceLevel?: 1 | 2 | 3 | 4
  tags: Place['tags']
  /** null = hours unknown. */
  hours: CustomHours | null
  visitMinutes?: number
  /** Personal note, shown in both languages (proposal F2.13 "personal notes"). */
  note?: string
}

export type DraftProblem = 'name' | 'point' | 'outsideKorea' | 'hours'

export type BuildResult = { ok: true; place: Place } | { ok: false; problems: DraftProblem[] }

export const isInKorea = (p: LatLng) =>
  p.lat >= KOREA_BOUNDS.minLat && p.lat <= KOREA_BOUNDS.maxLat && p.lng >= KOREA_BOUNDS.minLng && p.lng <= KOREA_BOUNDS.maxLng

/**
 * Reads "37.5563, 126.9236" (also with spaces only, or copied from Google/Kakao Maps).
 * Returns null when it is not two numbers.
 */
export function parseCoordinates(text: string): LatLng | null {
  const numbers = text.match(/-?\d+(?:\.\d+)?/g)
  if (!numbers || numbers.length !== 2) return null
  const [lat, lng] = numbers.map(Number) as [number, number]
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
  return { lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) }
}

/** Next free id: one more than the highest US- number in use. */
export function nextUserId(existingIds: Iterable<string>): string {
  let max = 0
  for (const id of existingIds) {
    if (!id.startsWith(USER_ID_PREFIX)) continue
    const n = Number(id.slice(USER_ID_PREFIX.length))
    if (Number.isInteger(n) && n > max) max = n
  }
  return `${USER_ID_PREFIX}${String(max + 1).padStart(3, '0')}`
}

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/

/** The same open–close range every day except the closed days. */
export function hoursFromCustom(hours: CustomHours | null): OpeningHours {
  if (!hours) return {}
  const result: OpeningHours = {}
  for (let day = 0; day < 7; day++) {
    result[String(day) as keyof OpeningHours] = hours.closedDays.includes(day) ? [] : [{ open: hours.open, close: hours.close }]
  }
  return result
}

/** Validates the draft and builds the Place. Both names are needed; one is copied when the other is empty. */
export function buildCustomPlace(draft: CustomPlaceDraft, existingIds: Iterable<string>): BuildResult {
  const nameEn = draft.nameEn.trim() || draft.nameKo.trim()
  const nameKo = draft.nameKo.trim() || draft.nameEn.trim()
  const problems: DraftProblem[] = []
  if (!nameEn) problems.push('name')
  if (!draft.point) problems.push('point')
  else if (!isInKorea(draft.point)) problems.push('outsideKorea')
  const h = draft.hours
  if (h && (!TIME.test(h.open) || !TIME.test(h.close) || h.close <= h.open)) problems.push('hours')
  if (problems.length > 0) return { ok: false, problems }

  const parsed = PlaceSchema.safeParse({
    id: nextUserId(existingIds),
    source: 'user',
    nameEn,
    nameKo,
    category: draft.category,
    ...(draft.priceLevel ? { priceLevel: draft.priceLevel } : {}),
    lat: draft.point!.lat,
    lng: draft.point!.lng,
    hours: hoursFromCustom(h),
    visitMinutes: draft.visitMinutes ?? DEFAULT_VISIT_MINUTES[draft.category],
    tags: [...new Set(draft.tags)],
    ...(draft.note?.trim() ? { noteEn: draft.note.trim(), noteKo: draft.note.trim() } : {}),
  })
  return parsed.success ? { ok: true, place: parsed.data } : { ok: false, problems: ['name'] }
}
