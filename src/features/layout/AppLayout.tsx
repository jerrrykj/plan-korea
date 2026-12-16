// Page frame for the 5 main tabs. Phone: a centred column with the floating glass tab bar.
// Desktop (lg): the tabs become a glass rail on the left and the column sits beside it; the tab home
// screens get a wide area for two columns (layout A), other screens stay a readable column.
import { Outlet, useLocation } from 'react-router-dom'
import { BottomNav } from '../../components/BottomNav'
import { WIDE_PATHS } from '../../config/navigation'

export default function AppLayout() {
  // Keyed by path: each new screen plays the short enter animation once.
  const { pathname } = useLocation()
  return (
    <div className="min-h-screen lg:pl-64">
      <div
        key={pathname}
        className={`page-enter mx-auto min-h-screen max-w-md pb-28 lg:px-8 lg:pb-12 ${WIDE_PATHS.has(pathname) ? 'lg:max-w-6xl' : 'lg:max-w-2xl'}`}
      >
        <Outlet />
      </div>
      <BottomNav />
    </div>
  )
}
