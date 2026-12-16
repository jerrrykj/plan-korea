// Deals for visitors (proposal M13: F13.1-F13.3), loaded from public/data/deals.json and checked with zod.
// F13.3: every deal comes from an official page that was read on `lastChecked`; nothing is written from
// memory. Prices are only those printed on that page.
import { z } from 'zod'
import { loadDataFile } from './staticData'

export const DEAL_CATEGORIES = ['transport', 'attractions', 'shopping', 'food'] as const

const Text = z.object({ title: z.string().min(1), body: z.string().min(1).max(400) })

export const DealSchema = z
  .object({
    id: z.string().min(1),
    category: z.enum(DEAL_CATEGORIES),
    /** Destination slug (src/config/destinations.ts), null = nationwide. */
    city: z.string().min(1).nullable(),
    en: Text,
    ko: Text,
    sourceUrl: z.url({ protocol: /^https$/ }),
    /** Left out = already running. */
    validFrom: z.iso.date().optional(),
    /** Left out = no end date on the official page. */
    validUntil: z.iso.date().optional(),
    lastChecked: z.iso.date(),
  })
  .refine((d) => !d.validFrom || !d.validUntil || d.validFrom <= d.validUntil, 'validFrom must not be after validUntil')

export const DealListSchema = z
  .array(DealSchema)
  .refine((list) => new Set(list.map((d) => d.id)).size === list.length, 'deal ids must be unique')

export type Deal = z.infer<typeof DealSchema>
export type DealCategory = Deal['category']

export async function loadDeals(fetchFn: typeof fetch = fetch): Promise<Deal[]> {
  return DealListSchema.parse(await loadDataFile('deals.json', fetchFn))
}
