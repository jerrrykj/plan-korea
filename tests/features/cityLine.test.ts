import { describe, expect, it } from 'vitest'
import { cityLine } from '../../src/features/home/cityLine'

describe('cityLine', () => {
  it('adds the Korean name to a known English city', () => {
    expect(cityLine('Seoul')).toBe('서울 · Seoul')
    expect(cityLine(' busan ')).toBe('부산 · Busan')
  })
  it('accepts the Korean name too', () => {
    expect(cityLine('서울')).toBe('서울 · Seoul')
  })
  it('leaves unknown cities as typed', () => {
    expect(cityLine('Andong')).toBe('Andong')
    expect(cityLine('City')).toBe('City')
  })
})
