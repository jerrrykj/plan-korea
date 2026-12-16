// Home card that opens the season guide on the current season in Korea.
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { seasonOfMonth } from '../../core/tickets'
import { useSeoulToday } from './useSeoulToday'
import { ArrowRightIcon } from '../../components/icons'
import { SEASON_ICONS } from '../../components/seasonIcons'


export function SeasonBanner() {
  const { t } = useTranslation()
  const season = seasonOfMonth(Number(useSeoulToday().slice(5, 7)))
  return (
    <Link
      to="/explore/seasons"
      className="flex min-h-16 items-center gap-3 rounded-3xl border border-edge/90 bg-surface/70 p-4 shadow-card hover:-translate-y-0.5 hover:bg-surface/90"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sun-soft text-sun-ink">
        {SEASON_ICONS[season]({ className: 'h-6 w-6' })}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-slate-900">{t('seasons.bannerTitle', { season: t(`seasons.${season}`) })}</span>
        <span className="block text-sm text-slate-600">{t(`seasons.bannerText.${season}`)}</span>
      </span>
      <ArrowRightIcon className="h-5 w-5 text-slate-400" />
    </Link>
  )
}
