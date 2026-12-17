// The user's own visit guides per place (kept on this device, localStorage). Each one replaces the
// suggested guide field by field; removing it brings the suggestion back.
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { GUIDE_FIELDS, GUIDE_TEXT_MAX, type GuideOverride } from '../core/visitGuide'

export const VISIT_GUIDES_STORAGE_KEY = 'plan-korea-visit-guides'

interface VisitGuidesState {
  byPlace: Record<string, GuideOverride>
  /** Saves the user's guide; undefined removes it (back to the suggestion). */
  save: (placeId: string, guide: GuideOverride | undefined) => void
}

/** Keeps only known fields with short text, so edited storage cannot break the app. */
function clean(stored: unknown): Record<string, GuideOverride> {
  const out: Record<string, GuideOverride> = {}
  if (!stored || typeof stored !== 'object') return out
  for (const [placeId, value] of Object.entries(stored as Record<string, unknown>)) {
    if (!value || typeof value !== 'object') continue
    const guide: GuideOverride = {}
    for (const field of GUIDE_FIELDS) {
      const text = (value as Record<string, unknown>)[field]
      if (typeof text === 'string' && text.trim()) guide[field] = text.trim().slice(0, GUIDE_TEXT_MAX)
    }
    if (Object.keys(guide).length > 0) out[placeId.slice(0, 40)] = guide
  }
  return out
}

export const useVisitGuidesStore = create<VisitGuidesState>()(
  persist(
    (set) => ({
      byPlace: {},
      save: (placeId, guide) =>
        set((s) => {
          const byPlace = { ...s.byPlace }
          if (guide) byPlace[placeId] = guide
          else delete byPlace[placeId]
          return { byPlace }
        }),
    }),
    {
      name: VISIT_GUIDES_STORAGE_KEY,
      version: 1,
      merge: (stored, current) => ({ ...current, byPlace: clean((stored as { byPlace?: unknown } | undefined)?.byPlace) }),
    },
  ),
)
