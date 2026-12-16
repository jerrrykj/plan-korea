// Expenses grouped by day, newest day first (proposal 6.2 "Wallet: expense list grouped by day").
import { useTranslation } from 'react-i18next'
import { daysBetween } from '../../core/dates'
import type { Expense, Trip } from '../../data/tripSchema'
import { useMoneyText } from './useMoneyText'

interface ExpenseListProps {
  trip: Trip
  placeName: (placeId: string) => string | null
  onEdit: (expense: Expense) => void
}

export function ExpenseList({ trip, placeName, onEdit }: ExpenseListProps) {
  const { t } = useTranslation()
  const money = useMoneyText(trip)
  const expenses = trip.expenses ?? []
  if (expenses.length === 0) return <p className="rounded-2xl bg-surface/50 p-4 text-sm text-slate-600">{t('wallet.empty')}</p>

  const dates = [...new Set(expenses.map((e) => e.date))].sort().reverse()
  const name = (id: string) => trip.travelers.find((tr) => tr.id === id)?.name ?? '?'
  const dayLabel = (date: string) => {
    const day = daysBetween(trip.startDate, date) + 1
    return day >= 1 ? t('wallet.dayLabel', { day, date }) : date
  }

  return (
    <div className="space-y-4">
      {dates.map((date) => {
        const list = expenses.filter((e) => e.date === date)
        const total = list.reduce((sum, e) => sum + e.amount, 0)
        return (
          <section key={date}>
            <h3 className="mb-1 flex justify-between text-sm font-semibold text-slate-500">
              <span>{dayLabel(date)}</span>
              <span>{money(total)}</span>
            </h3>
            <ul className="stagger space-y-2">
              {list.map((e) => {
                const place = e.placeId ? placeName(e.placeId) : null
                return (
                  <li key={e.id}>
                    <button
                      type="button"
                      onClick={() => onEdit(e)}
                      className="flex w-full items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-surface/70 p-3 text-left hover:border-slate-300"
                    >
                      <span className="min-w-0">
                        <span className="block font-semibold text-slate-900">{e.note || t(`wallet.categories.${e.category}`)}</span>
                        <span className="block text-sm text-slate-500">
                          {t(`wallet.categories.${e.category}`)}
                          {place && ` · ${place}`}
                        </span>
                        <span className="block text-xs text-slate-500">
                          {t('wallet.paidBy', { name: name(e.payerId), count: e.split.length })}
                        </span>
                      </span>
                      <span className="shrink-0 font-semibold text-slate-900">{money(e.amount)}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
