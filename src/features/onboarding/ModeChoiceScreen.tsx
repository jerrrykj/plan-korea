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
        <p className="mb-6 inline-flex items-center gap-3 text-lg font-extrabold tracking-tight text-slate-900">
          <span aria-hidden="true" className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-[1.25rem] bg-slate-900 text-2xl font-extrabold text-white shadow-float">
            <span aria-hidden="true" className="dancheong absolute inset-x-0 top-0 h-1.5" />
            <span className="text-jade-bright">P</span>
            <span className="-ml-0.5 text-[#ff6b86]">K</span>
          </span>
          {t('app.name', { lng: 'en' })}
        </p>
        <h1 className=" text-[2rem] font-extrabold leading-tight text-slate-900">{t('mode.chooseTitle', { lng: 'en' })}</h1>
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
