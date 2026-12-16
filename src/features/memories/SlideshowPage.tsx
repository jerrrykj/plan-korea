// Memories slideshow (#/memories/slideshow): one photo or clip per visited place, in itinerary
// order, with the place name in the middle; for one day or the whole trip. "Save as video" records
// the same show into a file on this device (no upload). Added after the proposal (video export).
import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BackHeader } from '../../components/BackHeader'
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from '../../components/formStyles'
import { formatDateRange } from '../../core/dates'
import { buildSlides, totalSeconds, type Slide } from '../../core/slideshow'
import { tripLength } from '../../core/tripProgress'
import { fileBaseName } from './downloadPhotos'
import { FRAME, type FrameText } from './slideshow/drawFrame'
import { loadSlideMedia, releaseSlideMedia, type LoadedMedia } from './slideshow/loadSlideMedia'
import { recordingType, recordShow } from './slideshow/recordShow'
import { runShow } from './slideshow/runShow'
import { useMemories } from './useMemories'
import { PlayIcon } from '../../components/icons'

type Status = 'idle' | 'playing' | 'recording'

export default function SlideshowPage() {
  const { t, i18n } = useTranslation()
  const memories = useMemories()
  const canvas = useRef<HTMLCanvasElement>(null)
  const abort = useRef<AbortController | null>(null)
  const [day, setDay] = useState<number | undefined>(undefined)
  const [loaded, setLoaded] = useState<{ slides: readonly Slide[]; media: Map<string, LoadedMedia> } | null>(null)
  const [playStatus, setStatus] = useState<Status>('idle')
  const [progress, setProgress] = useState(0)
  const [saved, setSaved] = useState<{ url: string; name: string } | null>(null)

  const trip = memories?.trip
  const slides = useMemo(() => (trip ? buildSlides(trip.stops ?? [], trip.photos ?? [], day) : []), [trip, day])
  const locale = i18n.language === 'ko' ? 'ko-KR' : 'en-US'
  const scopeLabel = day ? t('memories.day', { day }) : t('slideshow.wholeTrip')

  // Media of the current slides; while it loads (or after the day changes) the old set is not used.
  const media = loaded?.slides === slides ? loaded.media : null
  const status = media ? (playStatus === 'idle' ? 'ready' : playStatus) : 'loading'

  useEffect(() => {
    let alive = true
    let kept: Map<string, LoadedMedia> | null = null
    void loadSlideMedia(slides).then((m) => {
      kept = m
      if (!alive) return releaseSlideMedia(m)
      setLoaded({ slides, media: m })
    })
    return () => {
      alive = false
      abort.current?.abort()
      if (kept) releaseSlideMedia(kept)
    }
  }, [slides])

  useEffect(() => () => {
    if (saved) URL.revokeObjectURL(saved.url)
  }, [saved])

  if (!memories || !trip) return <BackHeader title={t('slideshow.title')} to="/memories" />

  const titleCard: FrameText = {
    title: trip.name,
    subtitle: day ? t('memories.day', { day }) : formatDateRange(trip.startDate, trip.endDate, locale),
  }
  const slideText = (s: Slide): FrameText => ({ title: memories.placeName(s.placeId), subtitle: t('memories.day', { day: s.day }) })

  const start = async (record: boolean) => {
    if (!canvas.current || !media) return
    abort.current?.abort()
    abort.current = new AbortController()
    setSaved(null)
    setStatus(record ? 'recording' : 'playing')
    const input = { canvas: canvas.current, slides, media, titleCard, slideText, onProgress: setProgress, signal: abort.current.signal }
    try {
      if (record) {
        const blob = await recordShow(input)
        const ext = blob.type.includes('mp4') ? 'mp4' : 'webm'
        setSaved({ url: URL.createObjectURL(blob), name: `${fileBaseName(`${trip.name} ${scopeLabel}`)}.${ext}` })
      } else await runShow(input)
    } catch (error) {
      console.error(error)
    }
    setStatus('idle')
  }

  const busy = status === 'playing' || status === 'recording'
  const canRecord = recordingType() !== null
  const days = tripLength(trip.startDate, trip.endDate)

  return (
    <>
      <BackHeader title={t('slideshow.title')} to="/memories" />
      <div className="space-y-4 px-4 pb-8">
        <label className="block space-y-1 text-sm font-semibold text-slate-800">
          {t('slideshow.scope')}
          <select
            className="block min-h-11 w-full rounded-xl border border-slate-200 bg-white/70 px-3 font-normal"
            value={day ?? ''}
            disabled={busy}
            onChange={(e) => setDay(e.target.value ? Number(e.target.value) : undefined)}
          >
            <option value="">{t('slideshow.wholeTrip')}</option>
            {Array.from({ length: days }, (_, i) => (
              <option key={i + 1} value={i + 1}>{t('memories.day', { day: i + 1 })}</option>
            ))}
          </select>
        </label>

        {slides.length === 0 ? (
          <p className="rounded-2xl bg-white/50 p-4 text-sm text-slate-700">{t('slideshow.empty')}</p>
        ) : (
          <>
            <p className="text-sm text-slate-600">{t('slideshow.summary', { count: slides.length, seconds: Math.round(totalSeconds(slides)) })}</p>
            <canvas
              ref={canvas}
              width={FRAME.width}
              height={FRAME.height}
              role="img"
              aria-label={t('slideshow.canvasLabel', { scope: scopeLabel })}
              className="mx-auto block aspect-[9/16] max-h-[60vh] w-auto rounded-2xl bg-slate-900"
            />
            {busy && (
              <div className="h-2 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
                <div className="h-full bg-planb" style={{ width: `${progress * 100}%` }} />
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className={PRIMARY_BUTTON} disabled={status !== 'ready'} onClick={() => void start(false)}>
                {status === 'loading' ? (
                  t('slideshow.loading')
                ) : (
                  <>
                    <PlayIcon className="h-4 w-4" />
                    {t('slideshow.play')}
                  </>
                )}
              </button>
              {busy ? (
                <button type="button" className={SECONDARY_BUTTON} onClick={() => abort.current?.abort()}>
                  {t('slideshow.stop')}
                </button>
              ) : (
                <button type="button" className={SECONDARY_BUTTON} disabled={status !== 'ready' || !canRecord} onClick={() => void start(true)}>
                  {t('slideshow.save')}
                </button>
              )}
            </div>
            {status === 'recording' && <p role="status" className="text-sm text-slate-600">{t('slideshow.recording')}</p>}
            {!canRecord && <p className="text-xs text-slate-500">{t('slideshow.noRecording')}</p>}
            {saved && (
              <a href={saved.url} download={saved.name} className={`${PRIMARY_BUTTON} w-full`}>
                {t('slideshow.download')}
              </a>
            )}
            <p className="text-xs text-slate-500">{t('slideshow.privacy')}</p>
          </>
        )}
      </div>
    </>
  )
}
