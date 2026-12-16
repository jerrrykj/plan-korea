// Plan insights: travel time in the current order vs. the best order per day (F9.2) and Plan B use (F9.3).
import { useTranslation } from 'react-i18next'
import { Bar, BarChart, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card } from '../../components/Card'
import { PLAN_B_REASONS } from '../../core/recommender'
import { ACCENT, AXIS_TICK, CHART_HEIGHT, MUTED } from './chartStyle'
import type { TripInsights } from './useTripInsights'

export function TripStatsCard({ insights }: { insights: Pick<TripInsights, 'travel' | 'planB'> }) {
  const { t } = useTranslation()
  const { travel, planB } = insights
  if (travel.length === 0 && planB.total === 0) return null

  const rows = travel.map((d) => ({ ...d, label: t('insights.dayShort', { day: d.day }) }))
  const minutes = (v: unknown) => t('insights.minutes', { count: Number(v) })

  return (
    <Card className="space-y-3">
      <h2 className="font-semibold text-slate-900">{t('insights.tripTitle')}</h2>
      {rows.length > 0 && (
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-slate-700">{t('insights.travelTitle')}</h3>
          <div style={{ height: CHART_HEIGHT }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rows}>
                <XAxis dataKey="label" tick={AXIS_TICK} />
                <YAxis tick={AXIS_TICK} width={36} />
                <Tooltip formatter={minutes} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="current" name={t('insights.currentOrder')} fill={MUTED} />
                <Bar dataKey="optimized" name={t('insights.bestOrder')} fill={ACCENT} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-slate-500">{t('insights.travelHelp')}</p>
        </div>
      )}
      {planB.total > 0 && (
        <div className="space-y-1 text-sm">
          <h3 className="font-semibold text-slate-700">{t('insights.planBTitle')}</h3>
          <p className="text-slate-700">
            {t('insights.planBSummary', {
              count: planB.total,
              accepted: planB.accepted,
              pct: Math.round((planB.acceptanceRate ?? 0) * 100),
            })}
          </p>
          <ul className="flex flex-wrap gap-1.5">
            {PLAN_B_REASONS.filter((r) => planB.byReason[r]).map((r) => (
              <li key={r} className="rounded-full bg-slate-900/[0.05] px-2.5 py-1 text-slate-700">
                {t(`planB.reasons.${r}`)} · {planB.byReason[r]}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  )
}
