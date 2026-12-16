// Deals for visitors (proposal F13.2). Pure, no React.
// Expired deals are hidden; deals ending within 7 days are labeled; deals that have not started yet
// are shown last with their start date.
import type { Deal, DealCategory } from '../data/dealSchema'
import { daysBetween } from './dates'

export const ENDING_SOON_DAYS = 7

export type DealStatus = 'upcoming' | 'active' | 'endingSoon' | 'expired'

export function dealStatus(deal: Pick<Deal, 'validFrom' | 'validUntil'>, today: string): DealStatus {
  if (deal.validUntil && deal.validUntil < today) return 'expired'
  if (deal.validFrom && deal.validFrom > today) return 'upcoming'
  if (deal.validUntil && daysBetween(today, deal.validUntil) <= ENDING_SOON_DAYS) return 'endingSoon'
  return 'active'
}

const ORDER: Record<Exclude<DealStatus, 'expired'>, number> = { endingSoon: 0, active: 1, upcoming: 2 }

export interface ShownDeal {
  deal: Deal
  status: Exclude<DealStatus, 'expired'>
  /** Days left until validUntil (endingSoon), or until validFrom (upcoming). */
  days: number | null
}

/** Deals to show today, optionally one category: ending soon first, then running, then upcoming. */
export function visibleDeals(deals: readonly Deal[], today: string, category?: DealCategory): ShownDeal[] {
  const shown: ShownDeal[] = []
  for (const deal of deals) {
    if (category && deal.category !== category) continue
    const status = dealStatus(deal, today)
    if (status === 'expired') continue
    const days =
      status === 'endingSoon' ? daysBetween(today, deal.validUntil!) : status === 'upcoming' ? daysBetween(today, deal.validFrom!) : null
    shown.push({ deal, status, days })
  }
  return shown.sort((a, b) => ORDER[a.status] - ORDER[b.status] || (a.days ?? 0) - (b.days ?? 0) || a.deal.id.localeCompare(b.deal.id))
}
