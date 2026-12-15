// Geographic helpers (pure, no React). Proposal 7.2: geo.ts = haversine + travel time (travel time comes with M4).

export interface LatLng {
  lat: number
  lng: number
}

const EARTH_RADIUS_M = 6_371_000
const toRad = (deg: number) => (deg * Math.PI) / 180

/** Straight-line distance in meters between two points on Earth (haversine formula). */
export function haversineMeters(a: LatLng, b: LatLng): number {
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)))
}

export interface WithDistance<T> {
  item: T
  distanceM: number
}

/** Items sorted nearest-first from `origin`. Ties keep their original order. Does not mutate the input. */
export function sortByDistance<T extends LatLng>(items: readonly T[], origin: LatLng): WithDistance<T>[] {
  return items
    .map((item) => ({ item, distanceM: haversineMeters(origin, item) }))
    .sort((a, b) => a.distanceM - b.distanceM)
}

/** "350 m" under 1 km, "1.2 km" under 10 km, "12 km" above. Same text works in English and Korean. */
export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters / 10) * 10} m`
  const km = meters / 1000
  return km < 10 ? `${km.toFixed(1)} km` : `${Math.round(km)} km`
}

/** Proposal F4.1: straight line x 1.3 detour factor, walking at 4.5 km/h (75 m per minute). */
export const DETOUR_FACTOR = 1.3
export const WALK_METERS_PER_MINUTE = 4500 / 60

export function walkingMinutes(distanceM: number): number {
  return Math.round((distanceM * DETOUR_FACTOR) / WALK_METERS_PER_MINUTE)
}

/** F4.1: walk up to 1.5 km (after the detour factor); beyond that, transit = 10 min overhead + 25 km/h. */
export const WALK_LIMIT_M = 1500
export const TRANSIT_OVERHEAD_MINUTES = 10
export const TRANSIT_METERS_PER_MINUTE = 25_000 / 60

export type TravelMode = 'walk' | 'transit'

export interface TravelEstimate {
  mode: TravelMode
  minutes: number
}

/** Estimated door-to-door time between two points, without any external API. */
export function travelEstimate(a: LatLng, b: LatLng): TravelEstimate {
  const routeM = haversineMeters(a, b) * DETOUR_FACTOR
  if (routeM <= WALK_LIMIT_M) return { mode: 'walk', minutes: Math.round(routeM / WALK_METERS_PER_MINUTE) }
  return { mode: 'transit', minutes: Math.round(TRANSIT_OVERHEAD_MINUTES + routeM / TRANSIT_METERS_PER_MINUTE) }
}

export interface Box {
  south: number
  west: number
  north: number
  east: number
}

/** Up to `max` items inside `box`, nearest to the box center first (used to draw only the markers in view). */
export function pickInBox<T extends LatLng>(items: readonly T[], box: Box, max: number): T[] {
  const inside = items.filter(
    (item) => item.lat >= box.south && item.lat <= box.north && item.lng >= box.west && item.lng <= box.east,
  )
  if (inside.length <= max) return inside
  const center = { lat: (box.south + box.north) / 2, lng: (box.west + box.east) / 2 }
  // Squared degree distance is enough to rank points this close together.
  const d = (p: LatLng) => (p.lat - center.lat) ** 2 + (p.lng - center.lng) ** 2
  return [...inside].sort((a, b) => d(a) - d(b)).slice(0, max)
}
