// Address -> coordinates with OpenStreetMap Nominatim (free, no key). Pure parts only:
// the queries to try, the request URL and reading the answer. The fetch lives in the UI hook.
// Nominatim policy: no autocomplete, at most 1 request per second; the app asks only on a button press.

export interface GeocodeHit {
  lat: number
  lng: number
  label: string
}

export const NOMINATIM_SEARCH = 'https://nominatim.openstreetmap.org/search'

/**
 * Queries to try in order: the full address, the address without the building number
 * ("세종대로 110" -> "세종대로", street level), then the hotel name. Empty parts are skipped.
 */
export function addressQueries(address: string, hotelName = ''): string[] {
  const full = address.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim()
  const queries: string[] = []
  if (full) queries.push(full)
  const street = full.replace(/\s+[\d-]+(번지)?$/, '').trim()
  if (street && street !== full) queries.push(street)
  const name = hotelName.trim()
  if (name) queries.push(name)
  return [...new Set(queries)]
}

export function nominatimUrl(query: string, language: string): string {
  const params = new URLSearchParams({
    q: query,
    format: 'jsonv2',
    limit: '1',
    countrycodes: 'kr',
    'accept-language': language,
  })
  return `${NOMINATIM_SEARCH}?${params}`
}

/** First result of a Nominatim answer, or null when there is none or it is malformed. */
export function parseNominatim(answer: unknown): GeocodeHit | null {
  if (!Array.isArray(answer) || answer.length === 0) return null
  const first = answer[0] as { lat?: unknown; lon?: unknown; display_name?: unknown }
  const lat = Number(first.lat)
  const lng = Number(first.lon)
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
  return { lat, lng, label: typeof first.display_name === 'string' ? first.display_name : '' }
}
