// Place -> feature vector and cosine similarity (proposal F3.3). Pure, no React.
// Vector layout: one-hot category | normalized price level | multi-hot tags.
import type { Place } from '../data/placeSchema'
import { CATEGORIES, TAGS } from '../data/vocabulary'
import { priceLevelFor, type PriceLevel } from './priceLevel'

/** Price level from the place, or derived from its usual max price per person. null = unknown. */
export function priceLevelOf(place: Place): PriceLevel | null {
  if (place.priceLevel !== undefined) return place.priceLevel
  if (place.pricePerPerson !== undefined) return priceLevelFor(place.pricePerPerson.max)
  return null
}

/**
 * Feature vector of a place. Price level 1..4 maps to 0..1; an unknown price adds 0
 * so it neither helps nor hurts similarity.
 */
export function featureVector(place: Place): number[] {
  const category = CATEGORIES.map((c) => (c === place.category ? 1 : 0))
  const level = priceLevelOf(place)
  const price = level === null ? 0 : (level - 1) / 3
  const tags = TAGS.map((tag) => (place.tags.includes(tag) ? 1 : 0))
  return [...category, price, ...tags]
}

/** Cosine similarity in [0, 1] for non-negative vectors. 0 when either vector is all zeros. */
export function cosineSimilarity(a: readonly number[], b: readonly number[]): number {
  if (a.length !== b.length) throw new Error('vectors must have the same length')
  let dot = 0
  let normA = 0
  let normB = 0
  for (let i = 0; i < a.length; i++) {
    const x = a[i] ?? 0
    const y = b[i] ?? 0
    dot += x * y
    normA += x * x
    normB += y * y
  }
  if (normA === 0 || normB === 0) return 0
  return dot / Math.sqrt(normA * normB)
}
