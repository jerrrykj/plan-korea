// Deals for visitors (#/deals, proposal M13, Visitor mode only): official discounts and passes.
// Expired deals are hidden, ending-soon and upcoming ones are labeled (src/core/deals.ts).
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BackHeader } from '../../components/BackHeader'
import { Chip } from '../../components/Chip'
import { visibleDeals, type ShownDeal } from '../../core/deals'
import { DEAL_CATEGORIES, type DealCategory } from '../../data/dealSchema'
import { useSeoulToday } from '../home/useSeoulToday'
import { useDeals } from './useDeals'

const BADGE: Record<ShownDeal['status'], string> = {
  endingSoon: 'bg-amber-100 text-amber-900',
  upcoming: 'bg-sky-100 text-sky-900',
  active: 'bg-emerald-100 text-emerald-900',
}

export default function DealsPage() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language === 'ko' ? 'ko' : 'en'
  const locale = lang === 'ko' ? 'ko-KR' : 'en-US'
  const today = useSeoulToday()
  const { deals, error } = useDeals()
  const [category, setCategory] = useState<DealCategory | null>(null)
  const shown = visibleDeals(deals, today, category ?? undefined)
  const date = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString(locale, { month: 'short', day: 'numeric', year: 'numeric' })

  const badge = ({ status, days, deal }: ShownDeal) =>
    status === 'endingSoon'
      ? t('deals.endsIn', { count: days ?? 0 })
      : status === 'upcoming'
        ? t('deals.startsOn', { date: date(deal.validFrom!) })
        : deal.validUntil
          ? t('deals.until', { date: date(deal.validUntil) })
          : t('deals.ongoing')

  return (
    <>
      <BackHeader title={t('deals.title')} to="/" />
      <div className="space-y-4 px-4 pb-6">
        <p className="text-sm text-slate-600">{t('deals.intro')}</p>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]" role="group" aria-label={t('deals.categoryLabel')}>
          <Chip active={category === null} onClick={() => setCategory(null)}>
            {t('deals.all')}
          </Chip>
          {DEAL_CATEGORIES.map((c) => (
            <Chip key={c} active={category === c} onClick={() => setCategory(category === c ? null : c)}>
              {t(`deals.categories.${c}`)}
            </Chip>
          ))}
        </div>
        {error && <p className="text-sm text-red-700">{t('deals.loadError')}</p>}
        {!error && shown.length === 0 && deals.length > 0 && <p className="text-sm text-slate-600">{t('deals.none')}</p>}
        <ul className="stagger space-y-3">
          {shown.map((s) => {
            const text = s.deal[lang]
            return (
              <li key={s.deal.id} className="space-y-2 rounded-3xl border border-edge/90 bg-surface/70 p-4 shadow-card">
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                  <span className="rounded-full bg-slate-900/[0.06] px-2.5 py-1 text-slate-700">{t(`deals.categories.${s.deal.category}`)}</span>
                  <span className="rounded-full bg-slate-900/[0.06] px-2.5 py-1 text-slate-700">
                    {s.deal.city ? t(`destinations.${s.deal.city}`) : t('deals.nationwide')}
                  </span>
                  <span className={`rounded-full px-2.5 py-1 ${BADGE[s.status]}`}>{badge(s)}</span>
                </div>
                <h2 className="text-lg font-bold text-slate-900">{text.title}</h2>
                <p className="text-sm text-slate-700">{text.body}</p>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span>{t('deals.checked', { date: date(s.deal.lastChecked) })}</span>
                  <a href={s.deal.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center font-semibold text-accent underline-offset-2 hover:underline">
                    {t('deals.officialSource')}
                  </a>
                </div>
              </li>
            )
          })}
        </ul>
        <p className="text-xs text-slate-500">{t('deals.disclaimer')}</p>
      </div>
    </>
  )
}
