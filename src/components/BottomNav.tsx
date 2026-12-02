// Fixed 5-item bottom navigation bar (proposal 6.1).
import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { TABS } from '../config/navigation'
import { TAB_ICONS } from './tabIcons'

export function BottomNav() {
  const { t } = useTranslation()
  return (
    <nav
      aria-label={t('nav.label')}
      className="fixed inset-x-0 bottom-0 z-10 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <ul className="mx-auto flex max-w-md">
        {TABS.map((tab) => {
          const Icon = TAB_ICONS[tab.id]
          return (
            <li key={tab.id} className="flex-1">
              <NavLink
                to={tab.path}
                end={tab.path === '/'}
                className={({ isActive }) =>
                  `flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-medium ${
                    isActive ? 'text-accent' : 'text-slate-500 hover:text-slate-800'
                  }`
                }
              >
                <Icon />
                <span>{t(`nav.${tab.id}`)}</span>
              </NavLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
