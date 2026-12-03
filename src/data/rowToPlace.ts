// Converts one CSV record (all strings) into a validated curated Place.
// Returns readable error messages instead of throwing, so the data script can list every problem.
import { priceLevelFor } from '../core/priceLevel.ts'
import { parseHours } from './parseHours.ts'
import { PlaceSchema, type Place } from './placeSchema.ts'
import { DEFAULT_VISIT_MINUTES, type Category } from './vocabulary.ts'

/**
 * draft: the row is not verified yet and is only built for trying the app (data:build --include-unverified).
 * Then an empty nameKo shows nameEn and empty hours mean "hours unknown" instead of an error.
 */
export interface RowOptions {
  draft?: boolean
}

export type RowResult = { ok: true; place: Place } | { ok: false; errors: string[] }

/** Thrown by the small converters below; carries the column name for the message. */
class CellError extends Error {}

const opt = (v: string | undefined) => (v === undefined || v === '' ? undefined : v)

function num(record: Record<string, string>, col: string): number | undefined {
  const v = opt(record[col])
  if (v === undefined) return undefined
  const n = Number(v.replace(/_/g, ''))
  if (!Number.isFinite(n)) throw new CellError(`${col}: "${v}" is not a number`)
  return n
}

function bool(record: Record<string, string>, col: string): boolean | undefined {
  const v = opt(record[col])?.toLowerCase()
  if (v === undefined) return undefined
  if (v === 'true' || v === 'yes') return true
  if (v === 'false' || v === 'no') return false
  throw new CellError(`${col}: "${record[col]}" must be true or false`)
}

const list = (v: string | undefined) => (opt(v) ? v!.split(';').map((s) => s.trim()).filter(Boolean) : undefined)

function buildCandidate(r: Record<string, string>, errors: string[], draft: boolean): Record<string, unknown> {
  const tryCell = <T>(fn: () => T): T | undefined => {
    try {
      return fn()
    } catch (e) {
      errors.push(e instanceof Error ? e.message : String(e))
      return undefined
    }
  }

  const priceMin = tryCell(() => num(r, 'priceMin'))
  const priceMax = tryCell(() => num(r, 'priceMax'))
  // One price given -> use it for both ends.
  const pricePerPerson =
    priceMin === undefined && priceMax === undefined
      ? undefined
      : { min: priceMin ?? priceMax!, max: priceMax ?? priceMin! }

  const category = r.category as Category
  const hours = tryCell(() => {
    if (draft && !opt(r.hours)) return {}
    try {
      return parseHours(r.hours ?? '')
    } catch (e) {
      throw new CellError(`hours: ${e instanceof Error ? e.message : String(e)}`)
    }
  })

  return {
    id: r.id,
    source: 'curated',
    nameKo: draft ? (opt(r.nameKo) ?? r.nameEn) : r.nameKo,
    nameEn: r.nameEn,
    category: opt(r.category),
    priceLevel: pricePerPerson ? priceLevelFor(pricePerPerson.max) : undefined,
    lat: tryCell(() => num(r, 'lat')),
    lng: tryCell(() => num(r, 'lng')),
    area: opt(r.area),
    addressKo: opt(r.addressKo),
    hours,
    busyHours: list(r.busyHours)?.map(Number),
    visitMinutes: tryCell(() => num(r, 'visitMinutes')) ?? DEFAULT_VISIT_MINUTES[category],
    tags: list(r.tags) ?? [],
    verifiedAt: opt(r.verifiedAt),
    sourceUrl: opt(r.sourceUrl) ?? opt(r.naverUrl),
    cuisine: opt(r.cuisine),
    pricePerPerson,
    maxGroupSize: tryCell(() => num(r, 'maxGroupSize')),
    soloFriendly: tryCell(() => bool(r, 'soloFriendly')),
    dietary: list(r.dietary),
    englishMenu: tryCell(() => bool(r, 'englishMenu')),
    reservable: tryCell(() => bool(r, 'reservable')),
    naverUrl: opt(r.naverUrl),
    noteEn: opt(r.noteEn),
    noteKo: opt(r.noteKo),
  }
}

export function rowToPlace(record: Record<string, string>, { draft = false }: RowOptions = {}): RowResult {
  const errors: string[] = []
  const candidate = buildCandidate(record, errors, draft)
  if (errors.length > 0) return { ok: false, errors }

  // Drop undefined keys so the JSON output stays compact.
  const clean = Object.fromEntries(Object.entries(candidate).filter(([, v]) => v !== undefined))
  const result = PlaceSchema.safeParse(clean)
  if (result.success) return { ok: true, place: result.data }
  return {
    ok: false,
    errors: result.error.issues.map((issue) => `${issue.path.join('.') || 'row'}: ${issue.message}`),
  }
}
