import { describe, expect, it } from 'vitest'
import { draftFromTrip, EMPTY_DRAFT, parseAmount, validateTripDraft, type TripDraft } from '../../src/core/tripForm'

let counter = 0
const ids = () => `id-${++counter}`

const valid: TripDraft = {
  ...EMPTY_DRAFT,
  name: '  Seoul with friends ',
  startDate: '2026-12-10',
  endDate: '2026-12-13',
  travelers: [{ name: 'Minh' }, { name: ' Ji-woo ' }, { name: '' }],
  hotelName: 'Hongdae Stay',
  hotelLat: '37.5563',
  hotelLng: '126.9236',
  dailyBudgetPerPerson: '50,000',
  homeCurrency: 'vnd',
  exchangeRate: '18.2',
}

const errorsFor = (patch: Partial<TripDraft>) => {
  const r = validateTripDraft({ ...valid, ...patch }, ids)
  return r.ok ? {} : r.errors
}

describe('validateTripDraft', () => {
  it('accepts a full trip and cleans the values', () => {
    const r = validateTripDraft(valid, ids)
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.value.name).toBe('Seoul with friends')
    expect(r.value.travelers.map((t) => t.name)).toEqual(['Minh', 'Ji-woo']) // empty row dropped
    expect(r.value.travelers.every((t) => t.id.startsWith('id-'))).toBe(true)
    expect(r.value.dailyBudgetPerPerson).toBe(50000)
    expect(r.value.homeCurrency).toBe('VND')
    expect(r.value.exchangeRate).toBe(18.2)
    expect(r.value.hotel).toEqual({ name: 'Hongdae Stay', addressKo: '', lat: 37.5563, lng: 126.9236 })
  })

  it('requires name, city, dates and budget', () => {
    expect(errorsFor({ name: ' ', city: '', startDate: '', endDate: '', dailyBudgetPerPerson: '' })).toEqual({
      name: 'required',
      city: 'required',
      startDate: 'required',
      endDate: 'required',
      dailyBudgetPerPerson: 'required',
    })
  })

  it('blocks an end date before the start date (8.1 "Trip")', () => {
    expect(errorsFor({ endDate: '2026-12-09' })).toEqual({ endDate: 'endBeforeStart' })
  })

  it('allows a one-day trip and up to 30 days, but not 31 (8.1 "Trip")', () => {
    expect(errorsFor({ endDate: '2026-12-10' })).toEqual({})
    expect(errorsFor({ endDate: '2027-01-08' })).toEqual({}) // 30 days
    expect(errorsFor({ endDate: '2027-01-09' })).toEqual({ endDate: 'tooManyDays' })
  })

  it('rejects impossible dates', () => {
    expect(errorsFor({ startDate: '2026-02-30' })).toEqual({ startDate: 'invalidDate' })
  })

  it('checks travelers', () => {
    expect(errorsFor({ travelers: [{ name: ' ' }] })).toEqual({ travelers: 'noTravelers' })
    expect(errorsFor({ travelers: [{ name: 'Minh' }, { name: 'minh' }] })).toEqual({ travelers: 'duplicateTraveler' })
    expect(errorsFor({ travelers: Array.from({ length: 9 }, (_, i) => ({ name: `P${i}` })) })).toEqual({ travelers: 'tooManyTravelers' })
  })

  it('keeps existing traveler ids when editing', () => {
    const r = validateTripDraft({ ...valid, travelers: [{ id: 'keep-me', name: 'Minh' }] }, ids)
    expect(r.ok && r.value.travelers[0]!.id).toBe('keep-me')
  })

  it('treats the hotel as optional (8.1 "Hotel not set")', () => {
    const r = validateTripDraft({ ...valid, hotelLat: '', hotelLng: '' }, ids)
    expect(r.ok && r.value.hotel).toBeUndefined()
  })

  it('needs both coordinates for the hotel', () => {
    expect(errorsFor({ hotelLng: '' })).toEqual({ hotel: 'hotelIncomplete' })
    expect(errorsFor({ hotelLat: 'abc' })).toEqual({ hotel: 'hotelIncomplete' })
  })

  it('warns about a hotel outside Korea and saves only after confirmation (8.1 "Map")', () => {
    expect(errorsFor({ hotelLat: '35.68', hotelLng: '139.76' })).toEqual({ hotel: 'outsideKorea' })
    expect(errorsFor({ hotelLat: '35.68', hotelLng: '139.76', confirmOutsideKorea: true })).toEqual({})
  })

  it('uses "Hotel" when the hotel name is empty', () => {
    const r = validateTripDraft({ ...valid, hotelName: '' }, ids)
    expect(r.ok && r.value.hotel?.name).toBe('Hotel')
  })

  it('checks the daily budget', () => {
    expect(errorsFor({ dailyBudgetPerPerson: 'lots' })).toEqual({ dailyBudgetPerPerson: 'invalidNumber' })
    expect(errorsFor({ dailyBudgetPerPerson: '1000.5' })).toEqual({ dailyBudgetPerPerson: 'invalidNumber' })
    expect(errorsFor({ dailyBudgetPerPerson: '0' })).toEqual({ dailyBudgetPerPerson: 'notPositive' })
    expect(errorsFor({ dailyBudgetPerPerson: '-5000' })).toEqual({ dailyBudgetPerPerson: 'notPositive' })
    expect(errorsFor({ dailyBudgetPerPerson: '20000000' })).toEqual({ dailyBudgetPerPerson: 'tooLarge' })
  })

  it('checks currency and the optional exchange rate', () => {
    expect(errorsFor({ homeCurrency: 'dollars' })).toEqual({ homeCurrency: 'invalidCurrency' })
    expect(errorsFor({ exchangeRate: '' })).toEqual({})
    expect(errorsFor({ exchangeRate: '0' })).toEqual({ exchangeRate: 'notPositive' })
    expect(errorsFor({ exchangeRate: 'x' })).toEqual({ exchangeRate: 'invalidNumber' })
  })
})

describe('helpers', () => {
  it('parses amounts with commas and ₩', () => {
    expect(parseAmount('₩50,000')).toBe(50000)
    expect(Number.isNaN(parseAmount(''))).toBe(true)
  })

  it('round-trips a trip through the form draft', () => {
    const r = validateTripDraft(valid, ids)
    if (!r.ok) throw new Error('expected valid')
    const again = validateTripDraft(draftFromTrip(r.value), ids)
    expect(again).toEqual(r)
  })
})

describe('validateTripDraft: travelers with expenses (8.1 "Wallet")', () => {
  it('blocks removing a traveler who has expenses', () => {
    const base = { ...EMPTY_DRAFT, name: 'T', startDate: '2026-12-10', endDate: '2026-12-12', dailyBudgetPerPerson: '50000' }
    const kept = validateTripDraft({ ...base, travelers: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }] }, () => 'x', ['b'])
    expect(kept.ok).toBe(true)
    const removed = validateTripDraft({ ...base, travelers: [{ id: 'a', name: 'A' }] }, () => 'x', ['b'])
    expect(removed.ok ? null : removed.errors.travelers).toBe('travelerHasExpenses')
  })
})
