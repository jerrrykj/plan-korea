// Money exchange for visitors (#/exchange): calculator, where and how to exchange, map searches, sources.
import { useTranslation } from 'react-i18next'
import { BackHeader } from '../../components/BackHeader'
import { EXCHANGE_CHECKED, EXCHANGE_SEARCHES, EXCHANGE_SOURCES, EXCHANGE_TIPS } from '../../config/exchange'
import { krwPerUnitFromTripRate } from '../../core/exchange'
import { naverMapSearchUrl } from '../../core/naverLinks'
import { useActiveTrip } from '../../store/tripStore'
import { ExchangeCalculator } from './ExchangeCalculator'

const LINK = 'flex min-h-11 items-center justify-center rounded-xl px-3 text-center text-sm font-semibold'
const kakaoSearchUrl = (query: string) => `https://map.kakao.com/?q=${encodeURIComponent(query)}`

export default function ExchangePage() {
  const { t } = useTranslation()
  const trip = useActiveTrip()
  const currency = trip?.homeCurrency ?? 'USD'

  return (
    <>
      <BackHeader title={t('exchange.title')} to="/" />
      <div className="space-y-4 px-4 pb-6">
        <p className="text-sm text-slate-600">{t('exchange.intro')}</p>
        <ExchangeCalculator currency={currency} startRate={krwPerUnitFromTripRate(trip?.exchangeRate)} />

        <section aria-labelledby="exchange-find" className="space-y-2">
          <h2 id="exchange-find" className="text-[13px] font-bold uppercase tracking-[0.08em] text-slate-500">{t('exchange.findTitle')}</h2>
          <div className="grid grid-cols-2 gap-2">
            <a href={naverMapSearchUrl(EXCHANGE_SEARCHES.nearby)} target="_blank" rel="noreferrer" className={`${LINK} bg-accent text-white`}>
              {t('exchange.nearNaver')}
            </a>
            <a href={kakaoSearchUrl(EXCHANGE_SEARCHES.nearby)} target="_blank" rel="noreferrer" className={`${LINK} border border-slate-200 bg-white/70 text-slate-800`}>
              {t('exchange.nearKakao')}
            </a>
            <a href={naverMapSearchUrl(EXCHANGE_SEARCHES.myeongdong)} target="_blank" rel="noreferrer" className={`${LINK} col-span-2 border border-slate-200 bg-white/70 text-slate-800`}>
              {t('exchange.myeongdong')}
            </a>
          </div>
        </section>

        <section aria-labelledby="exchange-tips" className="space-y-2">
          <h2 id="exchange-tips" className="text-[13px] font-bold uppercase tracking-[0.08em] text-slate-500">{t('exchange.tipsTitle')}</h2>
          <ul className="space-y-2">
            {EXCHANGE_TIPS.map((id) => (
              <li key={id} className="rounded-2xl border border-white/90 bg-white/70 p-3.5 shadow-card">
                <h3 className="font-semibold text-slate-900">{t(`exchange.tips.${id}.title`)}</h3>
                <p className="mt-0.5 text-sm text-slate-700">{t(`exchange.tips.${id}.body`)}</p>
              </li>
            ))}
          </ul>
        </section>

        <p className="text-xs text-slate-500">
          {t('exchange.checked', { date: EXCHANGE_CHECKED })}{' '}
          {EXCHANGE_SOURCES.map((url, i) => (
            <a key={url} href={url} target="_blank" rel="noreferrer" className="underline">
              {t('tickets.source', { number: i + 1 })}
              {i < EXCHANGE_SOURCES.length - 1 ? ', ' : ''}
            </a>
          ))}
        </p>
      </div>
    </>
  )
}
