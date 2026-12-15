// Home card that opens the season guide on the current season in Korea.
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { seasonOfMonth } from '../../core/tickets'
import { useSeoulToday } from './useSeoulToday'

const EMOJI = { spring: '🌸', summer: '🏖️', autumn: '🍁', winter: '⛷️' } as const

export function SeasonBanner() {
  const { t } = useTranslation()
  const season = seasonOfMonth(Number(useSeoulToday().slice(5, 7)))
  return (
    <Link
      to="/explore/seasons"
      className="flex min-h-16 items-center gap-3 rounded-3xl border border-slate-200/70 bg-white p-4 shadow-card hover:-translate-y-0.5 hover:border-slate-300"
    >
      <span aria-hidden="true" className="text-3xl">{EMOJI[season]}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-slate-900">{t('seasons.bannerTitle', { season: t(`seasons.${season}`) })}</span>
        <span className="block text-sm text-slate-600">{t(`seasons.bannerText.${season}`)}</span>
      </span>
      <span aria-hidden="true" className="text-slate-400">→</span>
    </Link>
  )
}
