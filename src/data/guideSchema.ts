// Arrival Guide data (proposal M7: F7.1-F7.3), loaded from public/data/guide.json and checked with zod.
// Every item needs at least one official source link. `lastChecked` is filled in by hand after
// reading the source; items without it are shown as "not checked yet".
import { z } from 'zod'
import { loadDataFile } from './staticData'
import { CHECKLIST_GROUPS } from './tripSchema'

export const GUIDE_STAGES = ['BEFORE_FLIGHT', 'AIRPORT', 'DAY_1', 'DURING', 'BEFORE_RETURN'] as const

const Text = z.object({ title: z.string().min(1), body: z.string().min(1) })

export const GuideItemSchema = z.object({
  id: z.string().min(1),
  stage: z.enum(GUIDE_STAGES),
  en: Text,
  ko: Text,
  sources: z.array(z.object({ label: z.string().min(1), url: z.url({ protocol: /^https$/ }) })).min(1),
  lastChecked: z.iso.date().optional(),
  /** Checklist item this step belongs to (built-in key under checklist.items). */
  checklist: z.object({ group: z.enum(CHECKLIST_GROUPS), textKey: z.string().min(1) }).optional(),
})

export const GuideListSchema = z
  .array(GuideItemSchema)
  .refine((list) => new Set(list.map((i) => i.id)).size === list.length, 'guide ids must be unique')

export type GuideItem = z.infer<typeof GuideItemSchema>
export type GuideStage = GuideItem['stage']

export async function loadGuide(fetchFn: typeof fetch = fetch): Promise<GuideItem[]> {
  return GuideListSchema.parse(await loadDataFile('guide.json', fetchFn))
}
