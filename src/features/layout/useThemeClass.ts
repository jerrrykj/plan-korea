// Puts the "dark" class on <html> when the resolved theme is dark, and re-checks the clock every minute
// so "auto" switches at 6:00 and 18:00 without a reload.
import { useEffect, useState } from 'react'
import { resolveTheme } from '../../core/theme'
import { useSettingsStore } from '../../store/settingsStore'

export function useThemeClass(): void {
  const preference = useSettingsStore((s) => s.theme)
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    if (preference !== 'auto') return
    const id = window.setInterval(() => setNow(new Date()), 60_000)
    return () => window.clearInterval(id)
  }, [preference])

  const theme = resolveTheme(preference, now)
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.style.colorScheme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0d1020' : '#f4f5fa')
  }, [theme])
}
