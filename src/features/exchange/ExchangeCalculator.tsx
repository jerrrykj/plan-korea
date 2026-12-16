// "How many won will I get?": amount x the rate on the booth board, and a second booth to compare.
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FormField } from '../../components/FormField'
import { INPUT_CLASS } from '../../components/formStyles'
import { boothDifference, toKrw } from '../../core/exchange'
import { formatKrw } from '../../core/money'

const num = (text: string) => Number(text.replace(/,/g, ''))

export function ExchangeCalculator({ currency, startRate }: { currency: string; startRate?: number }) {
  const { t, i18n } = useTranslation()
  const locale = i18n.language === 'ko' ? 'ko-KR' : 'en-US'
  const [amount, setAmount] = useState('100')
  const [rate, setRate] = useState(startRate ? String(startRate) : '')
  const [otherRate, setOtherRate] = useState('')
  const krw = toKrw(num(amount), num(rate))
  const diff = otherRate ? boothDifference(num(amount), num(rate), num(otherRate)) : 0

  return (
    <section aria-labelledby="exchange-calc" className="space-y-3 rounded-3xl border border-edge/90 bg-surface/70 p-4 shadow-card">
      <h2 id="exchange-calc" className="font-bold text-slate-900">{t('exchange.calcTitle')}</h2>
      <div className="grid grid-cols-2 gap-2">
        <FormField id="exchange-amount" label={t('exchange.amount', { currency })}>
          <input id="exchange-amount" inputMode="decimal" className={INPUT_CLASS} value={amount} onChange={(e) => setAmount(e.target.value)} />
        </FormField>
        <FormField id="exchange-rate" label={t('exchange.rate', { currency })}>
          <input id="exchange-rate" inputMode="decimal" className={INPUT_CLASS} value={rate} placeholder="1380" onChange={(e) => setRate(e.target.value)} />
        </FormField>
      </div>
      <p aria-live="polite" className="rounded-2xl bg-surface/50 p-3 text-lg font-bold text-slate-900">
        {krw > 0 ? t('exchange.youGet', { krw: formatKrw(krw, locale) }) : t('exchange.enterRate')}
      </p>
      <FormField id="exchange-other" label={t('exchange.otherRate', { currency })}>
        <input id="exchange-other" inputMode="decimal" className={INPUT_CLASS} value={otherRate} onChange={(e) => setOtherRate(e.target.value)} />
      </FormField>
      {krw > 0 && otherRate !== '' && toKrw(num(amount), num(otherRate)) > 0 && (
        <p aria-live="polite" className={`text-sm font-semibold ${diff > 0 ? 'text-emerald-700' : diff < 0 ? 'text-rose-700' : 'text-slate-700'}`}>
          {diff > 0 && t('exchange.otherBetter', { krw: formatKrw(diff, locale) })}
          {diff < 0 && t('exchange.firstBetter', { krw: formatKrw(-diff, locale) })}
          {diff === 0 && t('exchange.same')}
        </p>
      )}
      <p className="text-xs text-slate-500">{t('exchange.rateHelp')}</p>
    </section>
  )
}
