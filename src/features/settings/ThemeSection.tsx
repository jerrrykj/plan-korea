// Settings card: choose Automatic (by the clock), Light or Dark.
import { useTranslation } from 'react-i18next'
import { Card } from '../../components/Card'
import { THEME_PREFERENCES, type ThemePreference } from '../../core/theme'
import { useSettingsStore } from '../../store/settingsStore'

const LABEL_KEY: Record<ThemePreference, string> = {
  auto: 'settings.themeAuto',
  light: 'settings.themeLight',
  dark: 'settings.themeDark',
}

export function ThemeSection() {
  const { t } = useTranslation()
  const theme = useSettingsStore((s) => s.theme)
  const setTheme = useSettingsStore((s) => s.setTheme)
  return (
    <Card>
      <h2 id="theme-title" className="font-semibold text-slate-900">
        {t('settings.themeTitle')}
      </h2>
      <p className="mb-3 mt-1 text-sm text-slate-500">{t('settings.themeHelp')}</p>
      <div role="radiogroup" aria-labelledby="theme-title" className="grid grid-cols-3 gap-1 rounded-2xl bg-slate-900/[0.06] p-1">
        {THEME_PREFERENCES.map((p) => (
          <button
            key={p}
            type="button"
            role="radio"
            aria-checked={theme === p}
            onClick={() => setTheme(p)}
            className={`min-h-11 rounded-xl text-sm font-semibold ${theme === p ? 'bg-primary text-white shadow-card' : 'text-slate-600 hover:bg-surface/60'}`}
          >
            {t(LABEL_KEY[p])}
          </button>
        ))}
      </div>
    </Card>
  )
}
