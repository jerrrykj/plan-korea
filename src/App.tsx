// Top-level routes. Before a mode is chosen, only the mode choice screen is shown.
import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { SETTINGS_PATH } from './config/navigation'
import AppLayout from './features/layout/AppLayout'
import { useModeLanguage } from './features/layout/useModeLanguage'
import HomePage from './features/home/HomePage'
import MemoriesPage from './features/memories/MemoriesPage'
import ModeChoiceScreen from './features/onboarding/ModeChoiceScreen'
import SettingsPage from './features/settings/SettingsPage'
import WalletPage from './features/wallet/WalletPage'
import { useSettingsStore } from './store/settingsStore'

// The map library is large, so screens with a map are downloaded only when they are opened.
const ExplorePage = lazy(() => import('./features/explore/ExplorePage'))
const PlanPage = lazy(() => import('./features/plan/PlanPage'))
const TripFormPage = lazy(() => import('./features/plan/TripFormPage'))

export default function App() {
  const mode = useSettingsStore((s) => s.mode)
  useModeLanguage(mode)

  if (!mode) return <ModeChoiceScreen />

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route
          path="plan"
          element={
            <Suspense fallback={null}>
              <PlanPage />
            </Suspense>
          }
        />
        <Route
          path="plan/new"
          element={
            <Suspense fallback={null}>
              <TripFormPage key="create" mode="create" />
            </Suspense>
          }
        />
        <Route
          path="plan/edit"
          element={
            <Suspense fallback={null}>
              <TripFormPage key="edit" mode="edit" />
            </Suspense>
          }
        />
        <Route
          path="explore"
          element={
            <Suspense fallback={null}>
              <ExplorePage />
            </Suspense>
          }
        />
        <Route path="wallet" element={<WalletPage />} />
        <Route path="memories" element={<MemoriesPage />} />
      </Route>
      <Route path={SETTINGS_PATH} element={<SettingsPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
