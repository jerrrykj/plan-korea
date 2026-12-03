// Arrival Guide data (proposal M7: F7.1-F7.3), loaded from public/data/guide.json and checked with zod.
// Every item needs at least one official source link. `lastChecked` is filled in by hand after
// reading the source; items without it are shown as "not checked yet".
import { z } from 'zod'

export const GUIDE_STAGES = ['BEFORE_FLIGHT', 'AIRPORT', 'DAY_1', 'DURING', 'BEFORE_RETURN'] as const

const Text = z.object({ title: z.string().min(1), body: z.string().min(1) })

export const GuideItemSchema = z.object({
  id: z.string().min(1),
  stage: z.enum(GUIDE_STAGES),
  en: Text,
  ko: Text,
  sources: z.array(z.object({ label: z.string().min(1), url: z.url({ protocol: /^https$/ }) })).min(1),
  lastChecked: z.iso.date().optional(),
})

export const GuideListSchema = z
  .array(GuideItemSchema)
  .refine((list) => new Set(list.map((i) => i.id)).size === list.length, 'guide ids must be unique')

export type GuideItem = z.infer<typeof GuideItemSchema>
export type GuideStage = GuideItem['stage']

export const GUIDE_URL = `${import.meta.env.BASE_URL}data/guide.json`

export async function loadGuide(fetchFn: typeof fetch = fetch): Promise<GuideItem[]> {
  const response = await fetchFn(GUIDE_URL)
  if (!response.ok) throw new Error(`Could not load the guide (HTTP ${response.status})`)
  return GuideListSchema.parse(await response.json())
}
