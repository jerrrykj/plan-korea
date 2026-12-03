// Restaurant Finder control settings (proposal F2.7).
import type { Dietary } from '../core/filters'

/** Price slider in KRW per person. The top position means "any price". */
export const PRICE_SLIDER = { min: 5_000, max: 100_000, step: 5_000 } as const

/** Walking-time chip cycles through these values (minutes); null = any distance. */
export const WALK_OPTIONS: readonly (number | null)[] = [null, 10, 20, 30]

export const CUISINE_OPTIONS = ['korean', 'bbq', 'chicken', 'noodles', 'seafood', 'cafe', 'dessert', 'bar'] as const

export const DIETARY_OPTIONS: readonly Dietary[] = ['vegetarian', 'halal', 'mild']
