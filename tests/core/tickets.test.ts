import { describe, expect, it } from 'vitest'
import { indexTickets, seasonOfMonth, ticketPriceKind, ticketsForSeason } from '../../src/core/tickets'

const t = (id: string, destination: string, extra: object = {}) => ({ id, destination, placeIds: [`KT-${id}`], ...extra })

describe('indexTickets', () => {
  it('maps every place id to its ticket and keeps the first on a clash', () => {
    const a = { placeIds: ['GB-001', 'KT-1'] }
    const b = { placeIds: ['KT-1', 'KT-2'] }
    const index = indexTickets([a, b])
    expect(index.get('GB-001')).toBe(a)
    expect(index.get('KT-1')).toBe(a)
    expect(index.get('KT-2')).toBe(b)
    expect(index.has('KT-3')).toBe(false)
  })
})

describe('ticketPriceKind', () => {
  it('tells free, priced and varying tickets apart', () => {
    expect(ticketPriceKind({ placeIds: [], adultKrw: { min: 0, max: 0 } })).toBe('free')
    expect(ticketPriceKind({ placeIds: [], adultKrw: { min: 3000, max: 8000 } })).toBe('price')
    expect(ticketPriceKind({ placeIds: [] })).toBe('varies')
  })
})

describe('seasonOfMonth', () => {
  it('follows the Korean seasons', () => {
    expect([1, 2, 3, 5, 6, 8, 9, 11, 12].map(seasonOfMonth)).toEqual([
      'winter', 'winter', 'spring', 'spring', 'summer', 'summer', 'autumn', 'autumn', 'winter',
    ])
  })
})

describe('ticketsForSeason', () => {
  const list = [
    t('ski', 'gangneung', { seasons: ['winter'] }),
    t('snow', 'seoul', { seasons: ['autumn', 'winter'] }),
    t('beach', 'busan', { seasons: ['summer'] }),
    t('palace', 'busan'),
    t('tower', 'seoul'),
  ]

  it('splits seasonal and all-year places', () => {
    const { seasonal, allYear } = ticketsForSeason(list, 'winter')
    expect(seasonal.map((x) => x.id)).toEqual(['ski', 'snow'])
    expect(allYear.map((x) => x.id)).toEqual(['palace', 'tower'])
  })

  it('puts the chosen city first in each group', () => {
    const { seasonal, allYear } = ticketsForSeason(list, 'winter', 'seoul')
    expect(seasonal.map((x) => x.id)).toEqual(['snow', 'ski'])
    expect(allYear.map((x) => x.id)).toEqual(['tower', 'palace'])
  })

  it('returns nothing seasonal when no place fits', () => {
    expect(ticketsForSeason(list, 'spring').seasonal).toEqual([])
  })
})
