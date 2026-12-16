// Restaurant Finder sort orders (proposal F2.8): best match, distance, price, user rating. Pure, no React.
// "Best match" is the Plan B score (M3) without an original place: the similarity and reason terms
// drop out, so what is left is taste, distance and the over-budget penalty, with the same weights.
import type { Place } from '../data/placeSchema'
import { DEFAULT_WEIGHTS, WIDE_RADIUS_M } from './recommender'
import { tasteScore, type TasteWeights } from './taste'

export const SORT_OPTIONS = ['match', 'distance', 'price', 'rating'] as const
export type SortBy = (typeof SORT_OPTIONS)[number]

/** Next option when the user taps the sort button. */
export function nextSort(current: SortBy): SortBy {
  return SORT_OPTIONS[(SORT_OPTIONS.indexOf(current) + 1) % SORT_OPTIONS.length] ?? SORT_OPTIONS[0]
}

export interface SortContext {
  sortBy: SortBy
  partySize: number
  /** Learned taste profile of the active trip; empty = no taste yet. */
  taste: TasteWeights
  /** The user's own stars per place id. */
  ratings: ReadonlyMap<string, number>
  budgetPerPerson: number | null
}

export interface Sortable {
  place: Place
  distanceM: number
}

/** M3 score without an original place: higher is a better match. */
export function matchScore(item: Sortable, budgetPerPerson: number | null, taste: TasteWeights): number {
  const minPrice = item.place.pricePerPerson?.min
  const overBudget = budgetPerPerson !== null && minPrice !== undefined && minPrice > budgetPerPerson
  return (
    DEFAULT_WEIGHTS.taste * tasteScore(item.place, taste) -
    DEFAULT_WEIGHTS.distance * (item.distanceM / WIDE_RADIUS_M) -
    DEFAULT_WEIGHTS.overBudget * (overBudget ? 1 : 0)
  )
}

function primary(a: Sortable, b: Sortable, ctx: SortContext): number {
  switch (ctx.sortBy) {
    case 'match':
      return matchScore(b, ctx.budgetPerPerson, ctx.taste) - matchScore(a, ctx.budgetPerPerson, ctx.taste)
    case 'price': {
      const pa = a.place.pricePerPerson?.min ?? Infinity
      const pb = b.place.pricePerPerson?.min ?? Infinity
      return pa === pb ? 0 : pa - pb
    }
    case 'rating': {
      // Unrated places go after every rated one.
      const ra = ctx.ratings.get(a.place.id) ?? 0
      const rb = ctx.ratings.get(b.place.id) ?? 0
      return rb - ra
    }
    case 'distance':
      return 0
  }
}

/** Comparator for Array.sort. Ties fall back to distance. */
export function compareItems(a: Sortable, b: Sortable, ctx: SortContext): number {
  // Party of one: solo-friendly places (혼밥) first (F2.7).
  if (ctx.partySize === 1) {
    const solo = Number(b.place.soloFriendly === true) - Number(a.place.soloFriendly === true)
    if (solo !== 0) return solo
  }
  return primary(a, b, ctx) || a.distanceM - b.distanceM
}
