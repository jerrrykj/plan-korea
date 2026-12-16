// "Apps to have" (#/apps): what to use for things Plan Korea does not do itself, grouped by need.
import { useTranslation } from 'react-i18next'
import { BackHeader } from '../../components/BackHeader'
import { ExternalIcon } from '../../components/icons'
import { APP_GROUPS, LINKS_CHECKED, USEFUL_APPS } from '../../config/usefulApps'

export default function UsefulAppsPage() {
  const { t } = useTranslation()
  return (
    <>
      <BackHeader title={t('apps.title')} subtitle={t('apps.subtitle')} to="/" />
      <div className="space-y-5 px-4 pb-6">
        {APP_GROUPS.map((group) => (
          <section key={group} aria-labelledby={`apps-${group}`}>
            <h2 id={`apps-${group}`} className="mb-2 text-base font-bold text-slate-900">{t(`apps.group.${group}`)}</h2>
            <ul className="grid gap-2 sm:grid-cols-2">
              {USEFUL_APPS.filter((a) => a.group === group).map((app) => (
                <li key={app.id}>
                  <a
                    href={app.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-16 items-center gap-3 rounded-3xl border border-edge/90 bg-surface/70 p-4 shadow-card hover:-translate-y-0.5 hover:bg-surface/90"
                  >
                    <img
                      src={`${import.meta.env.BASE_URL}icons/apps/${app.icon}`}
                      alt=""
                      width={44}
                      height={44}
                      loading="lazy"
                      className="h-11 w-11 shrink-0 rounded-xl bg-white object-contain p-1 shadow-sm ring-1 ring-slate-900/5"
                      onError={(e) => (e.currentTarget.style.visibility = 'hidden')}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-slate-900">{app.name}</span>
                      <span className="block text-sm text-slate-600">{t(`apps.what.${app.id}`)}</span>
                      <span className="mt-1 block text-xs font-medium text-sun-ink">💡 {t(`apps.tip.${app.id}`)}</span>
                    </span>
                    <ExternalIcon className="h-5 w-5 shrink-0 text-slate-400" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <p className="text-xs text-slate-500">{t('apps.note', { date: LINKS_CHECKED })}</p>
      </div>
    </>
  )
}
