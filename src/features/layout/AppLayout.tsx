// Page frame for the 5 main tabs. Phone: a centred column with the floating glass tab bar.
// Desktop (lg): the tabs become a glass rail on the left and the column sits beside it.
import { Outlet } from 'react-router-dom'
import { BottomNav } from '../../components/BottomNav'

export default function AppLayout() {
  return (
    <div className="min-h-screen lg:pl-64">
      <div className="mx-auto min-h-screen max-w-md pb-28 lg:max-w-2xl lg:px-8 lg:pb-12">
        <Outlet />
      </div>
      <BottomNav />
    </div>
  )
}
