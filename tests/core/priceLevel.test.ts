import { describe, expect, it } from 'vitest'
import { priceLevelFor } from '../../src/core/priceLevel'

describe('priceLevelFor', () => {
  it('maps price per person to levels 1..4', () => {
    expect(priceLevelFor(0)).toBe(1) // free
    expect(priceLevelFor(10_000)).toBe(1)
    expect(priceLevelFor(10_001)).toBe(2)
    expect(priceLevelFor(25_000)).toBe(2)
    expect(priceLevelFor(50_000)).toBe(3)
    expect(priceLevelFor(62_000)).toBe(4)
  })
})
