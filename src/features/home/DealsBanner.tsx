// Home card for Visitor mode (proposal 6.2, M13): how many deals run today, opens #/deals.
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ACTION_ICONS } from '../../components/actionIcons'
import { ArrowRightIcon } from '../../components/icons'
import { visibleDeals } from '../../core/deals'
import { useDeals } from '../deals/useDeals'
import { useSeoulToday } from './useSeoulToday'

export function DealsBanner() {
  const { t } = useTranslation()
  const { deals } = useDeals()
  const shown = visibleDeals(deals, useSeoulToday())
  if (shown.length === 0) return null
  const { Icon, tint } = ACTION_ICONS.deals
  const soon = shown.filter((d) => d.status === 'endingSoon').length

  return (
    <Link
      to="/deals"
      className="flex min-h-16 items-center gap-3 rounded-3xl border border-edge/90 bg-surface/70 p-4 shadow-card hover:-translate-y-0.5 hover:bg-surface/90"
    >
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${tint}`}>
        <Icon className="h-6 w-6" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-slate-900">{t('deals.bannerTitle')}</span>
        <span className="block text-sm text-slate-600">
          {t('deals.bannerCount', { count: shown.length })}
          {soon > 0 && ` · ${t('deals.bannerSoon', { count: soon })}`}
        </span>
      </span>
      <ArrowRightIcon className="h-5 w-5 text-slate-400" />
    </Link>
  )
}
