// Turns one record of the Korea Tourism Organization English API (EngService2 areaBasedList2)
// into a public place (Tier B, proposal 5.7). Used by scripts/fetch-public-data.ts.
// Imports use explicit .ts extensions so the Node script can run this file directly.
import { DEFAULT_VISIT_MINUTES, KOREA_BOUNDS, type Category } from './vocabulary.ts'

/** The fields of an API record that the app keeps. All values come as strings. */
export interface KtoItem {
  contentid: string
  contenttypeid: string
  title: string
  mapx?: string
  mapy?: string
  cat3?: string
}

/** English API content types the app uses (others, e.g. hotels and festivals, are skipped). */
export const KTO_CONTENT_TYPES: Readonly<Record<string, Category>> = {
  '76': 'sight', // tourist attractions
  '78': 'sight', // cultural facilities
  '75': 'activity', // leisure / sports
  '79': 'shopping',
  '82': 'restaurant', // food
}

/** Food sub-categories (cat3) that map to a cuisine, or to the cafe category. */
const FOOD_CAT3: Readonly<Record<string, { category?: Category; cuisine: string }>> = {
  A05020100: { cuisine: 'korean' },
  A05020200: { cuisine: 'western' },
  A05020300: { cuisine: 'japanese' },
  A05020400: { cuisine: 'chinese' },
  A05020900: { category: 'cafe', cuisine: 'cafe' },
}

const HANGUL = /[가-힣]/

/** Splits "Gyeongbokgung Palace (경복궁)" or "Name / 이름" into English and Korean names. */
export function splitTitle(title: string): { nameEn: string; nameKo: string } {
  const clean = title.trim().replace(/\s+/g, ' ')
  const paren = /^(.+?)\s*\(([^()]+)\)\s*$/.exec(clean)
  if (paren && HANGUL.test(paren[2]!) && !HANGUL.test(paren[1]!)) return { nameEn: paren[1]!, nameKo: paren[2]!.trim() }
  const slash = clean.split(' / ')
  if (slash.length === 2 && HANGUL.test(slash[1]!) && !HANGUL.test(slash[0]!)) {
    return { nameEn: slash[0]!.trim(), nameKo: slash[1]!.trim() }
  }
  // No Korean part: the English title is used for both (Naver Map also finds English names).
  return { nameEn: clean, nameKo: clean }
}

/** A plain object ready for PlaceSchema, or null when the record cannot be used. */
export function ktoItemToPlace(item: KtoItem): Record<string, unknown> | null {
  const base = KTO_CONTENT_TYPES[item.contenttypeid]
  const lat = Number(item.mapy)
  const lng = Number(item.mapx)
  if (!base || !/^\d+$/.test(item.contentid) || !item.title?.trim()) return null
  if (!(lat >= KOREA_BOUNDS.minLat && lat <= KOREA_BOUNDS.maxLat && lng >= KOREA_BOUNDS.minLng && lng <= KOREA_BOUNDS.maxLng)) {
    return null
  }
  const food = base === 'restaurant' && item.cat3 ? FOOD_CAT3[item.cat3] : undefined
  const category = food?.category ?? base
  return {
    id: `KT-${item.contentid}`,
    source: 'public',
    ...splitTitle(item.title),
    category,
    lat: Math.round(lat * 1e6) / 1e6,
    lng: Math.round(lng * 1e6) / 1e6,
    hours: {},
    visitMinutes: DEFAULT_VISIT_MINUTES[category],
    tags: [],
    ...(food ? { cuisine: food.cuisine } : {}),
  }
}
