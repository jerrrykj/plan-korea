import { describe, expect, it } from 'vitest'
import { dealStatus, visibleDeals } from '../../src/core/deals'
import type { Deal } from '../../src/data/dealSchema'

const deal = (id: string, extra: Partial<Deal> = {}): Deal => ({
  id,
  category: 'transport',
  city: null,
  en: { title: id, body: id },
  ko: { title: id, body: id },
  sourceUrl: 'https://example.com',
  lastChecked: '2026-12-16',
  ...extra,
})

const TODAY = '2026-12-16'

describe('dealStatus (F13.2)', () => {
  it('is active without dates', () => {
    expect(dealStatus({}, TODAY)).toBe('active')
  })
  it('is expired the day after validUntil, and ending soon up to 7 days before', () => {
    expect(dealStatus({ validUntil: '2026-12-15' }, TODAY)).toBe('expired')
    expect(dealStatus({ validUntil: TODAY }, TODAY)).toBe('endingSoon')
    expect(dealStatus({ validUntil: '2026-12-23' }, TODAY)).toBe('endingSoon')
    expect(dealStatus({ validUntil: '2026-12-24' }, TODAY)).toBe('active')
  })
  it('is upcoming before validFrom', () => {
    expect(dealStatus({ validFrom: '2026-12-23', validUntil: '2027-02-13' }, TODAY)).toBe('upcoming')
    expect(dealStatus({ validFrom: TODAY }, TODAY)).toBe('active')
  })
})

describe('visibleDeals', () => {
  const deals = [
    deal('upcoming', { validFrom: '2026-12-23', category: 'shopping' }),
    deal('old', { validUntil: '2026-12-01' }),
    deal('running'),
    deal('soon', { validUntil: '2026-12-19' }),
  ]

  it('hides expired deals and puts ending-soon first, upcoming last, with days', () => {
    expect(visibleDeals(deals, TODAY).map((d) => [d.deal.id, d.status, d.days])).toEqual([
      ['soon', 'endingSoon', 3],
      ['running', 'active', null],
      ['upcoming', 'upcoming', 7],
    ])
  })

  it('filters by category', () => {
    expect(visibleDeals(deals, TODAY, 'shopping').map((d) => d.deal.id)).toEqual(['upcoming'])
  })
})
