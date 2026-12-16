// Restaurant Finder: filtering and sorting (proposal F2.7, F2.8, F2.12, 8.1 "Finder"). Pure, no React.
// Each active filter answers pass / fail / unknown for a place. A failing place is simply not a match.
// A place with an "unknown" answer (missing data) is hidden too, but counted so the UI can say
// "3 places hidden: no price info" instead of pretending the data exists.
import type { Place } from '../data/placeSchema'
import type { Category, TAGS } from '../data/vocabulary'
import { compareItems, type SortBy } from './finderSort'
import { haversineMeters, walkingMinutes, type LatLng } from './geo'
import { isOpenAt, isOpenLate } from './hours'
import type { TasteWeights } from './taste'

export type Dietary = 'vegetarian' | 'halal' | 'mild'
export type { SortBy } from './finderSort'
export type Tag = (typeof TAGS)[number]

export interface FinderFilters {
  partySize: number // 1..8
  maxPricePerPerson: number | null // KRW, null = any price
  cuisines: string[] // empty = any
  openNow: boolean
  openLate: boolean
  /** F2.4 "open at a chosen time": minutes since midnight today (Korea time), null = off. */
  openAt: number | null
  /** F2.4 tags: the place must have all of them. */
  tags: Tag[]
  maxWalkMinutes: number | null
  dietary: Dietary[] // place must support all of them
  englishMenu: boolean
  reservable: boolean
  sortBy: SortBy
}

export const DEFAULT_FILTERS: FinderFilters = {
  partySize: 2,
  maxPricePerPerson: null,
  cuisines: [],
  openNow: false,
  openLate: false,
  openAt: null,
  tags: [],
  maxWalkMinutes: null,
  dietary: [],
  englishMenu: false,
  reservable: false,
  sortBy: 'distance',
}

export const MIN_PARTY = 1
export const MAX_PARTY = 8

/** Any table seats two, so an unknown maxGroupSize only matters for 3+ people. */
export const ASSUMED_MIN_SEATS = 2

/** Places you walk around in rather than sit at a table: no group limit. */
const NO_TABLE_CATEGORIES: readonly Category[] = ['sight', 'shopping', 'activity']

export type MissingInfo = 'price' | 'groupSize' | 'hours' | 'dietary' | 'englishMenu' | 'reservable' | 'tags'

export interface FinderContext {
  origin: LatLng
  weekday: number // 0 = Sunday, Korea time
  minutes: number // minutes since midnight, Korea time
  /** For "best match" and "rating" sorts; both optional. */
  taste?: TasteWeights
  ratings?: ReadonlyMap<string, number>
}

export interface FinderItem {
  place: Place
  distanceM: number
  walkMinutes: number
  openNow: boolean | null
  /** Price for the whole party (pricePerPerson x party size), null when price is unknown. */
  partyTotal: { min: number; max: number } | null
}

export interface FinderResult {
  items: FinderItem[]
  hiddenByMissing: Partial<Record<MissingInfo, number>>
  /** Set when nobody seats the party: filter relaxed to the largest known table (8.1 "Finder"). */
  partyRelaxedTo: number | null
}

type Check = 'pass' | 'fail' | MissingInfo

/** F2.4 "open at" starts at the next full hour after now, at most 23:00 (minutes since midnight). */
export function defaultOpenAt(nowMinutes: number): number {
  return Math.min(23 * 60, (Math.floor(nowMinutes / 60) + 1) * 60)
}

export function clampPartySize(n: number): number {
  return Math.min(MAX_PARTY, Math.max(MIN_PARTY, Math.round(n)))
}

export function partyTotal(price: { min: number; max: number }, partySize: number) {
  return { min: price.min * partySize, max: price.max * partySize }
}

/** How many filters differ from the defaults (party size and sort order are not filters). */
export function activeFilterCount(f: FinderFilters): number {
  return [
    f.maxPricePerPerson !== null,
    f.cuisines.length > 0,
    f.openNow,
    f.openLate,
    f.openAt !== null,
    f.tags.length > 0,
    f.maxWalkMinutes !== null,
    f.dietary.length > 0,
    f.englishMenu,
    f.reservable,
  ].filter(Boolean).length
}

function checkGroup(place: Place, party: number): Check {
  if (NO_TABLE_CATEGORIES.includes(place.category)) return 'pass'
  if (place.maxGroupSize !== undefined) return place.maxGroupSize >= party ? 'pass' : 'fail'
  return party <= ASSUMED_MIN_SEATS ? 'pass' : 'groupSize'
}

const checkFlag = (value: boolean | undefined, missing: MissingInfo): Check =>
  value === undefined ? missing : value ? 'pass' : 'fail'

function checks(item: FinderItem, f: FinderFilters, ctx: FinderContext, party: number): Check[] {
  const p = item.place
  const list: Check[] = [checkGroup(p, party)]
  if (f.maxPricePerPerson !== null) {
    list.push(p.pricePerPerson === undefined ? 'price' : p.pricePerPerson.min <= f.maxPricePerPerson ? 'pass' : 'fail')
  }
  if (f.cuisines.length > 0) list.push(p.cuisine && f.cuisines.includes(p.cuisine) ? 'pass' : 'fail')
  if (f.openNow) list.push(item.openNow === null ? 'hours' : item.openNow ? 'pass' : 'fail')
  if (f.openLate) list.push(checkFlag(isOpenLate(p.hours, ctx.weekday) ?? undefined, 'hours'))
  if (f.openAt !== null) {
    const open = isOpenAt(p.hours, ctx.weekday, f.openAt)
    list.push(open === null ? 'hours' : open ? 'pass' : 'fail')
  }
  if (f.tags.length > 0) {
    // Public data has no tags: that is missing info, not a "no".
    list.push(p.tags.length === 0 ? 'tags' : f.tags.every((tag) => p.tags.includes(tag)) ? 'pass' : 'fail')
  }
  if (f.maxWalkMinutes !== null) list.push(item.walkMinutes <= f.maxWalkMinutes ? 'pass' : 'fail')
  if (f.dietary.length > 0) {
    list.push(p.dietary === undefined ? 'dietary' : f.dietary.every((d) => p.dietary!.includes(d)) ? 'pass' : 'fail')
  }
  if (f.englishMenu) list.push(checkFlag(p.englishMenu, 'englishMenu'))
  if (f.reservable) list.push(checkFlag(p.reservable, 'reservable'))
  return list
}

/** Party size actually used for the group filter: relaxed when no known table is big enough. */
function effectiveParty(places: readonly Place[], partySize: number): { party: number; relaxed: number | null } {
  const sizes = places.map((p) => p.maxGroupSize).filter((s): s is number => s !== undefined)
  const largest = Math.max(...sizes)
  if (sizes.length > 0 && largest < partySize) return { party: largest, relaxed: largest }
  return { party: partySize, relaxed: null }
}

export function findPlaces(places: readonly Place[], filters: FinderFilters, ctx: FinderContext): FinderResult {
  const partySize = clampPartySize(filters.partySize)
  const { party, relaxed } = effectiveParty(places, partySize)
  const items: FinderItem[] = []
  const hiddenByMissing: Partial<Record<MissingInfo, number>> = {}

  for (const place of places) {
    const distanceM = haversineMeters(ctx.origin, place)
    const item: FinderItem = {
      place,
      distanceM,
      walkMinutes: walkingMinutes(distanceM),
      openNow: isOpenAt(place.hours, ctx.weekday, ctx.minutes),
      partyTotal: place.pricePerPerson ? partyTotal(place.pricePerPerson, partySize) : null,
    }
    const results = checks(item, filters, ctx, party)
    if (results.includes('fail')) continue
    const missing = results.find((r): r is MissingInfo => r !== 'pass')
    if (missing) {
      hiddenByMissing[missing] = (hiddenByMissing[missing] ?? 0) + 1
      continue
    }
    items.push(item)
  }

  const sortCtx = {
    sortBy: filters.sortBy,
    partySize,
    taste: ctx.taste ?? {},
    ratings: ctx.ratings ?? new Map<string, number>(),
    budgetPerPerson: filters.maxPricePerPerson,
  }
  items.sort((a, b) => compareItems(a, b, sortCtx))
  return { items, hiddenByMissing, partyRelaxedTo: relaxed }
}
