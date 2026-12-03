// Helpers for scripts/geocode-candidates.ts: turn rows of data/places-candidates.csv (places with a source,
// not yet checked on Naver Map) into rows of data/places-template.csv. Pure functions, no network.
// Nothing is guessed: price, group size, tags and Korean address stay empty for the student to fill in.
import { haversineMeters } from '../core/geo.ts'
import { parseHours } from './parseHours.ts'

export interface Candidate {
  candidateId: string
  nameKo: string
  nameEn: string
  category: string
  cuisine: string
  area: string
  addressEn: string
  hoursFromSource: string
  note: string
  source: string
}

export interface Coords {
  lat: number
  lng: number
}

const DAY = '(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)'
const TIME = '\\d{1,2}:\\d{2}'
const DAYS_PREFIX = new RegExp(`^(${DAY}(?:-${DAY})?)\\s+(.+)$`)
const RANGE_WITH_BREAK = new RegExp(`^(${TIME})-(${TIME})\\s*\\(break (${TIME})-(${TIME})\\)$`)
const TWO_RANGES = new RegExp(`^(${TIME}-${TIME}),\\s*(${TIME}-${TIME})$`)
const ONE_RANGE = new RegExp(`^${TIME}-${TIME}$`)
const CLOSED_DAY = new RegExp(`^closed (${DAY})$`)
const WEEKENDS = /^weekends (.+)$/

/** "11:30-20:30 (break 15:00-17:30)" -> "11:30-15:00/17:30-20:30"; null when the text is not a known form. */
function convertTimes(text: string): string | null {
  const t = text.trim()
  if (ONE_RANGE.test(t)) return t
  const two = TWO_RANGES.exec(t)
  if (two) return `${two[1]}/${two[2]}`
  const br = RANGE_WITH_BREAK.exec(t)
  if (br) return `${br[1]}-${br[3]}/${br[4]}-${br[2]}`
  return null
}

/**
 * Converts the opening hours text copied from a source into the template format
 * ("Mon-Sun 11:00-22:00; Tue closed", see src/data/parseHours.ts).
 * Returns null when the text is empty, vague ("varies", "select days") or not a known form:
 * the hours cell then stays empty and the place counts as "hours unknown".
 */
export function convertSourceHours(text: string): string | null {
  const t = text.trim()
  if (t === '' || /varies|select days/i.test(t)) return null
  if (t === '24/7') return 'Mon-Sun 00:00-24:00'

  const [first = '', ...extras] = t.split(';').map((s) => s.trim())
  const firstDays = DAYS_PREFIX.exec(first)
  const baseTimes = convertTimes(firstDays ? firstDays[2]! : first)
  if (!baseTimes) return null
  let baseDays = firstDays ? firstDays[1]! : 'Mon-Sun'
  const tail: string[] = []

  for (const extra of extras) {
    const closed = CLOSED_DAY.exec(extra)
    const weekends = WEEKENDS.exec(extra)
    const withDays = DAYS_PREFIX.exec(extra)
    if (closed) {
      tail.push(`${closed[1]} closed`)
    } else if (weekends && !firstDays) {
      const times = convertTimes(weekends[1]!)
      if (!times) return null
      baseDays = 'Mon-Fri'
      tail.push(`Sat-Sun ${times}`)
    } else if (withDays) {
      const times = convertTimes(withDays[2]!)
      if (!times) return null
      tail.push(`${withDays[1]} ${times}`)
    } else {
      return null
    }
  }

  const result = [`${baseDays} ${baseTimes}`, ...tail].join('; ')
  try {
    parseHours(result) // the build script must accept it
    return result
  } catch {
    return null
  }
}

/** Keeps the street parts of an English address: drops floors, rooms, building names and notes in brackets. */
export function cleanAddress(address: string): string {
  return address
    .replace(/\([^)]*\)/g, '')
    .split(',')
    .map((part) => part.trim())
    .filter((part) => /-(ro|gil|daero|dong)\b/i.test(part) || /-gu$/i.test(part) || /^Seoul$/i.test(part))
    .join(', ')
}

/**
 * Nominatim queries to try in order. With an address: the cleaned address, then the same street
 * without its house number (street-level precision). Without one: "nameEn, area, Seoul".
 */
export function geocodeQueries(c: Pick<Candidate, 'addressEn' | 'nameEn' | 'area'>): string[] {
  const address = cleanAddress(c.addressEn)
  if (!address) return [`${c.nameEn}, ${c.area}, Seoul, South Korea`]
  const withoutNumber = address.replace(/^[\d-]+\s+/, '')
  const queries = [`${address}, South Korea`]
  if (withoutNumber !== address) queries.push(`${withoutNumber}, South Korea`)
  return queries
}

/** Rough centre of each area, used to reject a result that landed in the wrong part of Seoul. */
export const AREA_CENTERS: Readonly<Record<string, Coords>> = {
  Sinchon: { lat: 37.5598, lng: 126.9425 },
  Hongdae: { lat: 37.5563, lng: 126.9236 },
  Yeonnam: { lat: 37.5622, lng: 126.9236 },
  Hapjeong: { lat: 37.5496, lng: 126.9139 },
  Mangwon: { lat: 37.556, lng: 126.9056 },
  Mapo: { lat: 37.544, lng: 126.951 },
  Seongsu: { lat: 37.5446, lng: 127.056 },
}

export const MAX_DISTANCE_FROM_AREA_M = 3000

/** True when the point is within 3 km of the area's centre (unknown area: false). */
export function isNearArea(area: string, point: Coords): boolean {
  const center = AREA_CENTERS[area]
  return !!center && haversineMeters(center, point) <= MAX_DISTANCE_FROM_AREA_M
}

/** Id prefix per area (2 capital letters, as in SC-001). */
export const AREA_PREFIXES: Readonly<Record<string, string>> = {
  Sinchon: 'SC',
  Hongdae: 'HD',
  Yeonnam: 'YN',
  Hapjeong: 'HJ',
  Mangwon: 'MW',
  Mapo: 'MP',
  Seongsu: 'SS',
}

/** Next free id for the area, after the highest number already used with that prefix. Adds it to `used`. */
export function nextPlaceId(area: string, used: Set<string>): string {
  const prefix = AREA_PREFIXES[area]
  if (!prefix) throw new Error(`no id prefix for area "${area}" - add it to AREA_PREFIXES`)
  let max = 0
  for (const id of used) {
    const m = new RegExp(`^${prefix}-(\\d{3})$`).exec(id)
    if (m) max = Math.max(max, Number(m[1]))
  }
  const id = `${prefix}-${String(max + 1).padStart(3, '0')}`
  used.add(id)
  return id
}

/** A template row for the candidate. Unknown cells stay empty; verifiedAt stays empty until checked. */
export function candidateToRow(c: Candidate, id: string, coords: Coords | null): Record<string, string> {
  return {
    id,
    nameKo: c.nameKo,
    nameEn: c.nameEn,
    category: c.category,
    cuisine: c.cuisine,
    area: c.area,
    lat: coords ? coords.lat.toFixed(6) : '',
    lng: coords ? coords.lng.toFixed(6) : '',
    hours: convertSourceHours(c.hoursFromSource) ?? '',
    noteEn: c.note,
    // Only a web link is a source URL; text such as "well-known landmark" leaves it empty.
    sourceUrl: /^https?:\/\//.test(c.source) ? c.source : '',
    verifiedAt: '',
  }
}
