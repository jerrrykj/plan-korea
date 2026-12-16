// Weather at each stop (Open-Meteo hourly forecast: free, no key, CORS). Pure, no React, no network:
// builds the request, reads the answer, and decides when to warn about rain.
import { daysBetween } from './dates'
import type { LatLng } from './geo'

/** Open-Meteo forecasts up to 16 days ahead (today + 15). */
export const FORECAST_DAYS_AHEAD = 15
/** Warn when the chance of rain or snow at a stop is at least this (percent). */
export const RAIN_ALERT_PCT = 50

export type WeatherKind = 'clear' | 'cloudy' | 'fog' | 'rain' | 'snow' | 'storm'

export interface HourWeather {
  /** "YYYY-MM-DDTHH:00", Korea time. */
  time: string
  tempC: number
  rainPct: number
  kind: WeatherKind
}

/** WMO weather code -> simple kind (https://open-meteo.com/en/docs, "WMO Weather interpretation codes"). */
export function weatherKind(code: number): WeatherKind {
  if (code <= 1) return 'clear'
  if (code <= 3) return 'cloudy'
  if (code === 45 || code === 48) return 'fog'
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow'
  if (code >= 95) return 'storm'
  return 'rain' // drizzle 51-57, rain 61-67, showers 80-82
}

/** Is there a forecast for this date yet? */
export function inForecastRange(date: string, today: string): boolean {
  const ahead = daysBetween(today, date)
  return ahead >= 0 && ahead <= FORECAST_DAYS_AHEAD
}

/** Coordinates rounded to ~1 km, so stops close together share one forecast. */
export const pointKey = (p: LatLng) => `${p.lat.toFixed(2)},${p.lng.toFixed(2)}`

/** One request for all points of a day. */
export function weatherUrl(points: readonly LatLng[], date: string): string {
  const params = new URLSearchParams({
    latitude: points.map((p) => p.lat.toFixed(2)).join(','),
    longitude: points.map((p) => p.lng.toFixed(2)).join(','),
    hourly: 'temperature_2m,precipitation_probability,weather_code',
    timezone: 'Asia/Seoul',
    start_date: date,
    end_date: date,
  })
  return `https://api.open-meteo.com/v1/forecast?${params.toString()}`
}

interface OpenMeteoLocation {
  hourly?: { time?: string[]; temperature_2m?: (number | null)[]; precipitation_probability?: (number | null)[]; weather_code?: (number | null)[] }
}

/** Hourly weather per requested point (same order). A single point comes back as an object, several as a list. */
export function parseForecast(json: unknown, count: number): HourWeather[][] {
  const list = (Array.isArray(json) ? json : [json]) as OpenMeteoLocation[]
  return Array.from({ length: count }, (_, i) => {
    const h = list[i]?.hourly
    if (!h?.time) return []
    return h.time.flatMap((time, j) => {
      const temp = h.temperature_2m?.[j]
      const code = h.weather_code?.[j]
      if (temp == null || code == null) return []
      return [{ time, tempC: Math.round(temp), rainPct: h.precipitation_probability?.[j] ?? 0, kind: weatherKind(code) }]
    })
  })
}

/** The forecast hour that contains `minutes` (since midnight) on that date, or null. */
export function weatherAt(series: readonly HourWeather[], date: string, minutes: number): HourWeather | null {
  const hour = String(Math.min(23, Math.floor(minutes / 60))).padStart(2, '0')
  return series.find((w) => w.time === `${date}T${hour}:00`) ?? null
}

export interface RainAlert {
  index: number
  time: string
  rainPct: number
}

/** Stops whose arrival hour has a high chance of rain or snow, in visiting order. */
export function rainAlerts(atStops: readonly (HourWeather | null)[]): RainAlert[] {
  return atStops.flatMap((w, index) =>
    w && w.rainPct >= RAIN_ALERT_PCT && (w.kind === 'rain' || w.kind === 'snow' || w.kind === 'storm' || w.rainPct >= 70)
      ? [{ index, time: w.time.slice(11, 16), rainPct: w.rainPct }]
      : [],
  )
}
