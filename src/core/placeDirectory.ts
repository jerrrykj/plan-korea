// Places list (directory): search and category filter, then group by area, biggest area first.
// Pure functions, no React. Used by the Places page in Explore.
import type { Category } from '../data/vocabulary'

/** The few place fields the directory needs (a Place has all of them). */
export interface DirectoryPlace {
  id: string
  nameEn: string
  nameKo: string
  category: Category
  area?: string
  addressKo?: string
  addressEn?: string
}

export interface DirectoryQuery {
  /** Free text; matches English or Korean name, area or address. Spaces and case are ignored. */
  text: string
  /** Empty = every category. */
  categories: readonly Category[]
}

export interface AreaGroup<P extends DirectoryPlace> {
  /** null = places without an area. */
  area: string | null
  places: P[]
}

/** Lower case, no spaces: "Cafe Onion" and "cafeonion", "연남 동" and "연남동" match. */
function normalize(text: string): string {
  return text.toLowerCase().replace(/\s+/g, '')
}

export function matchesQuery(place: DirectoryPlace, query: DirectoryQuery): boolean {
  if (query.categories.length > 0 && !query.categories.includes(place.category)) return false
  const needle = normalize(query.text)
  if (!needle) return true
  return [place.nameEn, place.nameKo, place.area, place.addressEn, place.addressKo].some(
    (field) => field !== undefined && normalize(field).includes(needle),
  )
}

/**
 * Filters, then groups by area: areas with more places first (ties by name), places by name inside,
 * and places without an area in one last group.
 */
export function groupByArea<P extends DirectoryPlace>(
  places: readonly P[],
  query: DirectoryQuery,
  nameOf: (place: P) => string,
): AreaGroup<P>[] {
  const groups = new Map<string | null, P[]>()
  for (const place of places) {
    if (!matchesQuery(place, query)) continue
    const key = place.area?.trim() || null
    const list = groups.get(key)
    if (list) list.push(place)
    else groups.set(key, [place])
  }
  return [...groups.entries()]
    .map(([area, list]) => ({ area, places: [...list].sort((a, b) => nameOf(a).localeCompare(nameOf(b))) }))
    .sort((a, b) => {
      if (a.area === null || b.area === null) return a.area === null ? 1 : -1
      return b.places.length - a.places.length || a.area.localeCompare(b.area)
    })
}

/** How many places each category has (for the chip counts), after the text search only. */
export function categoryCounts(places: readonly DirectoryPlace[], text: string): Partial<Record<Category, number>> {
  const counts: Partial<Record<Category, number>> = {}
  for (const place of places) {
    if (!matchesQuery(place, { text, categories: [] })) continue
    counts[place.category] = (counts[place.category] ?? 0) + 1
  }
  return counts
}

/**
 * Keeps at most `max` places in total, in group order, so a long list (with public data: thousands)
 * stays fast. `hidden` = how many places were cut; the user narrows the list with search or categories.
 */
export function limitGroups<P extends DirectoryPlace>(groups: readonly AreaGroup<P>[], max: number): { groups: AreaGroup<P>[]; hidden: number } {
  let left = max
  let hidden = 0
  const kept: AreaGroup<P>[] = []
  for (const group of groups) {
    const take = Math.max(0, Math.min(left, group.places.length))
    hidden += group.places.length - take
    left -= take
    if (take > 0) kept.push({ area: group.area, places: group.places.slice(0, take) })
  }
  return { groups: kept, hidden }
}
