// Map settings: OpenStreetMap tiles (free, no API key) and the default distance origin.
import type { LatLng } from '../core/geo'

// One host (not a/b/c subdomains), as OpenStreetMap now asks; index.html preconnects to it.
export const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
export const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

/** Used for distances until the user shares their location (the hotel will replace it in Step 6). */
export const DEFAULT_ORIGIN: LatLng = { lat: 37.5663, lng: 126.9779 } // Seoul City Hall

export const DETAIL_ZOOM = 15

/** Public places (Tier B, thousands) are drawn only from this zoom (about a neighbourhood) ... */
export const PUBLIC_MIN_ZOOM = 14
/** ... and only those in view, at most this many, so the map stays fast. */
export const MAX_PUBLIC_MARKERS = 400
