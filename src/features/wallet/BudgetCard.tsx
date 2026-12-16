// Budget bars (F6.4): today and whole trip, spent vs. budget for the group, warning at 80 % and 100 %.
import { useTranslation } from 'react-i18next'
import { Card } from '../../components/Card'
import { budgetLevel, totalOf, totalOn, type BudgetLevel } from '../../core/settlement'
import { tripLength } from '../../core/tripProgress'
import type { Trip } from '../../data/tripSchema'
import { useMoneyText } from './useMoneyText'

const BAR_COLOR: Record<BudgetLevel, string> = { ok: 'bg-emerald-500', warning: 'bg-amber-500', over: 'bg-red-600' }

function BudgetBar({ label, spent, budget, money }: { label: string; spent: number; budget: number; money: (n: number) => string }) {
  const { t } = useTranslation()
  const { ratio, level } = budgetLevel(spent, budget)
  return (
    <div className="space-y-1">
      <div className="text-sm">
        <p className="flex justify-between gap-2 font-semibold text-slate-700">
          <span>{label}</span>
          <span>{Math.round(ratio * 100)}%</span>
        </p>
        <p className="text-slate-600">{t('wallet.spentOf', { spent: money(spent), budget: money(budget) })}</p>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={budget}
        aria-valuenow={spent}
        className="h-2.5 overflow-hidden rounded-full bg-slate-900/[0.05]"
      >
        <div className={`h-full ${BAR_COLOR[level]}`} style={{ width: `${Math.min(100, ratio * 100)}%` }} />
      </div>
      {level !== 'ok' && (
        <p className={`text-xs font-medium ${level === 'over' ? 'text-red-700' : 'text-amber-800'}`}>
          {level === 'over' ? t('wallet.overBudget', { amount: money(spent - budget) }) : t('wallet.nearBudget', { pct: Math.round(ratio * 100) })}
        </p>
      )}
    </div>
  )
}

export function BudgetCard({ trip, today }: { trip: Trip; today: string }) {
  const { t } = useTranslation()
  const money = useMoneyText(trip)
  const expenses = trip.expenses ?? []
  const groupDaily = trip.dailyBudgetPerPerson * trip.travelers.length
  const inTrip = today >= trip.startDate && today <= trip.endDate
  return (
    <Card className="space-y-3">
      {inTrip && <BudgetBar label={t('wallet.today')} spent={totalOn(expenses, today)} budget={groupDaily} money={money} />}
      <BudgetBar
        label={t('wallet.wholeTrip')}
        spent={totalOf(expenses)}
        budget={groupDaily * tripLength(trip.startDate, trip.endDate)}
        money={money}
      />
      <p className="text-xs text-slate-500">{t('wallet.budgetHelp', { count: trip.travelers.length })}</p>
    </Card>
  )
}
