// Phrasebook data (proposal 4.1 Phrase, F8.1), loaded from public/data/phrases.json and checked with zod.
import { z } from 'zod'
import { loadDataFile } from './staticData'

export const PHRASE_TOPICS = ['basics', 'restaurant', 'cafe', 'transport', 'shopping', 'hotel', 'emergency'] as const

export const PhraseSchema = z.object({
  id: z.string().min(1),
  topic: z.enum(PHRASE_TOPICS),
  ko: z.string().min(1),
  romanization: z.string().min(1),
  /** Meaning in English (the Visitor UI language). */
  en: z.string().min(1),
})

export const PhraseListSchema = z
  .array(PhraseSchema)
  .refine((list) => new Set(list.map((p) => p.id)).size === list.length, 'phrase ids must be unique')

export type Phrase = z.infer<typeof PhraseSchema>
export type PhraseTopic = Phrase['topic']

export async function loadPhrases(fetchFn: typeof fetch = fetch): Promise<Phrase[]> {
  return PhraseListSchema.parse(await loadDataFile('phrases.json', fetchFn))
}
