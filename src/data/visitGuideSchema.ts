// Suggested visit guides (public/data/visit-guides.json), checked with zod: what to do, a photo idea,
// what to wear and what to eat at a place. Written for Plan Korea as tips, not checked on site;
// the user can change each one on the device (src/store/visitGuidesStore.ts).
import { z } from 'zod'
import { loadDataFile } from './staticData'

const LocalTextSchema = z.object({ en: z.string().trim().min(1), ko: z.string().trim().min(1) })

export const VisitGuideSchema = z.object({
  id: z.string().min(1),
  placeIds: z.array(z.string().min(1)).min(1),
  todo: LocalTextSchema.optional(),
  photo: LocalTextSchema.optional(),
  wear: LocalTextSchema.optional(),
  eat: LocalTextSchema.optional(),
})

export const VisitGuideListSchema = z
  .array(VisitGuideSchema)
  .refine((list) => new Set(list.map((g) => g.id)).size === list.length, 'guide ids must be unique')

export type VisitGuide = z.infer<typeof VisitGuideSchema>

export async function loadVisitGuides(fetchFn: typeof fetch = fetch): Promise<VisitGuide[]> {
  return VisitGuideListSchema.parse(await loadDataFile('visit-guides.json', fetchFn))
}
