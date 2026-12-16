// Small weather pieces for the Plan day: a chip on each stop and a rain warning for the day.
import { useTranslation } from 'react-i18next'
import { rainAlerts, type HourWeather, type WeatherKind } from '../../core/weather'

const ICON: Record<WeatherKind, string> = { clear: '☀️', cloudy: '☁️', fog: '🌫️', rain: '🌧️', snow: '🌨️', storm: '⛈️' }

export function WeatherChip({ weather }: { weather: HourWeather | null }) {
  const { t } = useTranslation()
  if (!weather) return null
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft/80 px-2 py-0.5 text-xs font-semibold text-slate-800">
      <span aria-hidden="true">{ICON[weather.kind]}</span>
      {t('weather.chip', { temp: weather.tempC, kind: t(`weather.kind.${weather.kind}`), rain: weather.rainPct })}
    </span>
  )
}

export function RainWarning({ atStops, names }: { atStops: readonly (HourWeather | null)[]; names: readonly string[] }) {
  const { t } = useTranslation()
  const alerts = rainAlerts(atStops)
  if (alerts.length === 0) return null
  const everyStop = alerts.length > 2 && alerts.length === atStops.filter(Boolean).length
  const list = alerts.map((a) => t('weather.alertItem', { time: a.time, name: names[a.index] ?? '', rain: a.rainPct })).join(' · ')
  return (
    <p role="status" className="rounded-xl bg-accent-soft p-3 text-sm text-slate-900">
      {everyStop ? (
        <span className="font-semibold">🌧️ {t('weather.allDay')}.</span>
      ) : (
        <>
          <span className="font-semibold">🌧️ {t('weather.alertTitle')}</span> {list}.
        </>
      )}{' '}
      {t('weather.alertTip')}
    </p>
  )
}

export function WeatherCredit() {
  const { t } = useTranslation()
  return (
    <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="text-xs text-slate-500 underline-offset-2 hover:underline">
      {t('weather.credit')}
    </a>
  )
}
