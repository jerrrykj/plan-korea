// Typed Restaurant Finder request (English or Korean) -> filter values. Pure, no React, no AI service:
// simple keyword and number rules, so the result is predictable and every word that was used is reported.
// Example: "quiet cafe for 4 open at 9pm under 15000 won within 10 min" or "조용한 카페 4명 21시 1만5천원 이하 10분".
import type { Dietary, FinderFilters, Tag } from './filters'
import { MAX_PARTY, MIN_PARTY } from './filters'

type Patch = Partial<Pick<FinderFilters, 'partySize' | 'maxPricePerPerson' | 'cuisines' | 'openNow' | 'openLate' | 'openAt' | 'maxWalkMinutes' | 'dietary' | 'englishMenu' | 'reservable' | 'tags'>>

const CUISINE_WORDS: Record<string, string[]> = {
  korean: ['korean', '한식'],
  bbq: ['bbq', 'barbecue', 'grill', '고기', '삼겹살', '갈비'],
  chicken: ['chicken', '치킨', '닭'],
  noodles: ['noodle', 'ramen', 'naengmyeon', '국수', '냉면', '라멘'],
  seafood: ['seafood', 'fish', '해산물', '횟집'],
  japanese: ['japanese', 'sushi', '일식', '초밥'],
  chinese: ['chinese', '중식', '짜장'],
  asian: ['asian', 'thai', 'vietnamese', 'pho', '아시안', '쌀국수'],
  western: ['western', 'pasta', 'pizza', 'burger', 'steak', '양식', '파스타', '피자', '버거'],
  cafe: ['cafe', 'coffee', '카페', '커피'],
  dessert: ['dessert', 'cake', 'bingsu', '디저트', '케이크', '빙수'],
  bar: ['bar', 'pub', 'beer', 'soju', '술집', '주점', '맥주'],
}

const TAG_WORDS: Record<Tag, string[]> = {
  quiet: ['quiet', '조용'],
  cozy: ['cozy', 'cosy', '아늑'],
  'group-friendly': ['group', '단체'],
  'photo-spot': ['photo', 'instagram', 'insta', '포토', '사진'],
  'late-night': ['late-night'],
  view: ['view', '전망', '뷰'],
  'night-view': ['night view', 'night-view', '야경'],
  'long-queue': ['queue', 'waiting', '웨이팅'],
  brunch: ['brunch', '브런치'],
  bakery: ['bakery', 'bread', '베이커리', '빵'],
  dessert: [],
  history: ['history', 'historic', '역사'],
  indoor: ['indoor', '실내'],
  outdoor: ['outdoor', '야외'],
  rooftop: ['rooftop', '루프탑', '옥상'],
  'kid-friendly': ['kid', 'child', 'family', '아이', '가족'],
  'date-spot': ['date', '데이트'],
}

const DIETARY_WORDS: Record<Dietary, string[]> = {
  vegetarian: ['vegetarian', 'vegan', '채식', '비건'],
  halal: ['halal', '할랄'],
  mild: ['not spicy', 'mild', 'no spicy', '안 매운', '안매운', '순한'],
}

/** "1만5천" -> 15000, "15k" -> 15000, "15,000" -> 15000. Null when no amount. */
export function parseAmount(text: string): number | null {
  const man = /(\d+(?:\.\d+)?)\s*만\s*(?:(\d+)\s*천)?/.exec(text)
  if (man) return Math.round(Number(man[1]) * 10_000 + Number(man[2] ?? 0) * 1_000)
  const k = /(\d+(?:\.\d+)?)\s*k\b/i.exec(text)
  if (k) return Math.round(Number(k[1]) * 1_000)
  const n = /(\d{1,3}(?:,\d{3})+|\d{4,6})/.exec(text)
  return n ? Number(n[1]!.replace(/,/g, '')) : null
}

/** "21:30", "9pm", "9:30 pm", "21시", "오후 9시 30분" -> minutes since midnight. */
export function parseClock(text: string): number | null {
  const hm = /\b([01]?\d|2[0-3]):([0-5]\d)\b/.exec(text)
  if (hm) return Number(hm[1]) * 60 + Number(hm[2])
  const ampm = /\b(1[0-2]|0?\d)(?::([0-5]\d))?\s*(am|pm)\b/i.exec(text)
  if (ampm) {
    const h = (Number(ampm[1]) % 12) + (ampm[3]!.toLowerCase() === 'pm' ? 12 : 0)
    return h * 60 + Number(ampm[2] ?? 0)
  }
  const ko = /(오전|오후|저녁|밤)?\s*(\d{1,2})\s*시(?:\s*(\d{1,2})\s*분|\s*반)?/.exec(text)
  if (ko) {
    let h = Number(ko[2])
    if (ko[1] && ko[1] !== '오전' && h < 12) h += 12
    if (h > 23) return null
    const m = ko[3] ? Number(ko[3]) : /반/.test(ko[0]) ? 30 : 0
    return h * 60 + m
  }
  return null
}

/** Latin words of 3 letters or less must stand alone ("bar" is not in "barbecue"); others match as a part. */
function hasWord(text: string, word: string): boolean {
  if (/^[a-z]{1,3}$/.test(word)) return new RegExp(`(^|[^a-z])${word}([^a-z]|$)`).test(text)
  return text.includes(word)
}
const has = (text: string, words: readonly string[]) => words.some((w) => hasWord(text, w))

/** Filter values found in a typed request, plus the request split into what was understood. */
export function parseFinderQuery(input: string): { patch: Patch; understood: boolean } {
  const text = ` ${input.toLowerCase().replace(/\s+/g, ' ')} `
  const patch: Patch = {}

  const party = /(\d{1,2})\s*(?:people|persons|pax|명|인)/.exec(text) ?? /\bfor (\d{1,2})\b/.exec(text)
  if (party) patch.partySize = Math.min(MAX_PARTY, Math.max(MIN_PARTY, Number(party[1])))
  const walk = /(\d{1,2})\s*(?:min|mins|minutes|분)/.exec(text)
  if (walk) patch.maxWalkMinutes = Number(walk[1])

  // Price: an amount next to a price word, or any amount of 4+ digits / 만 / k.
  const priceText = text.replace(/(\d{1,2})\s*(?:min|mins|minutes|분|people|persons|pax|명|인)/g, ' ')
    .replace(/\b([01]?\d|2[0-3]):[0-5]\d\b/g, ' ').replace(/\d{1,2}\s*시/g, ' ')
  const amount = parseAmount(priceText)
  if (amount !== null && amount >= 1_000) patch.maxPricePerPerson = amount

  const clock = parseClock(text)
  if (clock !== null) patch.openAt = clock
  else if (has(text, ['open now', 'now', '지금', '영업 중', '영업중'])) patch.openNow = true
  if (has(text, ['late', 'midnight', '늦게', '심야', '새벽'])) patch.openLate = true
  if (has(text, ['english menu', 'english', '영어 메뉴', '영어'])) patch.englishMenu = true
  if (has(text, ['reserv', 'book', '예약'])) patch.reservable = true

  const cuisines = Object.entries(CUISINE_WORDS).filter(([, w]) => has(text, w)).map(([c]) => c)
  if (cuisines.length) patch.cuisines = cuisines
  const tags = (Object.keys(TAG_WORDS) as Tag[]).filter((tag) => has(text, TAG_WORDS[tag]))
  // "night view" also contains "view": keep only the more specific tag.
  const cleanTags = tags.includes('night-view') ? tags.filter((t) => t !== 'view') : tags
  if (cleanTags.length) patch.tags = cleanTags
  const dietary = (Object.keys(DIETARY_WORDS) as Dietary[]).filter((d) => has(text, DIETARY_WORDS[d]))
  if (dietary.length) patch.dietary = dietary

  return { patch, understood: Object.keys(patch).length > 0 }
}
