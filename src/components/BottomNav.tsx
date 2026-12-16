// Main navigation (proposal 6.1). Phone: a floating glass bar at the bottom with Home in the middle
// as a raised round button inside a coloured ring. Desktop (lg): the same links as a glass rail on the
// left, Home first, with the logo and app name on top.
import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { PHONE_TAB_ORDER, TABS, type TabConfig } from '../config/navigation'
import { AppLogo } from './AppLogo'
import { TAB_ICONS } from './tabIcons'

const ORDERED: readonly TabConfig[] = PHONE_TAB_ORDER.map((id) => TABS.find((t) => t.id === id)!)

function TabLink({ tab }: { tab: TabConfig }) {
  const { t } = useTranslation()
  const Icon = TAB_ICONS[tab.id]
  return (
    <NavLink
      to={tab.path}
      end={tab.path === '/'}
      className={({ isActive }) =>
        `group relative isolate flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-[1.25rem] text-[11px] font-semibold lg:min-h-12 lg:flex-row lg:justify-start lg:gap-3 lg:px-4 lg:text-[15px] ${
          isActive ? 'text-white [text-shadow:0_1px_2px_rgb(21_24_38/0.35)]' : 'text-slate-600 hover:bg-surface/70 hover:text-slate-900'
        }`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span
              aria-hidden="true"
              className="absolute inset-0 -z-10 animate-pill-in rounded-[1.25rem] bg-obang shadow-[0_10px_22px_-10px_rgb(45_91_227/0.8)]"
            />
          )}
          <Icon className="h-[22px] w-[22px]" />
          <span>{t(`nav.${tab.id}`)}</span>
        </>
      )}
    </NavLink>
  )
}

/** Phone only: Home as a round button that rises above the bar, inside a five-colour ring. */
function HomeButton({ tab }: { tab: TabConfig }) {
  const { t } = useTranslation()
  const Icon = TAB_ICONS[tab.id]
  return (
    <NavLink to={tab.path} end aria-label={t(`nav.${tab.id}`)} className="group flex flex-col items-center gap-0.5 text-[11px] font-semibold">
      {({ isActive }) => (
        <>
          <span className="-mt-7 rounded-full bg-[conic-gradient(#2d5be3,#e0365a,#ffc53d,#17c3a5,#2d5be3)] p-1 shadow-float ring-4 ring-surface/90 transition-transform duration-150 ease-out group-active:scale-95">
            <span
              className={`flex h-14 w-14 items-center justify-center rounded-full ${
                isActive ? 'bg-ink text-white' : 'bg-surface text-slate-800'
              }`}
            >
              <Icon className="h-7 w-7" />
            </span>
          </span>
          <span className={isActive ? 'text-slate-900' : 'text-slate-600'}>{t(`nav.${tab.id}`)}</span>
        </>
      )}
    </NavLink>
  )
}

export function BottomNav() {
  const { t } = useTranslation()
  return (
    <nav
      aria-label={t('nav.label')}
      className="fixed inset-x-0 bottom-0 z-[1100] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:inset-y-0 lg:right-auto lg:w-64 lg:p-4"
    >
      <div className="glass mx-auto max-w-md rounded-[1.75rem] !bg-surface/70 p-1.5 shadow-float lg:flex lg:h-full lg:max-w-none lg:flex-col lg:p-3">
        <p className="relative hidden items-center gap-3 overflow-hidden rounded-2xl px-3 pb-4 pt-5 text-xl font-extrabold tracking-tight text-slate-900 lg:flex">
          <span aria-hidden="true" className="dancheong absolute inset-x-3 top-0 h-1.5 rounded-full" />
          <AppLogo className="h-9 w-9 shrink-0" />
          {t('app.name')}
        </p>
        <ul className="flex items-end lg:flex-col lg:items-stretch lg:gap-1">
          {ORDERED.map((tab) => (
            <li key={tab.id} className={`flex-1 lg:flex-none ${tab.id === 'home' ? 'flex justify-center lg:order-first lg:block' : ''}`}>
              {tab.id === 'home' ? (
                <>
                  <span className="lg:hidden">
                    <HomeButton tab={tab} />
                  </span>
                  <span className="hidden lg:block">
                    <TabLink tab={tab} />
                  </span>
                </>
              ) : (
                <TabLink tab={tab} />
              )}
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}
