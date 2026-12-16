// Main navigation (proposal 6.1). Phone: a floating glass bar at the bottom.
// Desktop (lg): the same links as a glass rail on the left, with the app name on top.
import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { TABS } from '../config/navigation'
import { TAB_ICONS } from './tabIcons'

export function BottomNav() {
  const { t } = useTranslation()
  return (
    <nav
      aria-label={t('nav.label')}
      className="fixed inset-x-0 bottom-0 z-[1100] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:inset-y-0 lg:right-auto lg:w-64 lg:p-4"
    >
      <div className="glass mx-auto max-w-md rounded-[1.75rem] !bg-white/70 p-1.5 shadow-float lg:flex lg:h-full lg:max-w-none lg:flex-col lg:p-3">
        <p className="relative hidden overflow-hidden rounded-2xl px-3 pb-4 pt-5 text-xl font-extrabold tracking-tight text-slate-900 lg:block">
          <span aria-hidden="true" className="dancheong absolute inset-x-3 top-0 h-1.5 rounded-full" />
          {t('app.name')}
        </p>
        <ul className="flex lg:flex-col lg:gap-1">
          {TABS.map((tab) => {
            const Icon = TAB_ICONS[tab.id]
            return (
              <li key={tab.id} className="flex-1 lg:flex-none">
                <NavLink
                  to={tab.path}
                  end={tab.path === '/'}
                  className={({ isActive }) =>
                    `group relative isolate flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-[1.25rem] text-[11px] font-semibold lg:min-h-12 lg:flex-row lg:justify-start lg:gap-3 lg:px-4 lg:text-[15px] ${
                      isActive ? 'text-white' : 'text-slate-600 hover:bg-white/70 hover:text-slate-900'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 -z-10 animate-pill-in overflow-hidden rounded-[1.25rem] bg-primary shadow-[0_10px_20px_-10px_rgb(45_91_227/0.9)]"
                        >
                          <span className="dancheong absolute inset-x-3 bottom-1 h-1 rounded-full opacity-90" />
                        </span>
                      )}
                      <Icon className="h-[22px] w-[22px]" />
                      <span>{t(`nav.${tab.id}`)}</span>
                    </>
                  )}
                </NavLink>
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
}
