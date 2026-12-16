// Balances per traveler and "Settle up" transfers (F6.2), e.g. "Minh → Ji-woo ₩32,500".
import { useTranslation } from 'react-i18next'
import { Card } from '../../components/Card'
import { balances, settleUp } from '../../core/settlement'
import type { Trip } from '../../data/tripSchema'
import { useMoneyText } from './useMoneyText'
import { ArrowRightIcon } from '../../components/icons'

export function SettleUpCard({ trip }: { trip: Trip }) {
  const { t } = useTranslation()
  const money = useMoneyText(trip)
  const name = (id: string) => trip.travelers.find((tr) => tr.id === id)?.name ?? '?'
  const net = balances(trip.expenses ?? [], trip.travelers.map((tr) => tr.id))
  const transfers = settleUp(net)

  return (
    <Card className="space-y-3">
      <h2 className="font-semibold text-slate-900">{t('wallet.balances')}</h2>
      <ul className="space-y-1 text-sm">
        {trip.travelers.map((tr) => {
          const value = net[tr.id] ?? 0
          return (
            <li key={tr.id} className="flex justify-between gap-2">
              <span className="text-slate-800">{tr.name}</span>
              <span className={value > 0 ? 'text-emerald-700' : value < 0 ? 'text-red-700' : 'text-slate-500'}>
                {value > 0 ? t('wallet.getsBack', { amount: money(value) }) : value < 0 ? t('wallet.owes', { amount: money(-value) }) : t('wallet.even')}
              </span>
            </li>
          )
        })}
      </ul>

      <h3 className="border-t border-slate-100 pt-3 font-semibold text-slate-900">{t('wallet.settleUp')}</h3>
      {transfers.length === 0 ? (
        <p className="text-sm text-slate-600">{t('wallet.allSettled')}</p>
      ) : (
        <ul className="space-y-2">
          {transfers.map((tr) => (
            <li key={`${tr.from}-${tr.to}`} className="rounded-xl bg-surface/50 p-3 text-sm">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                {name(tr.from)} <ArrowRightIcon className="h-4 w-4 text-slate-400" /> {name(tr.to)}
              </span>
              <span className="float-right font-semibold text-slate-900">{money(tr.amount)}</span>
            </li>
          ))}
        </ul>
      )}
      {transfers.length > 0 && <p className="text-xs text-slate-500">{t('wallet.settleHelp', { count: transfers.length })}</p>}
    </Card>
  )
}
