// Quick action tiles on Home. Which tiles appear depends on the mode (from modeFeatures).
// Tiles open their screen when it exists (QUICK_ACTION_PATH); the others are wired up in later steps.
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { quickActionsFor, type AppMode } from '../../config/modeFeatures'
import { QUICK_ACTION_PATH } from '../../config/navigation'

const TILE =
  'flex min-h-20 items-center justify-center rounded-2xl border border-slate-200 bg-white p-2 text-center text-sm font-medium text-slate-700 shadow-sm'

export function QuickActionGrid({ mode }: { mode: AppMode }) {
  const { t } = useTranslation()
  const actions = quickActionsFor(mode)
  // 6 tiles -> 3 columns, 4 tiles -> 2 columns, so the grid has no half-empty row.
  const columns = actions.length % 3 === 0 ? 'grid-cols-3' : 'grid-cols-2'
  return (
    <section aria-labelledby="quick-actions-title">
      <h2 id="quick-actions-title" className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
        {t('home.quickActions')}
      </h2>
      <ul className={`grid gap-3 ${columns}`}>
        {actions.map((id) => (
          <li key={id}>
            {QUICK_ACTION_PATH[id] ? (
              <Link to={QUICK_ACTION_PATH[id]} className={`${TILE} hover:border-accent`}>
                {t(`quickActions.${id}`)}
              </Link>
            ) : (
              <div className={TILE}>{t(`quickActions.${id}`)}</div>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
