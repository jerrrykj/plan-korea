// Controlled vocabularies for place data (proposal 4.1 and data/places-columns.md).
// Imports use explicit .ts extensions so the Node data script can run this file directly.

export const CATEGORIES = ['restaurant', 'cafe', 'dessert', 'bar', 'sight', 'shopping', 'activity'] as const
export type Category = (typeof CATEGORIES)[number]

export const CUISINES = [
  'korean', 'bbq', 'chicken', 'noodles', 'seafood', 'japanese', 'chinese', 'asian', 'western', 'cafe', 'dessert', 'bar',
] as const

export const DIETARY = ['vegetarian', 'halal', 'mild'] as const

export const TAGS = [
  'quiet', 'cozy', 'group-friendly', 'photo-spot', 'late-night', 'view', 'night-view', 'long-queue',
  'brunch', 'bakery', 'dessert', 'history', 'indoor', 'outdoor', 'rooftop', 'kid-friendly', 'date-spot',
] as const

export const PLACE_SOURCES = ['curated', 'public', 'user'] as const

/** Default visit length (minutes) when the CSV leaves visitMinutes empty. */
export const DEFAULT_VISIT_MINUTES: Readonly<Record<Category, number>> = {
  restaurant: 60,
  cafe: 45,
  dessert: 45,
  bar: 90,
  sight: 90,
  shopping: 60,
  activity: 120,
}

/** Bounding box of South Korea incl. Jeju and Ulleungdo (proposal 5.3). */
export const KOREA_BOUNDS = { minLat: 33, maxLat: 39, minLng: 124, maxLng: 132 } as const
