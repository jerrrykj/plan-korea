// Ticket and booking info for popular sights (public/data/tickets.json), checked with zod.
// Entered by hand from official sites and travel guides; every entry keeps its sources and the
// date it was checked. The app only links out: no ticket is sold inside it (proposal 2.3).
import { z } from 'zod'
import { SEASONS } from '../core/tickets'
import { loadDataFile } from './staticData'

/** free: no ticket. onsite: buy at the gate. online: booking ahead is better. reservation: required. */
export const BOOKING_KINDS = ['free', 'onsite', 'online', 'reservation'] as const
export type BookingKind = (typeof BOOKING_KINDS)[number]

export const TicketSchema = z.object({
  id: z.string().min(1),
  nameEn: z.string().min(1),
  nameKo: z.string().min(1),
  /** Destination slug (src/config/destinations.ts) the trip goes from. */
  destination: z.string().min(1),
  /** Best seasons; left out = good all year. */
  seasons: z.array(z.enum(SEASONS)).min(1).optional(),
  placeIds: z.array(z.string().min(1)).min(1),
  /** Where the place is (from its first place id), used to match a Wikipedia photo. */
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
  /** Adult price in KRW; left out when it depends on the ride or route. */
  adultKrw: z
    .object({ min: z.number().int().min(0), max: z.number().int().min(0) })
    .refine((r) => r.min <= r.max, 'min must not be above max')
    .optional(),
  booking: z.enum(BOOKING_KINDS),
  officialUrl: z.url(),
  en: z.string().min(1),
  ko: z.string().min(1),
  sources: z.array(z.url()).min(1),
  checkedAt: z.iso.date(),
})

export const TicketListSchema = z
  .array(TicketSchema)
  .refine((list) => new Set(list.map((t) => t.id)).size === list.length, 'ticket ids must be unique')

export type Ticket = z.infer<typeof TicketSchema>

export async function loadTickets(fetchFn: typeof fetch = fetch): Promise<Ticket[]> {
  return TicketListSchema.parse(await loadDataFile('tickets.json', fetchFn))
}
