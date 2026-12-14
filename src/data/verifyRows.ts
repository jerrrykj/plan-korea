// Helpers for the local checking tool (npm run data:verify): which places to check first, what is still
// empty, and how an edit from the form changes a row of data/places-template.csv. Pure functions.

export type CsvRow = Record<string, string>

/** Columns the checking form may change. id, category and area stay as they are. */
export const EDITABLE_COLUMNS = [
  'nameKo', 'nameEn', 'cuisine', 'lat', 'lng', 'addressKo', 'priceMin', 'priceMax', 'maxGroupSize', 'soloFriendly',
  'dietary', 'englishMenu', 'reservable', 'hours', 'busyHours', 'visitMinutes', 'tags', 'naverUrl', 'noteEn', 'noteKo', 'verifiedAt',
] as const

const PRICED = new Set(['restaurant', 'cafe', 'dessert', 'bar'])

/** Important cells that are still empty (price only matters for places where people eat or drink). */
export function missingFields(row: CsvRow): string[] {
  const wanted = ['nameKo', 'lat', 'lng', 'addressKo', 'hours', 'naverUrl']
  if (PRICED.has(row.category ?? '')) wanted.push('priceMin', 'priceMax')
  return wanted.filter((col) => !(row[col] ?? '').trim())
}

export type Priority = 'sample' | 'noCoords' | 'rest'

/** Places of the sample trip first (the demo needs them), then places without coordinates, then the rest. */
export function priorityOf(row: CsvRow, sampleIds: ReadonlySet<string>): Priority {
  if (sampleIds.has(row.id ?? '')) return 'sample'
  if (!(row.lat ?? '').trim() || !(row.lng ?? '').trim()) return 'noCoords'
  return 'rest'
}

const RANK: Record<Priority, number> = { sample: 0, noCoords: 1, rest: 2 }

/** Rows in checking order; inside a group the CSV order stays. EXAMPLE rows are left out. */
export function checkingOrder(rows: readonly CsvRow[], sampleIds: ReadonlySet<string>): CsvRow[] {
  return rows
    .filter((r) => !(r.id ?? '').startsWith('EXAMPLE'))
    .map((row, index) => ({ row, index, rank: RANK[priorityOf(row, sampleIds)] }))
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .map((x) => x.row)
}

/** What to search on the map sites: the Korean name, else the Korean address, else the English name and area. */
export function searchQuery(row: CsvRow): string {
  return (row.nameKo ?? '').trim() || (row.addressKo ?? '').trim() || `${row.nameEn ?? ''} ${row.area ?? ''} Seoul`.trim()
}

/** "37.55636, 126.92365" (copied from Google Maps) -> numbers with 6 decimals; null when it is not a pair. */
export function parseLatLng(text: string): { lat: string; lng: string } | null {
  const m = /^\s*(-?\d{1,3}(?:\.\d+)?)\s*[,\s]\s*(-?\d{1,3}(?:\.\d+)?)\s*$/.exec(text)
  if (!m) return null
  return { lat: Number(m[1]).toFixed(6), lng: Number(m[2]).toFixed(6) }
}

/** The row with the form's values: only editable columns, trimmed; unknown keys are ignored. */
export function applyEdit(row: CsvRow, values: Readonly<Record<string, unknown>>): CsvRow {
  const next = { ...row }
  for (const col of EDITABLE_COLUMNS) {
    const value = values[col]
    if (typeof value === 'string') next[col] = value.replace(/\s*\n\s*/g, ' ').trim()
  }
  return next
}
