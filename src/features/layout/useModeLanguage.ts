// Keeps the UI language (i18next + <html lang>) in step with the chosen mode.
import { useEffect } from 'react'
import i18n from '../../i18n'
import { languageForMode, type AppMode } from '../../config/modeFeatures'

export function useModeLanguage(mode: AppMode | null): void {
  useEffect(() => {
    if (!mode) return
    const lng = languageForMode(mode)
    void i18n.changeLanguage(lng)
    document.documentElement.lang = lng
  }, [mode])
}
