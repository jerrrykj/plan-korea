import { describe, expect, it } from 'vitest'
import { parseAmount, parseClock, parseFinderQuery } from '../../src/core/finderQuery'

describe('parseAmount / parseClock', () => {
  it('reads Korean and English amounts', () => {
    expect(parseAmount('1만5천원')).toBe(15000)
    expect(parseAmount('2만원')).toBe(20000)
    expect(parseAmount('15k')).toBe(15000)
    expect(parseAmount('15,000 won')).toBe(15000)
    expect(parseAmount('nothing')).toBeNull()
  })
  it('reads clock times', () => {
    expect(parseClock('at 21:30')).toBe(21 * 60 + 30)
    expect(parseClock('9pm')).toBe(21 * 60)
    expect(parseClock('9:30 am')).toBe(9 * 60 + 30)
    expect(parseClock('12am')).toBe(0)
    expect(parseClock('오후 9시 반')).toBe(21 * 60 + 30)
    expect(parseClock('21시')).toBe(21 * 60)
    expect(parseClock('none')).toBeNull()
  })
})

describe('parseFinderQuery', () => {
  it('understands an English request', () => {
    const { patch } = parseFinderQuery('Quiet cafe for 4 open at 9pm under 15000 won within 10 min')
    expect(patch).toEqual({ partySize: 4, maxWalkMinutes: 10, maxPricePerPerson: 15000, openAt: 21 * 60, cuisines: ['cafe'], tags: ['quiet'] })
  })
  it('understands a Korean request', () => {
    const { patch } = parseFinderQuery('조용한 한식 4명 21시 1만5천원 이하 걸어서 10분 채식')
    expect(patch).toEqual({ partySize: 4, maxWalkMinutes: 10, maxPricePerPerson: 15000, openAt: 21 * 60, cuisines: ['korean'], tags: ['quiet'], dietary: ['vegetarian'] })
  })
  it('handles open now, english menu, booking and night view', () => {
    const { patch } = parseFinderQuery('bbq open now with english menu, can book, night view')
    expect(patch).toMatchObject({ openNow: true, englishMenu: true, reservable: true, cuisines: ['bbq'], tags: ['night-view'] })
  })
  it('does not read "bar" inside other words, and reports nothing understood', () => {
    expect(parseFinderQuery('barbecue').patch.cuisines).toEqual(['bbq'])
    expect(parseFinderQuery('hello there')).toEqual({ patch: {}, understood: false })
  })
})
