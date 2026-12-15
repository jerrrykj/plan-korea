// Pure helpers for ticket and season info: find the ticket of a place, the price label kind,
// the season of a month, and the places that suit a season.

export const SEASONS = ['spring', 'summer', 'autumn', 'winter'] as const
export type Season = (typeof SEASONS)[number]

export interface TicketLike {
  placeIds: readonly string[]
  adultKrw?: { min: number; max: number }
  seasons?: readonly Season[]
}

/** Index tickets by place id. A place listed twice keeps the first ticket. */
export function indexTickets<T extends TicketLike>(tickets: readonly T[]): Map<string, T> {
  const index = new Map<string, T>()
  for (const ticket of tickets) {
    for (const id of ticket.placeIds) if (!index.has(id)) index.set(id, ticket)
  }
  return index
}

/** How to show the adult price: free, a known amount/range, or "depends on the ride". */
export function ticketPriceKind(ticket: TicketLike): 'free' | 'price' | 'varies' {
  if (!ticket.adultKrw) return 'varies'
  return ticket.adultKrw.max === 0 ? 'free' : 'price'
}

/** Korean seasons by month (1-12): Mar-May spring, Jun-Aug summer, Sep-Nov autumn, Dec-Feb winter. */
export function seasonOfMonth(month: number): Season {
  if (month >= 3 && month <= 5) return 'spring'
  if (month >= 6 && month <= 8) return 'summer'
  if (month >= 9 && month <= 11) return 'autumn'
  return 'winter'
}

/**
 * Places for one season: those made for it first, then the all-year ones.
 * With a destination, that city's places come first inside each group.
 */
export function ticketsForSeason<T extends TicketLike & { destination: string }>(
  tickets: readonly T[],
  season: Season,
  destination?: string,
): { seasonal: T[]; allYear: T[] } {
  const byCity = (a: T, b: T) => Number(b.destination === destination) - Number(a.destination === destination)
  const seasonal = tickets.filter((t) => t.seasons?.includes(season)).sort(byCity)
  const allYear = tickets.filter((t) => !t.seasons).sort(byCity)
  return { seasonal, allYear }
}
