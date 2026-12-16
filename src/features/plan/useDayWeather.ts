// Forecast at each stop of one day (Open-Meteo, free, no key). Only the stops' rounded coordinates
// and the date are sent. Nothing is fetched outside the 16-day forecast range or when offline.
import { useEffect, useMemo, useState } from 'react'
import { inForecastRange, parseForecast, pointKey, weatherAt, weatherUrl, type HourWeather } from '../../core/weather'
import type { LatLng } from '../../core/geo'

const cache = new Map<string, Promise<HourWeather[][] | null>>()

function load(points: LatLng[], date: string): Promise<HourWeather[][] | null> {
  const key = `${date}|${points.map(pointKey).join(';')}`
  let hit = cache.get(key)
  if (!hit) {
    hit = fetch(weatherUrl(points, date))
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => (json ? parseForecast(json, points.length) : null))
      .catch(() => null)
    cache.set(key, hit)
  }
  return hit
}

/** Weather for each stop at its arrival minute (null when unknown), in the same order as `stops`. */
export function useDayWeather(stops: readonly { point: LatLng; minutes: number }[], date: string, today: string): (HourWeather | null)[] {
  const key = `${date}|${stops.map((s) => `${pointKey(s.point)}@${s.minutes}`).join(';')}`
  const [result, setResult] = useState<{ key: string; series: HourWeather[][] } | null>(null)
  const active = stops.length > 0 && inForecastRange(date, today)
  useEffect(() => {
    if (!active || (typeof navigator !== 'undefined' && !navigator.onLine)) return
    let alive = true
    void load(stops.map((s) => s.point), date).then((series) => alive && series && setResult({ key, series }))
    return () => {
      alive = false
    }
    // `key` captures stops and date.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, active])
  return useMemo(
    () => stops.map((s, i) => (result?.key === key ? weatherAt(result.series[i] ?? [], date, s.minutes) : null)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [result, key],
  )
}
