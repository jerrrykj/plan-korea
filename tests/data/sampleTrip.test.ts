// Checks public/data/sample-trip.json (proposal 7.4 data tests) and how it becomes a trip.
import { describe, expect, it } from 'vitest'
import places from '../../public/data/places.seoul.json'
import sampleJson from '../../public/data/sample-trip.json'
import { tripPhase } from '../../src/core/tripProgress'
import { buildSampleTrip, loadSampleTrip, SampleTripSchema } from '../../src/data/sampleTrip'
import { TripSchema } from '../../src/data/tripSchema'

const sample = SampleTripSchema.parse(sampleJson)
let n = 0
const ids = () => `id-${++n}`
const now = new Date('2026-12-03T03:00:00Z')

describe('sample-trip.json', () => {
  it('is a 4-day trip for 4 travelers', () => {
    expect(sample.days).toBe(4)
    expect(sample.travelers).toHaveLength(4)
  })

  it('only uses places that exist in places.seoul.json', () => {
    const known = new Set(places.map((p) => p.id))
    for (const day of sample.itinerary) {
      for (const id of day.placeIds) expect(known.has(id), id).toBe(true)
    }
  })

  it('has an itinerary inside the trip days', () => {
    expect(sample.itinerary.every((d) => d.day >= 1 && d.day <= sample.days)).toBe(true)
  })
})

describe('buildSampleTrip', () => {
  it('builds a valid trip that is on Day 2 of 4 today (proposal 6.3)', () => {
    const trip = buildSampleTrip(sample, '2026-12-03', 'en', ids, now)
    expect(TripSchema.safeParse(trip).success).toBe(true)
    expect(trip.startDate).toBe('2026-12-02')
    expect(trip.endDate).toBe('2026-12-05')
    expect(tripPhase(trip, '2026-12-03')).toEqual({ phase: 'during', day: 2, totalDays: 4 })
  })

  it('uses the UI language for the trip name', () => {
    expect(buildSampleTrip(sample, '2026-12-03', 'ko', ids, now).name).toBe(sample.name.ko)
  })

  it('has a checklist for the mode of its language, with the steps before the trip done', () => {
    const en = buildSampleTrip(sample, '2026-12-03', 'en', ids, now).checklist ?? []
    const ko = buildSampleTrip(sample, '2026-12-03', 'ko', ids, now).checklist ?? []
    expect(en.some((i) => i.textKey === 'passport' && i.done)).toBe(true)
    expect(ko.some((i) => i.textKey === 'passport')).toBe(false)
    expect(en.filter((i) => i.group === 'BEFORE_RETURN').every((i) => !i.done)).toBe(true)
  })

  it('turns the itinerary into planned stops per day', () => {
    const trip = buildSampleTrip(sample, '2026-12-03', 'en', ids, now)
    const planned = trip.stops!.filter((s) => s.status !== 'REPLACED')
    expect(planned).toHaveLength(sample.itinerary.reduce((sum, d) => sum + d.placeIds.length, 0))
    const day1 = planned.filter((s) => s.day === 1).sort((a, b) => a.order - b.order)
    expect(day1.map((s) => s.placeId)).toEqual(sample.itinerary[0]!.placeIds)
  })

  it('marks rated places as visited and keeps their ratings', () => {
    const trip = buildSampleTrip(sample, '2026-12-03', 'en', ids, now)
    expect(trip.ratings).toHaveLength(sample.ratings.length)
    const visited = trip.stops!.filter((s) => s.status === 'VISITED').map((s) => s.placeId).sort()
    expect(visited).toEqual(sample.ratings.map((r) => r.placeId).sort())
  })

  it('includes valid expenses dated inside the trip', () => {
    const trip = buildSampleTrip(sample, '2026-12-03', 'en', ids, now)
    expect(trip.expenses).toHaveLength(sample.expenses.length)
    expect(trip.expenses!.every((e) => e.date >= trip.startDate && e.date <= trip.endDate)).toBe(true)
    expect(trip.expenses!.every((e) => trip.travelers.some((t) => t.id === e.payerId))).toBe(true)
  })

  it('includes Plan B history; an accepted event leaves a REPLACED stop', () => {
    const trip = buildSampleTrip(sample, '2026-12-03', 'en', ids, now)
    expect(trip.planBEvents).toHaveLength(sample.planBEvents.length)
    const accepted = trip.planBEvents!.find((e) => e.chosenPlaceId)!
    const original = trip.stops!.find((s) => s.id === accepted.stopId)!
    expect(original.status).toBe('REPLACED')
    expect(trip.stops!.find((s) => s.id === original.replacedById)!.placeId).toBe(accepted.chosenPlaceId)
  })

  it('gives every traveler a different id', () => {
    const trip = buildSampleTrip(sample, '2026-12-03', 'en', ids, now)
    expect(new Set(trip.travelers.map((t) => t.id)).size).toBe(4)
  })
})

describe('loadSampleTrip', () => {
  it('rejects an HTTP error', async () => {
    const fail = (async () => new Response('', { status: 500 })) as typeof fetch
    await expect(loadSampleTrip(fail)).rejects.toThrow('HTTP 500')
  })
})
