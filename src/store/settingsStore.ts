// App settings store. Saved to localStorage so the chosen mode survives a reload.
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AppMode } from '../config/modeFeatures'
import type { ThemePreference } from '../core/theme'

export const SETTINGS_STORAGE_KEY = 'plan-korea-settings'

interface SettingsState {
  /** null until the user picks a mode on first launch. */
  mode: AppMode | null
  setMode: (mode: AppMode) => void
  /** Light / dark look; 'auto' follows the clock. */
  theme: ThemePreference
  setTheme: (theme: ThemePreference) => void
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      mode: null,
      setMode: (mode) => set({ mode }),
      theme: 'auto',
      setTheme: (theme) => set({ theme }),
    }),
    { name: SETTINGS_STORAGE_KEY, version: 1 },
  ),
)
