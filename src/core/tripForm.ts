// Trip form: checks what the user typed and turns it into trip fields (proposal F1.1, F1.2, 8.1 "Trip").
// Pure: the caller passes the id generator, so tests get stable ids.
import type { Hotel, Traveler } from '../data/tripSchema'
import { KOREA_BOUNDS } from '../data/vocabulary'
import { isIsoDate } from './dates'
import { tripLength } from './tripProgress'

export const MAX_TRIP_DAYS = 30
export const MAX_TRAVELERS = 8
export const MAX_NAME_LENGTH = 60
export const MAX_DAILY_BUDGET = 10_000_000 // KRW, same cap as an expense (8.1 "Wallet")

/** Everything is a string because it comes straight from form inputs. */
export interface TripDraft {
  name: string
  city: string
  startDate: string
  endDate: string
  travelers: { id?: string; name: string }[]
  hotelName: string
  hotelAddressKo: string
  hotelLat: string
  hotelLng: string
  dailyBudgetPerPerson: string
  homeCurrency: string
  exchangeRate: string
  /** User ticked "save anyway" after the outside-Korea warning (8.1 "Map"). */
  confirmOutsideKorea: boolean
}

export type TripField =
  | 'name' | 'city' | 'startDate' | 'endDate' | 'travelers' | 'hotel' | 'dailyBudgetPerPerson' | 'homeCurrency' | 'exchangeRate'

export type TripError =
  | 'required' | 'tooLong' | 'invalidDate' | 'endBeforeStart' | 'tooManyDays' | 'noTravelers'
  | 'duplicateTraveler' | 'tooManyTravelers' | 'invalidNumber' | 'notPositive' | 'tooLarge' | 'hotelIncomplete'
  | 'outsideKorea' | 'invalidCurrency' | 'travelerHasExpenses'

export interface TripFields {
  name: string
  city: string
  startDate: string
  endDate: string
  travelers: Traveler[]
  hotel?: Hotel
  dailyBudgetPerPerson: number
  homeCurrency: string
  exchangeRate?: number
}

export type TripFormResult =
  | { ok: true; value: TripFields }
  | { ok: false; errors: Partial<Record<TripField, TripError>> }

export const EMPTY_DRAFT: TripDraft = {
  name: '',
  city: 'Seoul',
  startDate: '',
  endDate: '',
  travelers: [{ name: '' }],
  hotelName: '',
  hotelAddressKo: '',
  hotelLat: '',
  hotelLng: '',
  dailyBudgetPerPerson: '',
  homeCurrency: 'USD',
  exchangeRate: '',
  confirmOutsideKorea: false,
}

/** Parses "50,000" or "50000" into a number; returns NaN for anything else. */
export function parseAmount(text: string): number {
  const cleaned = text.replace(/[,\s₩]/g, '')
  return cleaned === '' ? NaN : Number(cleaned)
}

export function isInsideKorea(lat: number, lng: number): boolean {
  return lat >= KOREA_BOUNDS.minLat && lat <= KOREA_BOUNDS.maxLat && lng >= KOREA_BOUNDS.minLng && lng <= KOREA_BOUNDS.maxLng
}

function checkText(value: string, errors: Partial<Record<TripField, TripError>>, field: TripField) {
  const v = value.trim()
  if (!v) errors[field] = 'required'
  else if (v.length > MAX_NAME_LENGTH) errors[field] = 'tooLong'
}

function checkDates(d: TripDraft, errors: Partial<Record<TripField, TripError>>) {
  if (!d.startDate) errors.startDate = 'required'
  else if (!isIsoDate(d.startDate)) errors.startDate = 'invalidDate'
  if (!d.endDate) errors.endDate = 'required'
  else if (!isIsoDate(d.endDate)) errors.endDate = 'invalidDate'
  if (errors.startDate || errors.endDate) return
  const days = tripLength(d.startDate, d.endDate)
  if (days < 1) errors.endDate = 'endBeforeStart'
  else if (days > MAX_TRIP_DAYS) errors.endDate = 'tooManyDays'
}

function checkTravelers(d: TripDraft, errors: Partial<Record<TripField, TripError>>, newId: () => string): Traveler[] {
  const filled = d.travelers.map((t) => ({ ...t, name: t.name.trim() })).filter((t) => t.name !== '')
  if (filled.length === 0) errors.travelers = 'noTravelers'
  else if (filled.length > MAX_TRAVELERS) errors.travelers = 'tooManyTravelers'
  else if (filled.some((t) => t.name.length > MAX_NAME_LENGTH)) errors.travelers = 'tooLong'
  else if (new Set(filled.map((t) => t.name.toLowerCase())).size !== filled.length) errors.travelers = 'duplicateTraveler'
  return filled.map((t) => ({ id: t.id ?? newId(), name: t.name }))
}

function checkHotel(d: TripDraft, errors: Partial<Record<TripField, TripError>>): Hotel | undefined {
  const hasLat = d.hotelLat.trim() !== ''
  const hasLng = d.hotelLng.trim() !== ''
  if (!hasLat && !hasLng) return undefined // hotel is optional
  const lat = Number(d.hotelLat)
  const lng = Number(d.hotelLng)
  if (!hasLat || !hasLng || !Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    errors.hotel = 'hotelIncomplete'
    return undefined
  }
  if (!isInsideKorea(lat, lng) && !d.confirmOutsideKorea) errors.hotel = 'outsideKorea'
  return { name: d.hotelName.trim() || 'Hotel', addressKo: d.hotelAddressKo.trim(), lat, lng }
}

function checkMoney(d: TripDraft, errors: Partial<Record<TripField, TripError>>) {
  const budget = parseAmount(d.dailyBudgetPerPerson)
  if (d.dailyBudgetPerPerson.trim() === '') errors.dailyBudgetPerPerson = 'required'
  else if (!Number.isInteger(budget)) errors.dailyBudgetPerPerson = 'invalidNumber'
  else if (budget <= 0) errors.dailyBudgetPerPerson = 'notPositive'
  else if (budget > MAX_DAILY_BUDGET) errors.dailyBudgetPerPerson = 'tooLarge'

  const currency = d.homeCurrency.trim().toUpperCase()
  if (!/^[A-Z]{3}$/.test(currency)) errors.homeCurrency = 'invalidCurrency'

  const rateText = d.exchangeRate.trim()
  const rate = Number(rateText)
  if (rateText !== '' && !Number.isFinite(rate)) errors.exchangeRate = 'invalidNumber'
  else if (rateText !== '' && rate <= 0) errors.exchangeRate = 'notPositive'
  return { budget, currency, rate: rateText === '' ? undefined : rate }
}

/**
 * `lockedTravelerIds`: travelers who paid or share an expense. Removing them is blocked until
 * their expenses are reassigned (8.1 "Wallet").
 */
export function validateTripDraft(draft: TripDraft, newId: () => string, lockedTravelerIds: readonly string[] = []): TripFormResult {
  const errors: Partial<Record<TripField, TripError>> = {}
  checkText(draft.name, errors, 'name')
  checkText(draft.city, errors, 'city')
  checkDates(draft, errors)
  const travelers = checkTravelers(draft, errors, newId)
  if (!errors.travelers && lockedTravelerIds.some((id) => !travelers.some((t) => t.id === id))) {
    errors.travelers = 'travelerHasExpenses'
  }
  const hotel = checkHotel(draft, errors)
  const money = checkMoney(draft, errors)

  if (Object.keys(errors).length > 0) return { ok: false, errors }
  return {
    ok: true,
    value: {
      name: draft.name.trim(),
      city: draft.city.trim(),
      startDate: draft.startDate,
      endDate: draft.endDate,
      travelers,
      ...(hotel ? { hotel } : {}),
      dailyBudgetPerPerson: money.budget,
      homeCurrency: money.currency,
      ...(money.rate !== undefined ? { exchangeRate: money.rate } : {}),
    },
  }
}

/** Fills the form from a saved trip, for editing. */
export function draftFromTrip(trip: TripFields): TripDraft {
  return {
    name: trip.name,
    city: trip.city,
    startDate: trip.startDate,
    endDate: trip.endDate,
    travelers: trip.travelers.map((t) => ({ id: t.id, name: t.name })),
    hotelName: trip.hotel?.name ?? '',
    hotelAddressKo: trip.hotel?.addressKo ?? '',
    hotelLat: trip.hotel ? String(trip.hotel.lat) : '',
    hotelLng: trip.hotel ? String(trip.hotel.lng) : '',
    dailyBudgetPerPerson: String(trip.dailyBudgetPerPerson),
    homeCurrency: trip.homeCurrency,
    exchangeRate: trip.exchangeRate === undefined ? '' : String(trip.exchangeRate),
    confirmOutsideKorea: trip.hotel ? !isInsideKorea(trip.hotel.lat, trip.hotel.lng) : false,
  }
}
