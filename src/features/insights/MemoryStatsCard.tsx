// Memories in numbers (proposal F9.6): photos per day and per place, shot-list completion.
// Lazy-loaded from the Memories tab because it pulls in Recharts.
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card } from '../../components/Card'
import { memoryStats } from '../../core/memoryStats'
import { tripLength } from '../../core/tripProgress'
import type { Memories } from '../memories/useMemories'
import { ACCENT, AXIS_TICK, CHART_HEIGHT } from './chartStyle'

export default function MemoryStatsCard({ memories }: { memories: Memories }) {
  const { t } = useTranslation()
  const { trip, photos, trends, placeName } = memories
  const stats = useMemo(
    () => memoryStats(photos, trends, tripLength(trip.startDate, trip.endDate)),
    [photos, trends, trip.startDate, trip.endDate],
  )
  if (stats.total === 0 && stats.shotPercent === null) return null

  const rows = stats.perDay.map((d) => ({ ...d, label: t('insights.dayShort', { day: d.day }) }))

  return (
    <Card className="space-y-3">
      <h2 className="font-semibold text-slate-900">{t('memoryStats.title')}</h2>
      <p className="text-sm text-slate-700">
        {t('memoryStats.total', { count: stats.total })}
        {stats.shotPercent !== null && ` · ${t('memoryStats.shotPercent', { pct: stats.shotPercent })}`}
      </p>
      {stats.total > 0 && (
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-slate-700">{t('memoryStats.perDay')}</h3>
          <div style={{ height: CHART_HEIGHT * 0.75 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rows}>
                <XAxis dataKey="label" tick={AXIS_TICK} />
                <YAxis tick={AXIS_TICK} width={28} allowDecimals={false} />
                <Tooltip formatter={(v) => t('memoryStats.total', { count: Number(v) })} />
                <Bar dataKey="count" name={t('memoryStats.perDay')} fill={ACCENT} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          {stats.withoutDay > 0 && <p className="text-xs text-slate-500">{t('memoryStats.withoutDay', { count: stats.withoutDay })}</p>}
        </div>
      )}
      {stats.topPlaces.length > 0 && (
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-slate-700">{t('memoryStats.topPlaces')}</h3>
          <ol className="space-y-1 text-sm text-slate-700">
            {stats.topPlaces.map((p, i) => (
              <li key={p.placeId} className="flex justify-between gap-2">
                <span className="min-w-0 truncate">{i + 1}. {placeName(p.placeId)}</span>
                <span className="shrink-0 tabular-nums text-slate-500">{t('memoryStats.total', { count: p.count })}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </Card>
  )
}
