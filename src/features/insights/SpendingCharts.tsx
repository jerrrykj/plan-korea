// Spending charts (F9.1): by day (stacked by category), by category, and per person (consumed vs. paid).
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Bar, BarChart, Cell, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card } from '../../components/Card'
import { EXPENSE_COLORS } from '../../config/expenseColors'
import type { TripInsights } from './useTripInsights'
import { ACCENT, AXIS_TICK, CHART_HEIGHT, MUTED, compactNumber } from './chartStyle'
import { EXPENSE_CATEGORIES } from '../../data/tripSchema'

const VIEWS = ['day', 'category', 'person'] as const
type View = (typeof VIEWS)[number]

interface Props {
  insights: Pick<TripInsights, 'days' | 'byCategory' | 'byTraveler'>
  money: (n: number) => string
}

export function SpendingCharts({ insights, money }: Props) {
  const { t, i18n } = useTranslation()
  const [view, setView] = useState<View>('day')
  const short = compactNumber(i18n.language === 'ko' ? 'ko-KR' : 'en-US')
  const catName = (c: string) => t(`wallet.categories.${c}`)
  const tooltip = <Tooltip formatter={(v) => money(Number(v))} />
  const yAxis = <YAxis tick={AXIS_TICK} tickFormatter={short} width={44} />

  const used = EXPENSE_CATEGORIES.filter((c) => insights.byCategory[c] > 0)
  const categoryRows = used.map((c) => ({ key: c, name: catName(c), total: insights.byCategory[c] }))
  const dayRows = insights.days.map((d) => ({ ...d, label: t('insights.dayShort', { day: d.day }) }))

  return (
    <Card className="space-y-3">
      <h2 className="font-semibold text-slate-900">{t('insights.spendingTitle')}</h2>
      <div role="tablist" className="flex gap-1 rounded-xl bg-slate-900/[0.05] p-1 text-sm">
        {VIEWS.map((v) => (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={view === v}
            onClick={() => setView(v)}
            className={`flex-1 rounded-lg px-2 py-1.5 font-medium ${view === v ? 'bg-surface/70 text-slate-900 shadow-sm' : 'text-slate-600'}`}
          >
            {t(`insights.by.${v}`)}
          </button>
        ))}
      </div>
      {used.length === 0 ? (
        <p className="text-sm text-slate-600">{t('insights.noSpending')}</p>
      ) : (
        <div style={{ height: CHART_HEIGHT }}>
          <ResponsiveContainer width="100%" height="100%">
            {view === 'day' ? (
              <BarChart data={dayRows}>
                <XAxis dataKey="label" tick={AXIS_TICK} />
                {yAxis}
                {tooltip}
                <Legend wrapperStyle={{ fontSize: 11 }} />
                {used.map((c) => (
                  <Bar key={c} dataKey={c} name={catName(c)} stackId="day" fill={EXPENSE_COLORS[c]} />
                ))}
              </BarChart>
            ) : view === 'category' ? (
              <BarChart data={categoryRows} layout="vertical" margin={{ left: 8 }}>
                <XAxis type="number" tick={AXIS_TICK} tickFormatter={short} />
                <YAxis type="category" dataKey="name" tick={AXIS_TICK} width={72} />
                {tooltip}
                <Bar dataKey="total" name={t('insights.total')}>
                  {categoryRows.map((r) => (
                    <Cell key={r.key} fill={EXPENSE_COLORS[r.key]} />
                  ))}
                </Bar>
              </BarChart>
            ) : (
              <BarChart data={insights.byTraveler}>
                <XAxis dataKey="name" tick={AXIS_TICK} />
                {yAxis}
                {tooltip}
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="consumed" name={t('insights.consumed')} fill={ACCENT} />
                <Bar dataKey="paid" name={t('insights.paid')} fill={MUTED} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  )
}
