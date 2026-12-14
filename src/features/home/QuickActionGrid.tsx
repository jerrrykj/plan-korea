// Quick action tiles on Home. Which tiles appear depends on the mode (from modeFeatures).
// Tiles open their screen when it exists (QUICK_ACTION_PATH); the others are wired up in later steps.
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { quickActionsFor, type AppMode } from '../../config/modeFeatures'
import { QUICK_ACTION_PATH } from '../../config/navigation'
import { ACTION_ICONS } from '../../components/actionIcons'

const TILE =
  'flex min-h-[6.5rem] flex-col items-center justify-center gap-2 rounded-3xl border border-slate-200/70 bg-white p-2 text-center text-[13px] font-semibold leading-tight text-slate-800 shadow-card'

export function QuickActionGrid({ mode }: { mode: AppMode }) {
  const { t } = useTranslation()
  const actions = quickActionsFor(mode)
  // 6 tiles -> 3 columns, 4 tiles -> 2 columns, so the grid has no half-empty row.
  const columns = actions.length % 3 === 0 ? 'grid-cols-3' : 'grid-cols-2'
  return (
    <section aria-labelledby="quick-actions-title">
      <h2 id="quick-actions-title" className="mb-3 text-[13px] font-bold uppercase tracking-[0.08em] text-slate-500">
        {t('home.quickActions')}
      </h2>
      <ul className={`grid gap-3 ${columns}`}>
        {actions.map((id) => {
          const { Icon, tint } = ACTION_ICONS[id]
          const content = (
            <>
              <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${tint}`}>
                <Icon className="h-6 w-6" />
              </span>
              {t(`quickActions.${id}`)}
            </>
          )
          return (
            <li key={id}>
              {QUICK_ACTION_PATH[id] ? (
                <Link to={QUICK_ACTION_PATH[id]} className={`${TILE} hover:-translate-y-0.5 hover:border-slate-300`}>
                  {content}
                </Link>
              ) : (
                <div className={TILE}>{content}</div>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
