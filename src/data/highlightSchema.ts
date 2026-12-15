// Highlights (public/data/highlights.json), checked with zod: MICHELIN Guide 2026 picks (from the
// official lists, with the source page) and the author's famous / unusual places with a short note.
import { z } from 'zod'
import { loadDataFile } from './staticData'

export const HighlightSchema = z
  .object({
    nameEn: z.string().min(1),
    nameKo: z.string().min(1),
    /** Destination slug (src/config/destinations.ts) whose region file has the place. */
    destination: z.string().min(1),
    placeIds: z.array(z.string().min(1)).min(1),
    michelin: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal('bib')]).optional(),
    famous: z.boolean().optional(),
    unique: z.boolean().optional(),
    market: z.boolean().optional(),
    en: z.string().min(1),
    ko: z.string().min(1),
    sources: z.array(z.url()).min(1).optional(),
  })
  .refine((h) => h.michelin === undefined || h.sources !== undefined, 'a MICHELIN entry needs its source page')
  .refine((h) => h.michelin !== undefined || h.famous || h.unique, 'an entry needs at least one label')

export const HighlightFileSchema = z.object({
  checkedAt: z.iso.date(),
  entries: z.array(HighlightSchema),
})

export type HighlightEntry = z.infer<typeof HighlightSchema>

export async function loadHighlights(fetchFn: typeof fetch = fetch): Promise<HighlightEntry[]> {
  return HighlightFileSchema.parse(await loadDataFile('highlights.json', fetchFn)).entries
}
