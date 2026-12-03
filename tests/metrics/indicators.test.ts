// Success indicators (proposal section 9) measured on the shipped seed data and sample trip.
// Speed targets are asserted; quality numbers are printed for the final report (`npm run metrics`)
// because they depend on how many curated places exist (target 80-100).
import { describe, expect, it } from 'vitest'
import places from '../../public/data/places.seoul.json'
import sample from '../../public/data/sample-trip.json'
import { DEFAULT_FILTERS, findPlaces } from '../../src/core/filters'
import { recommendPlanB } from '../../src/core/recommender'
import { optimizeOrder } from '../../src/core/route'
import { scheduleDay, type PlanItem } from '../../src/core/schedule'
import { PlaceListSchema, type Place } from '../../src/data/placeSchema'
import { placeAt } from '../core/planFixtures'

const seed = PlaceListSchema.parse(places)
const byId = new Map(seed.map((p) => [p.id, p]))
const WEEKDAY = 6 // Saturday: the busiest day

/** Small fixed-seed random generator so the numbers are the same on every run. */
function random(seedValue: number): () => number {
  let s = seedValue
  return () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31)
}

describe('Plan B (targets: >= 90% of triggers give 3 candidates, < 300 ms)', () => {
  it('measures quality over every seed restaurant and cafe at 12:00 and 19:00', () => {
    const originals = seed.filter((p) => ['restaurant', 'cafe', 'dessert', 'bar'].includes(p.category))
    let triggers = 0
    let withThree = 0
    for (const original of originals) {
      for (const minutes of [12 * 60, 19 * 60]) {
        triggers += 1
        const result = recommendPlanB(original, seed, 'FULL', { origin: original, weekday: WEEKDAY, minutes, budgetPerPerson: null, taste: {}, excludeIds: [] })
        if (result.candidates.length >= 3) withThree += 1
      }
    }
    console.info(`[metric] Plan B quality: ${withThree}/${triggers} triggers (${Math.round((withThree / triggers) * 100)}%) returned 3 candidates with ${seed.length} seed places`)
    expect(triggers).toBeGreaterThan(0)
  })

  it('answers in under 300 ms even with 500 places', () => {
    const many: Place[] = Array.from({ length: 500 }, (_, i) => placeAt(`P${i}`, (i % 25) * 60, Math.floor(i / 25) * 60, { category: 'restaurant', tags: ['cozy'] }))
    const start = performance.now()
    recommendPlanB(many[0]!, many, 'FULL', { origin: many[0]!, weekday: WEEKDAY, minutes: 13 * 60, budgetPerPerson: null, taste: {}, excludeIds: [] })
    const ms = performance.now() - start
    console.info(`[metric] Plan B speed: ${ms.toFixed(1)} ms for 500 places`)
    expect(ms).toBeLessThan(300)
  })
})

describe('Optimizer (targets: >= 15% saved vs. random order, 8-stop day < 1 s)', () => {
  it('measures travel time saved on the sample trip vs. random orders', () => {
    const rand = random(42)
    const savings: number[] = []
    for (const { day, placeIds } of sample.itinerary) {
      const items: PlanItem[] = placeIds.flatMap((id) => (byId.has(id) ? [{ place: byId.get(id)!, isMeal: false }] : []))
      if (items.length < 3) continue
      const best = scheduleDay(optimizeOrder(items, sample.hotel, (WEEKDAY + day - 1) % 7).items, sample.hotel, WEEKDAY).travelMinutes
      let total = 0
      const runs = 50
      for (let r = 0; r < runs; r++) {
        const shuffled = [...items].sort(() => rand() - 0.5)
        total += scheduleDay(shuffled, sample.hotel, WEEKDAY).travelMinutes
      }
      const avg = total / runs
      savings.push(avg > 0 ? (avg - best) / avg : 0)
    }
    const mean = savings.reduce((a, b) => a + b, 0) / Math.max(1, savings.length)
    console.info(`[metric] Optimizer value: ${Math.round(mean * 100)}% less travel than a random order (sample trip, ${savings.length} days)`)
    expect(mean).toBeGreaterThanOrEqual(0)
  })

  it('orders an 8-stop day in under 1 s', () => {
    const items: PlanItem[] = Array.from({ length: 8 }, (_, i) => ({ place: placeAt(`S${i}`, Math.sin(i) * 2000, Math.cos(i * 1.7) * 2000), isMeal: false }))
    const start = performance.now()
    const result = optimizeOrder(items, { lat: 37.5563, lng: 126.9236 }, WEEKDAY)
    const ms = performance.now() - start
    console.info(`[metric] Optimizer speed: ${ms.toFixed(0)} ms for 8 stops (exact search)`)
    expect(result.approximate).toBe(false)
    expect(ms).toBeLessThan(1000)
  })
})

describe('Restaurant finder (target: < 100 ms with 100 places)', () => {
  it('filters 100 places quickly', () => {
    const hundred: Place[] = Array.from({ length: 100 }, (_, i) => placeAt(`R${i}`, i * 30, 0, { category: 'restaurant', pricePerPerson: { min: 10000, max: 20000 } }))
    const start = performance.now()
    findPlaces(hundred, { ...DEFAULT_FILTERS, openNow: true, maxPricePerPerson: 15000 }, { origin: { lat: 37.5563, lng: 126.9236 }, weekday: WEEKDAY, minutes: 13 * 60 })
    const ms = performance.now() - start
    console.info(`[metric] Finder speed: ${ms.toFixed(1)} ms for 100 places`)
    expect(ms).toBeLessThan(100)
  })
})
