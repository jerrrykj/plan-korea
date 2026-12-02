// Page frame for the 5 main tabs: centered mobile-width column + bottom navigation.
import { Outlet } from 'react-router-dom'
import { BottomNav } from '../../components/BottomNav'

export default function AppLayout() {
  return (
    <div className="mx-auto min-h-screen max-w-md pb-24">
      <Outlet />
      <BottomNav />
    </div>
  )
}
