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
        <span aria-hidden="true" className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-[1.4rem] bg-slate-900 text-3xl font-extrabold text-white shadow-float">
          <span className="text-[#5fc7b8]">P</span>
          <span className="-ml-0.5 text-brand-red">K</span>
        </span>
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">{t('app.name', { lng: 'en' })}</p>
        <h1 className="mt-3 text-[2rem] font-extrabold leading-tight text-slate-900">{t('mode.chooseTitle', { lng: 'en' })}</h1>
        <p lang="ko" className="mt-1.5 text-lg font-semibold text-slate-600">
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
