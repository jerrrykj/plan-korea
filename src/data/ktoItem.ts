// Turns one record of the Korea Tourism Organization APIs (areaBasedList2) into a public place
// (Tier B, proposal 5.7): the English API (EngService2) for sights, shopping and food, and the Korean
// API (KorService2) for restaurants, tourist spots, culture, leisure and shopping (many more, Korean names only). Used by scripts/fetch-public-data.ts.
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
  /** New classification, e.g. FD01 = Korean food, FD05 = cafe. */
  lclsSystm2?: string
}

export type KtoLanguage = 'en' | 'ko'

/** English API content types the app uses (others, e.g. hotels and festivals, are skipped). */
export const KTO_CONTENT_TYPES: Readonly<Record<string, Category>> = {
  '76': 'sight', // tourist attractions
  '78': 'sight', // cultural facilities
  '75': 'activity', // leisure / sports
  '79': 'shopping',
  '82': 'restaurant', // food
}

/** Korean API content types the app uses: restaurants, tourist spots, culture, leisure and shopping (many more
 * than the English API; places that repeat an English-API record are dropped by the download script). */
export const KTO_KO_CONTENT_TYPES: Readonly<Record<string, Category>> = {
  '12': 'sight', // 관광지
  '14': 'sight', // 문화시설
  '28': 'activity', // 레포츠
  '38': 'shopping', // 쇼핑
  '39': 'restaurant',
}

/** Id prefix per API (the two APIs number their records separately). */
const ID_PREFIX: Readonly<Record<KtoLanguage, string>> = { en: 'KT', ko: 'KK' }

/** Food sub-categories (cat3) that map to a cuisine, or to the cafe category. */
const FOOD_CAT3: Readonly<Record<string, { category?: Category; cuisine: string }>> = {
  A05020100: { cuisine: 'korean' },
  A05020200: { cuisine: 'western' },
  A05020300: { cuisine: 'japanese' },
  A05020400: { cuisine: 'chinese' },
  A05020900: { category: 'cafe', cuisine: 'cafe' },
}

/** New food classes (lclsSystm2), used when cat3 is empty. FD02 (foreign food) is too broad for a cuisine. */
const FOOD_LCLS2: Readonly<Record<string, { category?: Category; cuisine?: string }>> = {
  FD01: { cuisine: 'korean' },
  FD04: { category: 'bar', cuisine: 'bar' },
  FD05: { category: 'cafe', cuisine: 'cafe' },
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
export function ktoItemToPlace(item: KtoItem, lang: KtoLanguage = 'en'): Record<string, unknown> | null {
  const base = (lang === 'en' ? KTO_CONTENT_TYPES : KTO_KO_CONTENT_TYPES)[item.contenttypeid]
  const lat = Number(item.mapy)
  const lng = Number(item.mapx)
  const title = item.title?.trim().replace(/\s+/g, ' ')
  if (!base || !/^\d+$/.test(item.contentid) || !title) return null
  if (!(lat >= KOREA_BOUNDS.minLat && lat <= KOREA_BOUNDS.maxLat && lng >= KOREA_BOUNDS.minLng && lng <= KOREA_BOUNDS.maxLng)) {
    return null
  }
  const food =
    base === 'restaurant'
      ? ((item.cat3 && FOOD_CAT3[item.cat3]) || (item.lclsSystm2 && FOOD_LCLS2[item.lclsSystm2]) || undefined)
      : undefined
  const category = food?.category ?? base
  // The Korean API has Korean titles only; the English name falls back to it (Naver Map finds it either way).
  const names = lang === 'en' ? splitTitle(title) : { nameEn: title, nameKo: title }
  return {
    id: `${ID_PREFIX[lang]}-${item.contentid}`,
    source: 'public',
    ...names,
    category,
    lat: Math.round(lat * 1e6) / 1e6,
    lng: Math.round(lng * 1e6) / 1e6,
    hours: {},
    visitMinutes: DEFAULT_VISIT_MINUTES[category],
    tags: [],
    ...(food?.cuisine ? { cuisine: food.cuisine } : {}),
  }
}
