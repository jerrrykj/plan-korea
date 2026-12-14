// Fixed 5-item bottom navigation bar (proposal 6.1): a floating bar, the active tab on a jade pill.
import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { TABS } from '../config/navigation'
import { TAB_ICONS } from './tabIcons'

export function BottomNav() {
  const { t } = useTranslation()
  return (
    <nav
      aria-label={t('nav.label')}
      className="fixed inset-x-0 bottom-0 z-10 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      <ul className="mx-auto flex max-w-md rounded-[1.75rem] border border-slate-200/80 bg-white/90 p-1.5 shadow-float backdrop-blur-xl">
        {TABS.map((tab) => {
          const Icon = TAB_ICONS[tab.id]
          return (
            <li key={tab.id} className="flex-1">
              <NavLink
                to={tab.path}
                end={tab.path === '/'}
                className={({ isActive }) =>
                  `group flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-[1.25rem] text-[11px] font-semibold ${
                    isActive ? 'bg-accent-soft text-accent' : 'text-slate-500 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-[22px] w-[22px]" />
                <span>{t(`nav.${tab.id}`)}</span>
              </NavLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
