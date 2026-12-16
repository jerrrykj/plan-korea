// Notes on itinerary stops (Plan): build them from the form, store them on a stop, add up planned spend.
// Pure, no React.
import type { ItineraryStop, StopNotes } from '../data/tripSchema'
import { StopNotesSchema } from '../data/tripSchema'

export interface StopNotesDraft {
  text: string
  dressCode: string
  link: string
  /** Typed amount in won, may contain commas. */
  budget: string
}

export const EMPTY_NOTES_DRAFT: StopNotesDraft = { text: '', dressCode: '', link: '', budget: '' }

export type NotesProblem = 'link' | 'budget'

export function draftFromNotes(notes: StopNotes | undefined): StopNotesDraft {
  return {
    text: notes?.text ?? '',
    dressCode: notes?.dressCode ?? '',
    link: notes?.link ?? '',
    budget: notes?.budget !== undefined ? String(notes.budget) : '',
  }
}

/** Valid notes (undefined when every field is empty), or the first problem. A link without a scheme gets https://. */
export function buildStopNotes(draft: StopNotesDraft): { notes: StopNotes | undefined } | { problem: NotesProblem } {
  const text = draft.text.trim().slice(0, 500)
  const dressCode = draft.dressCode.trim().slice(0, 80)
  let link = draft.link.trim()
  if (link && !/^https?:\/\//i.test(link)) link = `https://${link}`
  const budgetText = draft.budget.replace(/[,\s₩원]/g, '')
  if (budgetText && !/^\d+$/.test(budgetText)) return { problem: 'budget' }
  const notes: StopNotes = {
    ...(text ? { text } : {}),
    ...(dressCode ? { dressCode } : {}),
    ...(link ? { link } : {}),
    ...(budgetText ? { budget: Number(budgetText) } : {}),
  }
  const parsed = StopNotesSchema.safeParse(notes)
  if (!parsed.success) return { problem: parsed.error.issues.some((i) => i.path[0] === 'link') ? 'link' : 'budget' }
  return { notes: Object.keys(notes).length > 0 ? parsed.data : undefined }
}

export function setStopNotes(stops: readonly ItineraryStop[], stopId: string, notes: StopNotes | undefined): ItineraryStop[] {
  return stops.map((s) => {
    if (s.id !== stopId) return s
    if (notes) return { ...s, notes }
    const rest = { ...s }
    delete rest.notes
    return rest
  })
}

/** Planned spend of one day (or the whole trip without `day`); skipped stops do not count. */
export function plannedSpend(stops: readonly ItineraryStop[], day?: number): number {
  return stops
    .filter((s) => s.status !== 'SKIPPED' && (day === undefined || s.day === day))
    .reduce((sum, s) => sum + (s.notes?.budget ?? 0), 0)
}
