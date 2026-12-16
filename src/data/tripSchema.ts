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
/** Notes the user keeps on a stop (Plan): free text, dress code, a trend or booking link, planned spend. */
export const StopNotesSchema = z.object({
  text: z.string().min(1).max(500).optional(),
  dressCode: z.string().min(1).max(80).optional(),
  link: z.url({ protocol: /^https?$/ }).optional(),
  /** Planned spend for the whole group at this stop, in KRW. */
  budget: z.number().int().min(0).max(10_000_000).optional(),
})

export const ItineraryStopSchema = z.object({
  id: z.string().min(1),
  placeId: z.string().min(1),
  day: z.number().int().min(1),
  order: z.number().int().min(0),
  /** Locked stops stay on their day when Auto-plan runs. */
  locked: z.boolean(),
  /** F4.7: start at this time ("HH:mm"); setting it also locks the stop to its day. */
  fixedTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
  /** True for a meal stop inserted by Auto-plan (removed and re-chosen on the next run). */
  isMeal: z.boolean(),
  status: z.enum(STOP_STATUSES),
  replacedById: z.string().min(1).optional(),
  notes: StopNotesSchema.optional(),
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
    /** Set on every save; when two phones have the same expense, the newer one wins (expense sync). */
    updatedAt: z.iso.datetime().optional(),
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

export const TREND_PLATFORMS = ['tiktok', 'instagram', 'youtube', 'other'] as const
export const TREND_TYPES = ['POSE', 'ANGLE', 'OUTFIT', 'TRANSITION', 'FOOD_SHOT', 'OTHER'] as const
export const TREND_STATUSES = ['TO_SHOOT', 'SHOT'] as const

/** Proposal 4.1 TrendRef (F12.1, F12.2): a link only; the app never downloads or embeds the video. */
export const TrendRefSchema = z.object({
  id: z.string().min(1),
  placeId: z.string().min(1),
  url: z.url({ protocol: /^https?$/ }),
  platform: z.enum(TREND_PLATFORMS),
  type: z.enum(TREND_TYPES),
  note: z.string().max(300).optional(),
  hashtags: z.array(z.string().min(2).max(60)).max(20),
  status: z.enum(TREND_STATUSES),
  createdAt: z.iso.datetime(),
})

/** Proposal 4.1 PhotoMeta (F12.4-F12.7). The image itself is in IndexedDB under the same id. */
export const PhotoMetaSchema = z.object({
  id: z.string().min(1),
  /** Undefined = in the "Unassigned" tray. */
  placeId: z.string().min(1).optional(),
  day: z.number().int().min(1).optional(),
  /** Camera clock time from EXIF, "YYYY-MM-DDTHH:mm:ss" without time zone. */
  takenAt: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/).optional(),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
  trendId: z.string().min(1).optional(),
  /** Left out = photo (data saved before videos were allowed). */
  kind: z.enum(['photo', 'video']).optional(),
  /** Video length in seconds. */
  durationS: z.number().positive().optional(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  bytes: z.number().int().nonnegative(),
  favorite: z.boolean(),
  addedAt: z.iso.datetime(),
})

/**
 * groupKey: the same on every phone of the group (the organizer's trip id).
 * meId: who uses this phone. lastSentAt: when "Send my expenses" last made a code.
 */
export const ExpenseSyncSchema = z.object({
  groupKey: z.string().min(1),
  meId: z.string().min(1).optional(),
  lastSentAt: z.iso.datetime().optional(),
})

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
  /** Memories (M12): trend links and photo metadata per place. */
  trends: z.array(TrendRefSchema).optional(),
  photos: z.array(PhotoMetaSchema).optional(),
  /** Expense sync between phones (this device only, never shared). */
  sync: ExpenseSyncSchema.optional(),
})

export type Trip = z.infer<typeof TripSchema>
export type Traveler = z.infer<typeof TravelerSchema>
export type Hotel = z.infer<typeof HotelSchema>
export type ItineraryStop = z.infer<typeof ItineraryStopSchema>
export type StopStatus = ItineraryStop['status']
export type PlanBEvent = z.infer<typeof PlanBEventSchema>
export type Rating = z.infer<typeof RatingSchema>
export type StopNotes = z.infer<typeof StopNotesSchema>
export type Expense = z.infer<typeof ExpenseSchema>
export type ExpenseCategory = Expense['category']
export type ChecklistItem = z.infer<typeof ChecklistItemSchema>
export type ChecklistGroup = ChecklistItem['group']
export type TrendRef = z.infer<typeof TrendRefSchema>
export type TrendType = TrendRef['type']
export type TrendPlatform = TrendRef['platform']
export type PhotoMeta = z.infer<typeof PhotoMetaSchema>
export type ExpenseSync = z.infer<typeof ExpenseSyncSchema>
