// First-launch screen: pick Visitor (English) or Local (한국어). Title is shown in both languages.
import { useTranslation } from 'react-i18next'
import { ModeOptionCard } from '../../components/ModeOptionCard'
import { APP_MODES } from '../../config/modeFeatures'
import { useSettingsStore } from '../../store/settingsStore'

export default function ModeChoiceScreen() {
  const { t } = useTranslation()
  const setMode = useSettingsStore((s) => s.setMode)
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 px-4 py-10">
      <div className="text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-accent">{t('app.name', { lng: 'en' })}</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">{t('mode.chooseTitle', { lng: 'en' })}</h1>
        <p lang="ko" className="mt-1 text-lg font-semibold text-slate-700">
          {t('mode.chooseTitle', { lng: 'ko' })}
        </p>
      </div>
      <div className="space-y-3">
        {APP_MODES.map((m) => (
          <ModeOptionCard key={m} mode={m} selected={false} onSelect={setMode} />
        ))}
      </div>
      <p className="text-center text-sm text-slate-500">
        {t('mode.changeLater', { lng: 'en' })}
        <br />
        <span lang="ko">{t('mode.changeLater', { lng: 'ko' })}</span>
      </p>
    </main>
  )
}
