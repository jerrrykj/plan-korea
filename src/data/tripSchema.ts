// zod schema for a Trip (proposal 4.1). Used to type the store now and to validate imports later (M10).
import { z } from 'zod'
import { PLAN_B_REASONS } from '../core/recommender'

export const TRIP_STATUSES = ['DRAFT', 'PLANNED', 'ACTIVE', 'COMPLETED'] as const

export const TravelerSchema = z.object({ id: z.string().min(1), name: z.string().min(1) })

export const HotelSchema = z.object({
  name: z.string().min(1),
  addressKo: z.string(),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
})

export const STOP_STATUSES = ['PLANNED', 'VISITED', 'SKIPPED', 'REPLACED'] as const

/** Proposal 4.1 ItineraryStop. ETA and travel are not stored: they are recomputed from the order. */
export const ItineraryStopSchema = z.object({
  id: z.string().min(1),
  placeId: z.string().min(1),
  day: z.number().int().min(1),
  order: z.number().int().min(0),
  /** Locked stops stay on their day when Auto-plan runs. */
  locked: z.boolean(),
  /** True for a meal stop inserted by Auto-plan (removed and re-chosen on the next run). */
  isMeal: z.boolean(),
  status: z.enum(STOP_STATUSES),
  replacedById: z.string().min(1).optional(),
})

export const PlanBEventSchema = z.object({
  id: z.string().min(1),
  stopId: z.string().min(1),
  originalPlaceId: z.string().min(1),
  reason: z.enum(PLAN_B_REASONS),
  candidates: z.array(z.object({ placeId: z.string().min(1), score: z.number(), explanation: z.string() })),
  chosenPlaceId: z.string().min(1).optional(),
  createdAt: z.iso.datetime(),
})

/** Proposal 4.1 Rating (the trip id is implied: ratings are stored inside their trip). */
export const RatingSchema = z.object({
  id: z.string().min(1),
  placeId: z.string().min(1),
  stars: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
  createdAt: z.iso.datetime(),
})

export const EXPENSE_CATEGORIES = ['food', 'transport', 'shopping', 'tickets', 'lodging', 'other'] as const
/** Same cap as the form check (8.1 "Wallet"). */
export const MAX_EXPENSE_KRW = 10_000_000

/** Proposal 4.1 Expense. Shares are whole KRW and add up to the amount. */
export const ExpenseSchema = z
  .object({
    id: z.string().min(1),
    amount: z.number().int().positive().max(MAX_EXPENSE_KRW),
    payerId: z.string().min(1),
    split: z.array(z.object({ travelerId: z.string().min(1), share: z.number().int().min(0) })).min(1),
    category: z.enum(EXPENSE_CATEGORIES),
    placeId: z.string().min(1).optional(),
    date: z.iso.date(),
    note: z.string().max(200).optional(),
  })
  .refine((e) => e.split.reduce((sum, s) => sum + s.share, 0) === e.amount, 'shares must add up to the amount')

/** Checklist groups (proposal 4.1 ChecklistItem.stage); PACKING is the packing list. */
export const CHECKLIST_GROUPS = ['BEFORE_FLIGHT', 'AIRPORT', 'DAY_1', 'DURING', 'BEFORE_RETURN', 'PACKING'] as const
export const MAX_CHECKLIST_TEXT = 120

/** Proposal 4.1 ChecklistItem (F7.4). Built-in items have a textKey (translated); user items have customText. */
export const ChecklistItemSchema = z
  .object({
    id: z.string().min(1),
    group: z.enum(CHECKLIST_GROUPS),
    textKey: z.string().min(1).optional(),
    customText: z.string().min(1).max(MAX_CHECKLIST_TEXT).optional(),
    done: z.boolean(),
  })
  .refine((i) => (i.textKey === undefined) !== (i.customText === undefined), 'needs either textKey or customText')

export const TripSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  city: z.string().min(1),
  startDate: z.iso.date(),
  endDate: z.iso.date(),
  travelers: z.array(TravelerSchema).min(1),
  /** Optional: without a hotel, Auto-plan is disabled (proposal 8.1 "Trip"). */
  hotel: HotelSchema.optional(),
  dailyBudgetPerPerson: z.number().int().positive(), // KRW
  homeCurrency: z.string().regex(/^[A-Z]{3}$/),
  /** 1 KRW = x home currency. Optional until the user enters it. */
  exchangeRate: z.number().positive().optional(),
  status: z.enum(TRIP_STATUSES),
  createdAt: z.iso.datetime(),
  /** Optional so trips saved before the itinerary existed stay valid. */
  stops: z.array(ItineraryStopSchema).optional(),
  planBEvents: z.array(PlanBEventSchema).optional(),
  /** The taste profile is rebuilt from these (src/core/taste.ts), so it is not stored. */
  ratings: z.array(RatingSchema).optional(),
  expenses: z.array(ExpenseSchema).optional(),
  /** Packing and to-do list (F7.4). Undefined until the user starts it. */
  checklist: z.array(ChecklistItemSchema).optional(),
})

export type Trip = z.infer<typeof TripSchema>
export type Traveler = z.infer<typeof TravelerSchema>
export type Hotel = z.infer<typeof HotelSchema>
export type ItineraryStop = z.infer<typeof ItineraryStopSchema>
export type StopStatus = ItineraryStop['status']
export type PlanBEvent = z.infer<typeof PlanBEventSchema>
export type Rating = z.infer<typeof RatingSchema>
export type Expense = z.infer<typeof ExpenseSchema>
export type ExpenseCategory = Expense['category']
export type ChecklistItem = z.infer<typeof ChecklistItemSchema>
export type ChecklistGroup = ChecklistItem['group']
