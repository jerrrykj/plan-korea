// zod schema for a Place (proposal 4.1 Place + PlaceRestaurantFields).
import { z } from 'zod'
import { CATEGORIES, CUISINES, DIETARY, KOREA_BOUNDS, PLACE_SOURCES, TAGS } from './vocabulary.ts'

/** "HH:mm". Hours up to 47 so a close time after midnight can be written as e.g. "26:00". */
const TIME = z.string().regex(/^([0-3]\d|4[0-7]):[0-5]\d$/, 'time must look like HH:mm')

const timeToMinutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))

export const TimeRangeSchema = z
  .object({ open: TIME, close: TIME })
  .refine((r) => timeToMinutes(r.close) > timeToMinutes(r.open), 'close must be after open')

const WEEKDAY = z.enum(['0', '1', '2', '3', '4', '5', '6']) // 0 = Sunday

/** Per weekday. A missing day = unknown; an empty list = closed that day. */
export const OpeningHoursSchema = z.partialRecord(WEEKDAY, z.array(TimeRangeSchema))

export const PlaceSchema = z
  .object({
    id: z.string().regex(/^[A-Z]{2,3}-\d{3,9}$/, 'id must look like SC-001 (public data: KT-1234567)'),
    source: z.enum(PLACE_SOURCES),
    nameKo: z.string().min(1),
    nameEn: z.string().min(1),
    category: z.enum(CATEGORIES),
    priceLevel: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).optional(),
    lat: z.number().min(KOREA_BOUNDS.minLat).max(KOREA_BOUNDS.maxLat),
    lng: z.number().min(KOREA_BOUNDS.minLng).max(KOREA_BOUNDS.maxLng),
    area: z.string().min(1).optional(),
    addressKo: z.string().min(1).optional(),
    hours: OpeningHoursSchema,
    busyHours: z.array(z.number().int().min(0).max(23)).optional(),
    visitMinutes: z.number().int().positive(),
    tags: z.array(z.enum(TAGS)),
    verifiedAt: z.iso.date().optional(),
    sourceUrl: z.url().optional(),
    // Restaurant finder fields
    cuisine: z.enum(CUISINES).optional(),
    pricePerPerson: z
      .object({ min: z.number().int().min(0), max: z.number().int().min(0) })
      .refine((p) => p.min <= p.max, 'priceMin must not be larger than priceMax')
      .optional(),
    maxGroupSize: z.number().int().positive().optional(),
    soloFriendly: z.boolean().optional(),
    dietary: z.array(z.enum(DIETARY)).optional(),
    englishMenu: z.boolean().optional(),
    reservable: z.boolean().optional(),
    naverUrl: z.url().optional(),
    noteEn: z.string().optional(),
    noteKo: z.string().optional(),
  })
  .strict()

export type Place = z.infer<typeof PlaceSchema>
export type OpeningHours = z.infer<typeof OpeningHoursSchema>

export const PlaceListSchema = z
  .array(PlaceSchema)
  .refine((list) => new Set(list.map((p) => p.id)).size === list.length, 'place ids must be unique')
