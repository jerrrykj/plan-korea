// Highlights (extra D): MICHELIN Guide picks, famous and unusual places, and what to do when a
// place is crowded. Pure: labels and tips come back as ids; the UI turns them into text.
// Michelin entries are copied only from the official 2026 lists on guide.michelin.com, never guessed.

export type MichelinLevel = 1 | 2 | 3 | 'bib'

export interface Highlight {
  placeIds: readonly string[]
  michelin?: MichelinLevel
  famous?: boolean
  unique?: boolean
  market?: boolean
  en: string
  ko: string
  sources?: readonly string[]
}

export type HighlightLabel = 'michelin3' | 'michelin2' | 'michelin1' | 'bib' | 'famous' | 'unique'

export type BusyTip = 'reserve' | 'remoteQueue' | 'offPeakMeal' | 'smallGroup' | 'takeout' | 'marketEarly' | 'sightEdges' | 'planB'

const FOOD = new Set(['restaurant', 'cafe', 'dessert', 'bar'])

/** Place id → its highlight (a place appears in one entry at most; the first wins). */
export function indexHighlights<H extends Pick<Highlight, 'placeIds'>>(list: readonly H[]): Map<string, H> {
  const index = new Map<string, H>()
  for (const h of list) for (const id of h.placeIds) if (!index.has(id)) index.set(id, h)
  return index
}

/** Badges to show, strongest first. */
export function highlightLabels(h: Pick<Highlight, 'michelin' | 'famous' | 'unique'>): HighlightLabel[] {
  const labels: HighlightLabel[] = []
  if (h.michelin === 'bib') labels.push('bib')
  else if (h.michelin) labels.push(`michelin${h.michelin}`)
  if (h.famous) labels.push('famous')
  if (h.unique) labels.push('unique')
  return labels
}

/** Sort weight: 3 stars first, then 2, 1, Bib Gourmand, then famous or unique. */
export function highlightRank(h: Pick<Highlight, 'michelin'>): number {
  if (h.michelin === 'bib') return 4
  return h.michelin ? 4 - h.michelin : 5
}

/**
 * What to do when the place is crowded, for its kind. Only places that are likely to have a line
 * get tips: a highlight, or known busy hours. Starred restaurants need a booking instead.
 */
export function busyTips(category: string, highlight?: Pick<Highlight, 'michelin' | 'market'>, hasBusyHours = false): BusyTip[] {
  if (!highlight && !hasBusyHours) return []
  if (typeof highlight?.michelin === 'number') return ['reserve', 'planB']
  if (highlight?.market) return ['marketEarly', 'smallGroup', 'planB']
  if (FOOD.has(category)) return ['remoteQueue', 'offPeakMeal', 'smallGroup', 'takeout', 'planB']
  return ['sightEdges', 'planB']
}
