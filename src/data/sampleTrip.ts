// Sample trip (proposal F10.1, 6.3): a 4-day Seoul trip for 4 travelers that always starts yesterday,
// so the app opens on "Day 2 of 4". Dates are relative; names exist in English and Korean.
// The itinerary lists seed place ids per day; it becomes the trip's stops (in the given order).
import { z } from 'zod'
import { addDays } from '../core/dates'
import { equalSplit } from '../core/settlement'
import { EXPENSE_CATEGORIES, HotelSchema, RatingSchema, type Trip } from './tripSchema'

const LocalizedText = z.object({ en: z.string().min(1), ko: z.string().min(1) })

export const SampleTripSchema = z.object({
  schemaVersion: z.literal(1),
  name: LocalizedText,
  city: LocalizedText,
  startOffsetDays: z.number().int(),
  days: z.number().int().min(1).max(30),
  travelers: z.array(z.string().min(1)).min(1).max(8),
  hotel: HotelSchema,
  dailyBudgetPerPerson: z.number().int().positive(),
  homeCurrency: z.string().regex(/^[A-Z]{3}$/),
  exchangeRate: z.number().positive(),
  itinerary: z.array(z.object({ day: z.number().int().min(1), placeIds: z.array(z.string().min(1)) })),
  /** Places already visited and rated (day 1 = yesterday), so the taste profile is not empty. */
  ratings: z.array(z.object({ placeId: z.string().min(1), stars: RatingSchema.shape.stars })).default([]),
  /** Travelers are given by their index in `travelers`; no `participants` = everyone, split equally. */
  expenses: z
    .array(
      z.object({
        day: z.number().int().min(1),
        amount: z.number().int().positive(),
        payer: z.number().int().min(0),
        participants: z.array(z.number().int().min(0)).min(1).optional(),
        category: z.enum(EXPENSE_CATEGORIES),
        placeId: z.string().min(1).optional(),
        note: z.string().optional(),
      }),
    )
    .default([]),
})

export type SampleTrip = z.infer<typeof SampleTripSchema>

export const SAMPLE_TRIP_URL = `${import.meta.env.BASE_URL}data/sample-trip.json`

/** Turns the sample file into a real Trip for `today` (Korea date), in the UI language. */
export function buildSampleTrip(sample: SampleTrip, today: string, language: 'en' | 'ko', newId: () => string, now: Date): Trip {
  const startDate = addDays(today, sample.startOffsetDays)
  const rated = new Set(sample.ratings.map((r) => r.placeId))
  const travelers = sample.travelers.map((name) => ({ id: newId(), name }))
  const travelerId = (index: number) => travelers[index]?.id ?? travelers[0]!.id
  return {
    id: newId(),
    name: sample.name[language],
    city: sample.city[language],
    startDate,
    endDate: addDays(startDate, sample.days - 1),
    travelers,
    hotel: sample.hotel,
    dailyBudgetPerPerson: sample.dailyBudgetPerPerson,
    homeCurrency: sample.homeCurrency,
    exchangeRate: sample.exchangeRate,
    status: 'ACTIVE',
    createdAt: now.toISOString(),
    stops: sample.itinerary.flatMap(({ day, placeIds }) =>
      placeIds.map((placeId, order) => ({
        id: newId(),
        placeId,
        day,
        order,
        locked: false,
        isMeal: false,
        status: rated.has(placeId) ? ('VISITED' as const) : ('PLANNED' as const),
      })),
    ),
    ratings: sample.ratings.map((r) => ({ id: newId(), ...r, createdAt: now.toISOString() })),
    expenses: sample.expenses.map((e) => {
      const payerId = travelerId(e.payer)
      const participants = e.participants ? e.participants.map(travelerId) : travelers.map((t) => t.id)
      return {
        id: newId(),
        amount: e.amount,
        payerId,
        split: equalSplit(e.amount, participants, payerId),
        category: e.category,
        ...(e.placeId ? { placeId: e.placeId } : {}),
        date: addDays(startDate, e.day - 1),
        ...(e.note ? { note: e.note } : {}),
      }
    }),
  }
}

export async function loadSampleTrip(fetchFn: typeof fetch = fetch): Promise<SampleTrip> {
  const response = await fetchFn(SAMPLE_TRIP_URL)
  if (!response.ok) throw new Error(`Could not load sample trip (HTTP ${response.status})`)
  return SampleTripSchema.parse(await response.json())
}
