// "Plan from my wishes": picks places for a trip from what the traveller likes (interests),
// how busy the days should be (pace) and how far from the hotel to go. Pure scoring, no React.
// Each pick keeps its reasons so the UI can explain why it was chosen.
import { haversineMeters, type LatLng } from './geo'
import { normalizeName } from './publicData'

export const INTERESTS = ['history', 'culture', 'nature', 'views', 'shopping', 'food', 'cafe', 'nightlife', 'kids', 'experience'] as const
export type Interest = (typeof INTERESTS)[number]

export const PACES = { relaxed: 3, normal: 4, packed: 6 } as const
export type Pace = keyof typeof PACES

export const DISTANCES_KM = { near: 5, city: 15, far: 40 } as const
export type DistanceChoice = keyof typeof DISTANCES_KM

export interface Wishes {
  interests: readonly Interest[]
  pace: Pace
  distance: DistanceChoice
}

/** The place fields the picker reads (a Place fits). */
export interface WishPlace extends LatLng {
  id: string
  nameEn: string
  nameKo: string
  category: string
  source: string
  tags: readonly string[]
  hours?: unknown
}

export interface WishContext {
  hotel: LatLng
  days: number
  /** Place ids with ticket/season info (the famous sights) and those good in the trip's season. */
  famous: ReadonlySet<string>
  inSeason: ReadonlySet<string>
  /** Already planned, never picked twice. */
  exclude: ReadonlySet<string>
  /** Planned stops that stay on the remaining days; they count towards the pace. */
  alreadyPlanned?: number
  /** Places already in the plan: a pick may not be the same sight (same name, or within 150 m). */
  kept?: readonly WishPlace[]
}

export interface WishPick<P> {
  place: P
  score: number
  matched: Interest[]
  famous: boolean
  inSeason: boolean
  distanceM: number
}

const has = (re: RegExp) => (p: WishPlace) => re.test(p.nameEn) || re.test(p.nameKo)
const tag = (...tags: string[]) => (p: WishPlace) => tags.some((t) => p.tags.includes(t))
const cat = (...cats: string[]) => (p: WishPlace) => cats.includes(p.category)
const any = (...tests: ((p: WishPlace) => boolean)[]) => (p: WishPlace) => tests.some((test) => test(p))

/** What counts as a match for each interest: category, tags or words in the name (EN or KO). */
const MATCHERS: Readonly<Record<Interest, (p: WishPlace) => boolean>> = {
  history: any(tag('history'), (p) => p.category === 'sight' && has(/palace|temple|hanok|fortress|tomb|shrine|gate|hyanggyo|궁|사찰|한옥|성곽|산성|향교|릉/i)(p)),
  culture: any(has(/museum|gallery|art |theater|theatre|박물관|미술관|갤러리|극장/i)),
  nature: (p) =>
    cat('sight', 'activity')(p) &&
    has(/park|mountain|beach|lake|forest|trail|valley|island|falls|garden|coast|공원|해수욕장|해변|호수|숲|둘레길|계곡|폭포|정원|해안/i)(p) &&
    !has(/golf|country club|amusement|theme park|water park|골프|테마파크|워터파크/i)(p),
  views: any(tag('view', 'night-view', 'rooftop', 'photo-spot'), has(/observatory|seoul tower|world tower|busan tower|x the sky|sky ?walk|skywalk|전망대|서울타워|스카이/i)),
  shopping: any((p) => p.category === 'shopping' && has(/market|mall|street|outlet|department|시장|몰|거리|백화점|아울렛/i)(p)),
  food: any(has(/market|food street|시장|먹자골목|먹거리/i), cat('dessert')),
  cafe: cat('cafe', 'dessert'),
  nightlife: any(cat('bar'), tag('late-night', 'night-view')),
  kids: any(tag('kid-friendly'), has(/aquarium|zoo|theme park|lotte world|everland|아쿠아리움|동물원|테마파크|랜드/i)),
  experience: any((p) => p.category === 'activity' && !has(/golf|country club|골프|CC$/i)(p), has(/hanbok|cooking class|workshop|체험|한복/i)),
}
/** Branch shops, tax-refund stores and services are rarely what a traveller means by "a place to visit". */
const LOW_VALUE = /branch|tax refund|지점|clinic|hospital|병원|의원|rental shop|렌탈|\(?점\)?$/i

export function interestsOf(place: WishPlace): Interest[] {
  return INTERESTS.filter((i) => MATCHERS[i](place))
}

/** Score one place for the wishes, or null when it does not fit (no interest, too far, excluded). */
export function scorePlace<P extends WishPlace>(place: P, wishes: Wishes, ctx: WishContext): WishPick<P> | null {
  if (ctx.exclude.has(place.id) || place.category === 'restaurant') return null // meals are added by Auto-plan
  const matched = interestsOf(place).filter((i) => wishes.interests.includes(i))
  if (matched.length === 0) return null
  const distanceM = haversineMeters(ctx.hotel, place)
  const maxM = DISTANCES_KM[wishes.distance] * 1000
  if (distanceM > maxM) return null
  const famous = ctx.famous.has(place.id)
  const inSeason = ctx.inSeason.has(place.id)
  let score = 2 * matched.length
  if (famous) score += 4
  if (inSeason) score += 3
  if (place.source === 'curated') score += 2
  if (place.hours !== undefined) score += 0.5
  if (has(LOW_VALUE)(place)) score -= 4
  score -= 2 * (distanceM / maxM) // closer is a little better
  return { place, score, matched, famous, inSeason, distanceM }
}

const MIN_GAP_M = 150

/** Same sight twice: within 150 m, or one name inside the other ("Gyeongbokgung" / "Gyeongbokgung Palace"). */
function tooClose(a: WishPlace, b: WishPlace): boolean {
  if (haversineMeters(a, b) < MIN_GAP_M) return true
  const [x, y] = [normalizeName(a.nameEn), normalizeName(b.nameEn)]
  return x.length >= 4 && y.length >= 4 && (x.includes(y) || y.includes(x))
}

/**
 * Picks days x pace places. Takes turns between the chosen interests (so one interest cannot fill
 * the whole trip), best score first, and skips a place within 150 m of one already picked or with
 * the same name (the same sight listed twice, or a shop at its gate), and the same for places
 * already kept in the plan (`ctx.kept`).
 */
export function pickForWishes<P extends WishPlace>(places: readonly P[], wishes: Wishes, ctx: WishContext): WishPick<P>[] {
  const target = Math.max(0, Math.max(0, ctx.days) * PACES[wishes.pace] - (ctx.alreadyPlanned ?? 0))
  if (target === 0 || wishes.interests.length === 0) return []
  const scored = places.flatMap((p) => scorePlace(p, wishes, ctx) ?? [])
  const queues = wishes.interests.map((i) => scored.filter((s) => s.matched.includes(i)).sort((a, b) => b.score - a.score))
  const picked: WishPick<P>[] = []
  const taken = new Set<string>()
  const pointers = queues.map(() => 0)
  let progress = true
  while (picked.length < target && progress) {
    progress = false
    for (const [q, queue] of queues.entries()) {
      if (picked.length >= target) break
      while (pointers[q]! < queue.length) {
        const candidate = queue[pointers[q]!++]!
        if (taken.has(candidate.place.id)) continue
        if (picked.some((p) => tooClose(p.place, candidate.place))) continue
        if (ctx.kept?.some((k) => tooClose(k, candidate.place))) continue
        picked.push(candidate)
        taken.add(candidate.place.id)
        progress = true
        break
      }
    }
  }
  return picked
}
