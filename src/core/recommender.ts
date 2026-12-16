// Plan B recommender (proposal M3: F3.1–F3.5, edge cases 8.1 "Plan B"). Pure, no React.
// 1. Hard constraints remove places that cannot replace the original right now.
// 2. The rest are ranked by a weighted score; the top N are returned with the facts the UI
//    needs to explain each choice ("91% similar · 5 min walk · cheaper · open until 22:00").
import type { Place } from '../data/placeSchema'
import type { Category } from '../data/vocabulary'
import { cosineSimilarity, featureVector, priceLevelOf } from './features'
import { haversineMeters, walkingMinutes, type LatLng } from './geo'
import { isOpenAt, minutesUntilClose } from './hours'
import { tasteScore, type TasteWeights } from './taste'

export const PLAN_B_REASONS = ['FULL', 'LONG_QUEUE', 'CLOSED', 'NOT_MY_TASTE', 'TOO_EXPENSIVE'] as const
export type PlanBReason = (typeof PLAN_B_REASONS)[number]

export interface PlanBWeights {
  similarity: number
  taste: number
  distance: number
  overBudget: number
  reason: number
}

/** F3.4 default weights. */
export const DEFAULT_WEIGHTS: PlanBWeights = { similarity: 0.45, taste: 0.2, distance: 0.2, overBudget: 0.1, reason: 0.05 }

export const DEFAULT_RADIUS_M = 800
export const WIDE_RADIUS_M = 1500
/** Score penalty for places whose opening hours are unknown. */
export const UNKNOWN_HOURS_PENALTY = 0.5
export const MIN_OPEN_MINUTES = 45
export const DEFAULT_LIMIT = 3

/** F3.2: which categories can replace which (food <-> food, cafe <-> cafe or dessert, sight <-> sight). */
const CATEGORY_GROUP: Readonly<Record<Category, string>> = {
  restaurant: 'food',
  bar: 'food',
  cafe: 'cafe',
  dessert: 'cafe',
  sight: 'sight',
  activity: 'sight',
  shopping: 'shopping',
}

export function compatibleCategory(a: Category, b: Category): boolean {
  return CATEGORY_GROUP[a] === CATEGORY_GROUP[b]
}

/**
 * Korean name without a branch word ("명동교자 본점" -> "명동교자", "카페공명 홍대점" -> "카페공명"), so
 * another branch of the same shop is recognised. Only a last word ending in 점 after a space counts.
 */
export function brandKey(nameKo: string): string {
  const words = nameKo.trim().split(/\s+/)
  if (words.length > 1 && /점$/.test(words.at(-1) ?? '')) words.pop()
  return words.join('').toLowerCase()
}

export interface PlanBContext {
  /** Where the user is now; usually the original place. */
  origin: LatLng
  weekday: number // 0 = Sunday, Korea time
  minutes: number // minutes since midnight, Korea time
  /** Max price per person in KRW, null = no budget. */
  budgetPerPerson: number | null
  taste: TasteWeights
  /** Dismissed, replaced or unavailable places: never suggested again (8.1). */
  excludeIds: readonly string[]
}

export interface PlanBOptions {
  weights: PlanBWeights
  limit: number
  /** Fill a short list with places whose hours are unknown (default true). */
  fillUnknownHours: boolean
}

export type PriceCompare = 'cheaper' | 'same' | 'pricier'

export interface PlanBCandidate {
  place: Place
  score: number
  similarity: number // 0..1
  distanceM: number
  walkMinutes: number
  /** Closing time as minutes since midnight (may be past 24:00 for late-night places); null when hours are unknown. */
  closesAt: number | null
  /** Public-data place without opening hours, offered only to fill the list: check before going. */
  hoursUnknown: boolean
  price: PriceCompare | null // null when either price is unknown
  /** KRW per person above the budget, null when within budget or unknown. */
  overBudgetBy: number | null
}

export interface PlanBResult {
  status: 'ok' | 'none'
  candidates: PlanBCandidate[]
  radiusM: number
  /** True when fewer than 3 places fitted in 800 m and the search widened to 1,500 m. */
  widened: boolean
  /** How many candidates have unknown hours (added because too few places with known hours fitted). */
  unknownHours: number
}

const DAY = 24 * 60

/** Arrival weekday and minutes, rolling over to the next day after midnight. */
function arrivalTime(ctx: PlanBContext, walk: number) {
  const total = ctx.minutes + walk
  return total >= DAY ? { weekday: (ctx.weekday + 1) % 7, minutes: total - DAY } : { weekday: ctx.weekday, minutes: total }
}

function comparePrice(candidate: Place, original: Place): PriceCompare | null {
  const a = priceLevelOf(candidate)
  const b = priceLevelOf(original)
  if (a === null || b === null) return null
  return a < b ? 'cheaper' : a > b ? 'pricier' : 'same'
}

/** Is the place usually busy in the hour we would arrive? null = unknown. */
function busyAt(place: Place, minutes: number): boolean | null {
  if (place.tags.includes('long-queue')) return true
  if (place.busyHours === undefined) return null
  return place.busyHours.includes(Math.floor(minutes / 60) % 24)
}

/** F3.4 reason bonus in [-1, 1]. */
function reasonBonus(reason: PlanBReason, c: Place, original: Place, similarity: number, arrival: number): number {
  switch (reason) {
    case 'TOO_EXPENSIVE': {
      const price = comparePrice(c, original)
      return price === 'cheaper' ? 1 : price === 'pricier' ? -1 : 0
    }
    case 'LONG_QUEUE':
    case 'FULL': {
      const busy = busyAt(c, arrival)
      return busy === null ? 0 : busy ? -1 : 1
    }
    case 'NOT_MY_TASTE':
      return 1 - 2 * similarity // lean towards a different style
    case 'CLOSED':
      return 0
  }
}

/** Places that pass every hard constraint within `radiusM`, scored but not yet sorted. */
function scoreCandidates(
  original: Place,
  places: readonly Place[],
  reason: PlanBReason,
  ctx: PlanBContext,
  weights: PlanBWeights,
  radiusM: number,
  unknownHours = false,
): PlanBCandidate[] {
  const originalVector = featureVector(original)
  const originalBrand = brandKey(original.nameKo)
  const result: PlanBCandidate[] = []

  for (const place of places) {
    if (place.id === original.id || ctx.excludeIds.includes(place.id)) continue
    // Another branch of the same shop is not a Plan B (same queue, same menu, often same hours).
    if (brandKey(place.nameKo) === originalBrand) continue
    if (!compatibleCategory(place.category, original.category)) continue
    const distanceM = haversineMeters(ctx.origin, place)
    if (distanceM > radiusM) continue
    const walk = walkingMinutes(distanceM)
    const arrival = arrivalTime(ctx, walk)
    // Unknown hours are excluded from the main search (8.1 "Hours unknown"); the second pass takes
    // only them, to fill the list when too few places with known hours fit.
    const known = isOpenAt(place.hours, arrival.weekday, arrival.minutes) !== null
    if (unknownHours ? known : !known) continue
    const left = unknownHours ? null : minutesUntilClose(place.hours, arrival.weekday, arrival.minutes)
    if (!unknownHours && (left === null || left < MIN_OPEN_MINUTES)) continue

    const similarity = cosineSimilarity(featureVector(place), originalVector)
    const minPrice = place.pricePerPerson?.min
    const overBudgetBy =
      ctx.budgetPerPerson !== null && minPrice !== undefined && minPrice > ctx.budgetPerPerson
        ? minPrice - ctx.budgetPerPerson
        : null
    const score =
      weights.similarity * similarity +
      weights.taste * tasteScore(place, ctx.taste) -
      weights.distance * (distanceM / radiusM) -
      weights.overBudget * (overBudgetBy === null ? 0 : 1) +
      weights.reason * reasonBonus(reason, place, original, similarity, arrival.minutes) -
      (unknownHours ? UNKNOWN_HOURS_PENALTY : 0)

    result.push({
      place,
      score,
      similarity,
      distanceM,
      walkMinutes: walk,
      closesAt: left === null ? null : ctx.minutes + walk + left,
      hoursUnknown: unknownHours,
      price: comparePrice(place, original),
      overBudgetBy,
    })
  }
  return result
}

/**
 * Top Plan B alternatives for `original`. Searches 800 m first and widens to 1,500 m when fewer than
 * 3 places qualify; still none -> status "none" so the UI can offer to relax filters.
 * Over-budget places are not removed, only ranked lower and labeled (8.1 "All candidates over budget").
 */
export function recommendPlanB(
  original: Place,
  places: readonly Place[],
  reason: PlanBReason,
  ctx: PlanBContext,
  options: Partial<PlanBOptions> = {},
): PlanBResult {
  const weights = options.weights ?? DEFAULT_WEIGHTS
  const limit = options.limit ?? DEFAULT_LIMIT

  let radiusM = DEFAULT_RADIUS_M
  let found = scoreCandidates(original, places, reason, ctx, weights, radiusM)
  const widened = found.length < DEFAULT_LIMIT
  if (widened) {
    radiusM = WIDE_RADIUS_M
    found = scoreCandidates(original, places, reason, ctx, weights, radiusM)
  }

  const byScore = (a: PlanBCandidate, b: PlanBCandidate) => b.score - a.score || a.distanceM - b.distanceM
  const candidates = found.sort(byScore).slice(0, limit)
  // Too few places with known hours (most public data has none): fill the list with places whose
  // hours are unknown, ranked after the others and labelled so the user checks before going.
  let unknownHours = 0
  if (candidates.length < limit && options.fillUnknownHours !== false) {
    const extra = scoreCandidates(original, places, reason, ctx, weights, WIDE_RADIUS_M, true).sort(byScore).slice(0, limit - candidates.length)
    candidates.push(...extra)
    unknownHours = extra.length
  }
  return { status: candidates.length > 0 ? 'ok' : 'none', candidates, radiusM, widened, unknownHours }
}
