// Price level (1..4 = ₩..₩₩₩₩) from the usual price per person in KRW.
export type PriceLevel = 1 | 2 | 3 | 4

/** Upper limit (inclusive) of each level, KRW per person. */
export const PRICE_LEVEL_LIMITS = [10_000, 25_000, 50_000] as const

export function priceLevelFor(maxPricePerPerson: number): PriceLevel {
  const index = PRICE_LEVEL_LIMITS.findIndex((limit) => maxPricePerPerson <= limit)
  return (index === -1 ? 4 : index + 1) as PriceLevel
}
