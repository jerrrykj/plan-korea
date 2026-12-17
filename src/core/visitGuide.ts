// Visit guide per place: what to do there, a photo idea, what to wear, what to eat there, plus
// places to eat nearby (picked from the loaded data) and a link to see what people post.
// Suggested guides come from public/data/visit-guides.json; the user can change them on the device.
// Pure, no React.
import { haversineMeters, WALK_METERS_PER_MINUTE } from './geo'
import type { Place } from '../data/placeSchema'

export const GUIDE_FIELDS = ['todo', 'photo', 'wear', 'eat'] as const
export type GuideField = (typeof GUIDE_FIELDS)[number]

/** Text in both UI languages. */
export interface LocalText {
  en: string
  ko: string
}

/** Suggested guide as stored in the data file (every field optional except the place ids). */
export type SuggestedGuide = { placeIds: readonly string[] } & Partial<Record<GuideField, LocalText>>

/** The user's own guide for one place: replaces the suggestion field by field (empty = not set). */
export type GuideOverride = Partial<Record<GuideField, string>>

export const GUIDE_TEXT_MAX = 300

export interface ResolvedGuide {
  fields: Partial<Record<GuideField, string>>
  /** True when the user changed at least one field. */
  edited: boolean
  /** True when the app has a suggestion for this place. */
  suggested: boolean
}

/** The guide to show: the user's text where set, else the suggestion in the UI language (Korean falls back to English). */
export function resolveGuide(suggested: SuggestedGuide | undefined, override: GuideOverride | undefined, lang: string): ResolvedGuide {
  const fields: Partial<Record<GuideField, string>> = {}
  for (const field of GUIDE_FIELDS) {
    const own = override?.[field]?.trim()
    const text = suggested?.[field]
    const fromData = text ? (lang === 'ko' ? text.ko || text.en : text.en || text.ko) : undefined
    const value = own || fromData
    if (value) fields[field] = value
  }
  return { fields, edited: !!override && Object.values(override).some((v) => v?.trim()), suggested: !!suggested }
}

/** Clean the editor text into an override; undefined when every field is empty (back to the suggestion). */
export function buildGuideOverride(draft: Partial<Record<GuideField, string>>): GuideOverride | undefined {
  const out: GuideOverride = {}
  for (const field of GUIDE_FIELDS) {
    const text = draft[field]?.trim().slice(0, GUIDE_TEXT_MAX)
    if (text) out[field] = text
  }
  return Object.keys(out).length > 0 ? out : undefined
}

/** Text the editor starts with: what is shown now, so the user edits the suggestion instead of a blank box. */
export function guideDraft(resolved: ResolvedGuide): Record<GuideField, string> {
  return { todo: resolved.fields.todo ?? '', photo: resolved.fields.photo ?? '', wear: resolved.fields.wear ?? '', eat: resolved.fields.eat ?? '' }
}

/** An override equal to the suggestion stores nothing, so later data updates still reach the user. */
export function stripSuggested(override: GuideOverride | undefined, suggested: SuggestedGuide | undefined, lang: string): GuideOverride | undefined {
  if (!override) return undefined
  const out: GuideOverride = {}
  for (const field of GUIDE_FIELDS) {
    const own = override[field]
    const text = suggested?.[field]
    const fromData = text ? (lang === 'ko' ? text.ko || text.en : text.en || text.ko) : undefined
    if (own && own !== fromData) out[field] = own
  }
  return Object.keys(out).length > 0 ? out : undefined
}

export interface NearbyEat {
  place: Place
  meters: number
  walkMinutes: number
}

const EAT_CATEGORIES = new Set<Place['category']>(['restaurant', 'cafe', 'dessert'])

/** Places to eat within a short walk, nearest first; checked (curated) places before public ones at the same distance band. */
export function nearbyEats(place: Place, places: readonly Place[], max = 3, radiusM = 700): NearbyEat[] {
  return places
    .filter((p) => p.id !== place.id && EAT_CATEGORIES.has(p.category))
    .map((p) => ({ place: p, meters: haversineMeters(place, p) }))
    .filter((e) => e.meters <= radiusM)
    .sort((a, b) => band(a) - band(b) || a.meters - b.meters)
    .slice(0, max)
    .map((e) => ({ ...e, walkMinutes: Math.max(1, Math.round(e.meters / WALK_METERS_PER_MINUTE)) }))
}

/** Curated places win inside the same 200 m band, so a known place is not hidden by a closer unknown one. */
const band = (e: { place: Place; meters: number }): number => Math.floor(e.meters / 200) * 2 + (e.place.source === 'public' ? 1 : 0)

/** TikTok search for the place's Korean name: a link only, nothing is downloaded or embedded. */
export function tiktokSearchUrl(place: Pick<Place, 'nameKo'>): string {
  return `https://www.tiktok.com/search?q=${encodeURIComponent(place.nameKo)}`
}
