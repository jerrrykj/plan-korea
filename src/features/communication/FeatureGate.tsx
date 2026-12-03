// Shows a screen only in a mode where its feature is on (e.g. Visitor-only M7 guide, M8); otherwise goes Home.
import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { isFeatureEnabled, type FeatureId } from '../../config/modeFeatures'
import { useSettingsStore } from '../../store/settingsStore'

export function FeatureGate({ feature, children }: { feature: FeatureId; children: ReactNode }) {
  const mode = useSettingsStore((s) => s.mode)
  return mode && isFeatureEnabled(mode, feature) ? children : <Navigate to="/" replace />
}
