import { describe, expect, it } from 'vitest'
import { boothDifference, krwPerUnitFromTripRate, toKrw } from '../../src/core/exchange'

describe('toKrw', () => {
  it('multiplies and rounds down to whole won', () => {
    expect(toKrw(500, 1380)).toBe(690000)
    expect(toKrw(1.5, 1380.55)).toBe(2070)
  })

  it('gives 0 for empty, zero or negative input', () => {
    expect(toKrw(0, 1380)).toBe(0)
    expect(toKrw(-5, 1380)).toBe(0)
    expect(toKrw(100, Number.NaN)).toBe(0)
  })
})

describe('krwPerUnitFromTripRate', () => {
  it('turns "1 KRW = x home" into "1 home = y KRW"', () => {
    expect(krwPerUnitFromTripRate(0.000725)).toBe(1379.31)
  })

  it('returns undefined without a rate', () => {
    expect(krwPerUnitFromTripRate(undefined)).toBeUndefined()
    expect(krwPerUnitFromTripRate(0)).toBeUndefined()
  })
})

describe('boothDifference', () => {
  it('shows how much more the second booth gives', () => {
    expect(boothDifference(500, 1350, 1380)).toBe(15000)
    expect(boothDifference(500, 1380, 1350)).toBe(-15000)
  })
})
