import { describe, expect, it } from 'vitest'
import { inForecastRange, parseForecast, pointKey, rainAlerts, weatherAt, weatherKind, weatherUrl } from '../../src/core/weather'

const hourly = (pcts: number[], codes: number[]) => ({
  hourly: {
    time: pcts.map((_, i) => `2026-12-17T${String(i + 10).padStart(2, '0')}:00`),
    temperature_2m: pcts.map(() => 2.6),
    precipitation_probability: pcts,
    weather_code: codes,
  },
})

describe('weather helpers', () => {
  it('maps WMO codes', () => {
    expect([0, 2, 45, 61, 73, 95, 81].map(weatherKind)).toEqual(['clear', 'cloudy', 'fog', 'rain', 'snow', 'storm', 'rain'])
  })
  it('knows the forecast range', () => {
    expect(inForecastRange('2026-12-17', '2026-12-16')).toBe(true)
    expect(inForecastRange('2026-12-31', '2026-12-16')).toBe(true)
    expect(inForecastRange('2027-01-01', '2026-12-16')).toBe(false)
    expect(inForecastRange('2026-12-15', '2026-12-16')).toBe(false)
  })
  it('asks for all points of a day in one request', () => {
    const url = new URL(weatherUrl([{ lat: 37.5796, lng: 126.977 }, { lat: 37.5113, lng: 127.098 }], '2026-12-17'))
    expect(url.searchParams.get('latitude')).toBe('37.58,37.51')
    expect(url.searchParams.get('start_date')).toBe('2026-12-17')
    expect(pointKey({ lat: 37.5796, lng: 126.977 })).toBe('37.58,126.98')
  })
})

describe('parseForecast and alerts', () => {
  const json = [hourly([10, 80, 60], [1, 61, 3]), hourly([5, 5, 5], [0, 0, 0])]
  it('reads several locations and a single one', () => {
    const [a, b] = parseForecast(json, 2)
    expect(a![1]).toEqual({ time: '2026-12-17T11:00', tempC: 3, rainPct: 80, kind: 'rain' })
    expect(b).toHaveLength(3)
    expect(parseForecast(json[0], 1)[0]).toHaveLength(3)
    expect(parseForecast({}, 1)).toEqual([[]])
  })
  it('finds the hour of an arrival and warns about rain only', () => {
    const [a] = parseForecast(json, 1)
    expect(weatherAt(a!, '2026-12-17', 11 * 60 + 40)?.rainPct).toBe(80)
    expect(weatherAt(a!, '2026-12-18', 11 * 60)).toBeNull()
    const atStops = [weatherAt(a!, '2026-12-17', 10 * 60), weatherAt(a!, '2026-12-17', 11 * 60), weatherAt(a!, '2026-12-17', 12 * 60), null]
    // 60% but only cloudy -> no alert; 80% rain -> alert.
    expect(rainAlerts(atStops)).toEqual([{ index: 1, time: '11:00', rainPct: 80 }])
  })
})
