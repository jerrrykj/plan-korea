// Home card: opens "Apps to have" (#/apps) for what Plan Korea does not do itself.
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ArrowRightIcon, ExternalIcon } from '../../components/icons'

export function AppsBanner() {
  const { t } = useTranslation()
  return (
    <Link
      to="/apps"
      className="flex min-h-16 items-center gap-3 rounded-3xl border border-edge/90 bg-surface/70 p-4 shadow-card hover:-translate-y-0.5 hover:bg-surface/90"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-jade-soft text-jade">
        <ExternalIcon className="h-6 w-6" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-slate-900">{t('apps.title')}</span>
        <span className="block text-sm text-slate-600">{t('apps.banner')}</span>
      </span>
      <ArrowRightIcon className="h-5 w-5 text-slate-400" />
    </Link>
  )
}
