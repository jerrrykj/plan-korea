// Taste profile (proposal M5: F5.2, F5.3). Pure, no React.
// The profile maps a tag or category to a weight in [-1, 1], learned from the user's 1-5 star ratings.
import type { Place } from '../data/placeSchema'

export type TasteWeights = Readonly<Record<string, number>>

/** Mean of the profile weights over the place's category and tags; keys not in the profile count as 0. */
export function tasteScore(place: Place, weights: TasteWeights): number {
  const keys = [place.category, ...place.tags]
  const sum = keys.reduce((total, key) => total + (weights[key] ?? 0), 0)
  return sum / keys.length
}

/** F5.2 learning rate: one 5-star rating moves each weight by +0.1, one 1-star rating by -0.1. */
export const TASTE_STEP = 0.1
/** A Plan B "Not my taste" choice counts like this many stars for the original place (proposal 4.4 data loop). */
export const NOT_MY_TASTE_STARS = 2

export type Stars = 1 | 2 | 3 | 4 | 5

const clamp = (x: number) => Math.max(-1, Math.min(1, x))

/** F5.2: weight <- weight + 0.1 * (stars - 3) / 2 for the place's category and each tag, clamped to [-1, 1]. */
export function applyRating(weights: TasteWeights, place: Place, stars: Stars): Record<string, number> {
  const delta = (TASTE_STEP * (stars - 3)) / 2
  const next: Record<string, number> = { ...weights }
  for (const key of [place.category, ...place.tags]) next[key] = clamp((next[key] ?? 0) + delta)
  return next
}

export interface TasteSignal {
  placeId: string
  stars: Stars
}

/**
 * Taste profile replayed from the signals in order (ratings, then Plan B "not my taste" choices).
 * Signals for unknown places are ignored. Rebuilding instead of storing keeps it correct when a rating changes.
 */
export function buildTasteProfile(signals: readonly TasteSignal[], places: ReadonlyMap<string, Place>): Record<string, number> {
  let weights: Record<string, number> = {}
  for (const s of signals) {
    const place = places.get(s.placeId)
    if (place) weights = applyRating(weights, place, s.stars)
  }
  return weights
}

/** Strongest likes (weight > 0) and dislikes (weight < 0), strongest first, at most `n` each. */
export function topTastes(weights: TasteWeights, n = 3): { likes: string[]; dislikes: string[] } {
  const entries = Object.entries(weights).filter(([, w]) => w !== 0)
  const pick = (sign: 1 | -1) =>
    entries
      .filter(([, w]) => Math.sign(w) === sign)
      .sort((a, b) => sign * (b[1] - a[1]) || a[0].localeCompare(b[0]))
      .slice(0, n)
      .map(([key]) => key)
  return { likes: pick(1), dislikes: pick(-1) }
}

interface RatingLike {
  placeId: string
  stars: Stars
  createdAt: string
}

interface PlanBEventLike {
  originalPlaceId: string
  reason: string
  chosenPlaceId?: string
  createdAt: string
}

/** Ratings plus Plan B "not my taste" choices, oldest first, as learning signals. */
export function tasteSignals(ratings: readonly RatingLike[], planBEvents: readonly PlanBEventLike[] = []): TasteSignal[] {
  const fromPlanB = planBEvents
    .filter((e) => e.reason === 'NOT_MY_TASTE' && e.chosenPlaceId !== undefined)
    .map((e) => ({ placeId: e.originalPlaceId, stars: NOT_MY_TASTE_STARS as Stars, createdAt: e.createdAt }))
  return [...ratings, ...fromPlanB]
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map(({ placeId, stars }) => ({ placeId, stars }))
}

/** Adds a rating, or replaces the earlier rating of the same place (one rating per place). */
export function upsertRating<R extends RatingLike & { id: string }>(
  ratings: readonly R[],
  rating: R,
): R[] {
  return [...ratings.filter((r) => r.placeId !== rating.placeId), rating]
}
