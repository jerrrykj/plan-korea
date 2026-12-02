// Top-level routes. Before a mode is chosen, only the mode choice screen is shown.
import { Navigate, Route, Routes } from 'react-router-dom'
import { SETTINGS_PATH } from './config/navigation'
import AppLayout from './features/layout/AppLayout'
import { useModeLanguage } from './features/layout/useModeLanguage'
import ExplorePage from './features/explore/ExplorePage'
import HomePage from './features/home/HomePage'
import MemoriesPage from './features/memories/MemoriesPage'
import ModeChoiceScreen from './features/onboarding/ModeChoiceScreen'
import PlanPage from './features/plan/PlanPage'
import SettingsPage from './features/settings/SettingsPage'
import WalletPage from './features/wallet/WalletPage'
import { useSettingsStore } from './store/settingsStore'

export default function App() {
  const mode = useSettingsStore((s) => s.mode)
  useModeLanguage(mode)

  if (!mode) return <ModeChoiceScreen />

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="plan" element={<PlanPage />} />
        <Route path="explore" element={<ExplorePage />} />
        <Route path="wallet" element={<WalletPage />} />
        <Route path="memories" element={<MemoriesPage />} />
      </Route>
      <Route path={SETTINGS_PATH} element={<SettingsPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
