// First-launch screen: pick Visitor (English) or Local (한국어). Title is shown in both languages.
// Behind it, an animated map of Korea with photos of eight places (beside the choices on wide screens).
import { useTranslation } from 'react-i18next'
import { AppLogo } from '../../components/AppLogo'
import { ModeOptionCard } from '../../components/ModeOptionCard'
import { MAP_PLACES } from '../../config/mapPlaces'
import { APP_MODES } from '../../config/modeFeatures'
import { useSettingsStore } from '../../store/settingsStore'
import { KoreaMap } from './KoreaMap'

function PhotoCredits() {
  const { t } = useTranslation()
  return (
    <details className="text-center text-xs text-slate-500">
      <summary className="cursor-pointer list-none underline-offset-2 hover:underline">{t('onboarding.credits')}</summary>
      <ul className="mt-2 space-y-0.5">
        {MAP_PLACES.map((p) => (
          <li key={p.id}>
            <a href={p.source} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline">
              {t(`onboarding.place.${p.id}`)}
            </a>
            {` · ${p.author} · ${p.license}`}
          </li>
        ))}
      </ul>
    </details>
  )
}

export default function ModeChoiceScreen() {
  const { t } = useTranslation()
  const setMode = useSettingsStore((s) => s.setMode)
  return (
    <div className="relative min-h-screen overflow-x-hidden lg:grid lg:grid-cols-2 lg:items-center lg:gap-6 lg:px-10">
      {/* Phone: the map sits above the choices. Desktop: it stands beside them. Side room for the photo bubbles. */}
      <div className="flex justify-center px-16 pt-8 lg:order-2 lg:px-28 lg:pt-0">
        <KoreaMap className="h-[40vh] lg:h-auto lg:max-h-[88vh] lg:w-full" />
      </div>
      <main className="relative mx-auto flex max-w-md flex-col justify-center gap-6 px-4 pb-10 pt-6 lg:min-h-screen lg:py-10">
        <div className="text-center">
          <p className="mb-6 inline-flex items-center gap-3 text-lg font-extrabold tracking-tight text-slate-900">
            <AppLogo className="h-14 w-14 shrink-0 drop-shadow-lg" />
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
        <PhotoCredits />
      </main>
    </div>
  )
}
