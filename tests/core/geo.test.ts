import { describe, expect, it } from 'vitest'
import { formatDistance, haversineMeters, sortByDistance, walkingMinutes } from '../../src/core/geo'

const cityHall = { lat: 37.5663, lng: 126.9779 }
const gangnamStation = { lat: 37.4979, lng: 127.0276 }

describe('haversineMeters', () => {
  it('is 0 for the same point', () => {
    expect(haversineMeters(cityHall, cityHall)).toBe(0)
  })

  it('matches a known distance (City Hall -> Gangnam Station is about 8.8 km)', () => {
    expect(haversineMeters(cityHall, gangnamStation)).toBeGreaterThan(8_500)
    expect(haversineMeters(cityHall, gangnamStation)).toBeLessThan(9_100)
  })

  it('is symmetric', () => {
    expect(haversineMeters(cityHall, gangnamStation)).toBeCloseTo(haversineMeters(gangnamStation, cityHall), 6)
  })

  it('measures 1 degree of latitude as about 111 km', () => {
    expect(haversineMeters({ lat: 37, lng: 127 }, { lat: 38, lng: 127 }) / 1000).toBeCloseTo(111.2, 0)
  })
})

describe('sortByDistance', () => {
  const places = [
    { id: 'far', ...gangnamStation },
    { id: 'near', lat: 37.5665, lng: 126.978 },
  ]

  it('sorts nearest first and keeps the distance', () => {
    const sorted = sortByDistance(places, cityHall)
    expect(sorted.map((s) => s.item.id)).toEqual(['near', 'far'])
    expect(sorted[0]!.distanceM).toBeLessThan(100)
  })

  it('does not change the input array', () => {
    sortByDistance(places, cityHall)
    expect(places[0]!.id).toBe('far')
  })

  it('returns an empty list for no places', () => {
    expect(sortByDistance([], cityHall)).toEqual([])
  })
})

describe('formatDistance', () => {
  it('uses meters under 1 km, rounded to 10 m', () => {
    expect(formatDistance(0)).toBe('0 m')
    expect(formatDistance(347)).toBe('350 m')
  })
  it('uses one decimal under 10 km and whole km above', () => {
    expect(formatDistance(1_234)).toBe('1.2 km')
    expect(formatDistance(12_600)).toBe('13 km')
  })
})

describe('walkingMinutes', () => {
  it('uses a 1.3 detour factor at 4.5 km/h (proposal F4.1)', () => {
    expect(walkingMinutes(0)).toBe(0)
    expect(walkingMinutes(750)).toBe(13) // 975 m at 75 m/min
  })
})
