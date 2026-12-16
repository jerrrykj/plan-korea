// First-launch screen: pick Visitor (English) or Local (한국어). Title is shown in both languages.
// Behind it, a slideshow of eight places round Korea (full-screen photos, the city's name in Hangul)
// with a small map whose route travels to each place in turn.
import { useTranslation } from 'react-i18next'
import { AppLogo } from '../../components/AppLogo'
import { ModeOptionCard } from '../../components/ModeOptionCard'
import { MAP_PLACES } from '../../config/mapPlaces'
import { APP_MODES } from '../../config/modeFeatures'
import { useSettingsStore } from '../../store/settingsStore'
import { CinemaSlides } from './CinemaSlides'
import { TripMiniMap } from './TripMiniMap'
import { useSlideIndex } from './useSlideIndex'
import './cinema.css'

const SLIDE_MS = 6000

function PhotoCredits() {
  const { t } = useTranslation()
  return (
    <details className="text-xs text-white/60">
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

/** Hangul city name, place line, and one bar per slide (a bar jumps to its place). */
function CityCaption({ index, onPick }: { index: number; onPick: (i: number) => void }) {
  const { t } = useTranslation()
  const place = MAP_PLACES[index]!
  return (
    <div className="text-white lg:text-right">
      <div key={place.id} aria-live="polite">
        <p lang="ko" className="cinema-rise text-6xl font-black leading-none tracking-tight drop-shadow-lg lg:text-[8.5rem]">
          {t(`onboarding.city.${place.id}`)}
        </p>
        <p className="cinema-rise-late mt-2 text-xs font-bold uppercase tracking-[0.12em] text-white/90 drop-shadow lg:text-base lg:tracking-[0.18em]">
          {t(`onboarding.place.${place.id}`)}
        </p>
      </div>
      <div className="mt-3 flex gap-1.5 lg:justify-end">
        {MAP_PLACES.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => onPick(i)}
            aria-label={t('onboarding.showPlace', { place: t(`onboarding.place.${p.id}`) })}
            aria-current={i === index}
            className="flex h-6 items-center"
          >
            <span className="block h-1 w-6 overflow-hidden rounded-full bg-white/30 lg:w-8">
              {i === index && (
                <span
                  key={index}
                  className="cinema-fill block h-full w-full rounded-full bg-sun"
                  style={{ '--slide-ms': `${SLIDE_MS}ms` } as React.CSSProperties}
                />
              )}
              {i < index && <span className="block h-full w-full rounded-full bg-white/80" />}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

export default function ModeChoiceScreen() {
  const { t } = useTranslation()
  const setMode = useSettingsStore((s) => s.setMode)
  const [index, go] = useSlideIndex(MAP_PLACES.length, SLIDE_MS)

  return (
    <div className="relative min-h-[100dvh] overflow-x-hidden text-white">
      <CinemaSlides index={index} />

      {/* Top of a phone: city name left, map right. Desktop: map top right, name bottom right. */}
      <div className="relative z-10 flex items-start justify-between gap-3 px-5 pt-6 lg:contents">
        <div className="lg:absolute lg:bottom-12 lg:right-14 lg:z-10">
          <CityCaption index={index} onPick={go} />
        </div>
        <div className="w-28 shrink-0 rounded-2xl bg-[#0b0d18]/40 p-2.5 ring-1 ring-white/20 backdrop-blur-md lg:absolute lg:right-14 lg:top-10 lg:z-10 lg:w-60 lg:rounded-3xl lg:p-4">
          <TripMiniMap index={index} className="h-auto w-full" />
        </div>
      </div>

      <main className="relative z-10 mx-auto flex max-w-md flex-col gap-5 px-5 pb-8 pt-[30vh] lg:mx-0 lg:min-h-[100dvh] lg:max-w-xl lg:justify-center lg:px-16 lg:py-10">
        <div>
          <p className="mb-5 inline-flex items-center gap-3 text-lg font-extrabold tracking-tight">
            <AppLogo className="h-12 w-12 shrink-0 drop-shadow-lg" />
            {t('app.name', { lng: 'en' })}
          </p>
          <h1 className="text-[2rem] font-extrabold leading-tight drop-shadow lg:text-[2.6rem]">{t('mode.chooseTitle', { lng: 'en' })}</h1>
          <p lang="ko" className="mt-1.5 text-lg font-semibold text-white/80">
            {t('mode.chooseTitle', { lng: 'ko' })}
          </p>
        </div>
        <div className="space-y-3">
          {APP_MODES.map((m) => (
            <ModeOptionCard key={m} mode={m} selected={false} onSelect={setMode} />
          ))}
        </div>
        <p className="text-sm text-white/70">
          {t('mode.changeLater', { lng: 'en' })} <span lang="ko">{t('mode.changeLater', { lng: 'ko' })}</span>
        </p>
        <PhotoCredits />
      </main>
    </div>
  )
}
