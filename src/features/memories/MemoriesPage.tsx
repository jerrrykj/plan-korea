// Memories tab (proposal M12, 6.2): import photos, Unassigned tray, places with photo count and
// shot-list progress (each opens its board), and the album view.
import { lazy, Suspense, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Card } from '../../components/Card'
import { PRIMARY_BUTTON } from '../../components/formStyles'
import { TwoColumn } from '../../components/TwoColumn'
import { PageHeader } from '../../components/PageHeader'
import { unassignedPhotos } from '../../core/photos'
import { trendProgress } from '../../core/trends'
import { AlbumView } from './AlbumView'
import { ImportPhotosButton } from './ImportPhotosButton'
import { PhotoGrid } from './PhotoGrid'
import { PhotoViewer } from './PhotoViewer'
import { useMemories } from './useMemories'
import { ArrowRightIcon, PlayIcon } from '../../components/icons'

type View = 'places' | 'album'

// Recharts is downloaded only when the numbers card is shown.
const MemoryStatsCard = lazy(() => import('../insights/MemoryStatsCard'))

export default function MemoriesPage() {
  const { t } = useTranslation()
  const memories = useMemories()
  const [view, setView] = useState<View>('places')
  const [open, setOpen] = useState<string | null>(null)

  if (!memories) {
    return (
      <>
        <PageHeader title={t('nav.memories')} />
        <div className="px-4">
          <Card className="space-y-3 text-center">
            <p className="text-slate-700">{t('plan.noTrip')}</p>
            <Link to="/plan/new" className={`${PRIMARY_BUTTON} w-full`}>
              {t('home.createTrip')}
            </Link>
          </Card>
        </div>
      </>
    )
  }

  const { trip, trends, photos, tripPlaces, placeName } = memories
  const tray = unassignedPhotos(photos)
  const all = trendProgress(trends)
  const tabClass = (active: boolean) => `flex-1 rounded-lg px-2 py-2 font-medium ${active ? 'bg-surface/70 text-slate-900 shadow-sm' : 'text-slate-600'}`

  return (
    <>
      <PageHeader title={t('nav.memories')} subtitle={trip.name} />
      <div className="space-y-4 px-4 pb-6">
        <TwoColumn
          className="space-y-4"
          parts={[
            { key: 'start', side: true, node: (
              <>
        <ImportPhotosButton memories={memories} />
        <Link to="/memories/slideshow" className="flex min-h-14 items-center gap-3 rounded-[1.25rem] bg-spark px-4 font-semibold text-white shadow-[0_12px_26px_-14px_rgb(224_54_90/0.9)] hover:-translate-y-px hover:brightness-110">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface/20"><PlayIcon className="h-4 w-4" /></span>
          <span className="flex-1">{t('slideshow.open')}</span>
          <ArrowRightIcon className="h-5 w-5" />
        </Link>
        <p className="text-xs text-slate-500">{t('memories.privacy')}</p>
              </>
            ) },
            { key: 'tray', node: (
              <>
        {tray.length > 0 && (
          <Card className="space-y-2">
            <h2 className="font-semibold text-slate-900">{t('memories.trayTitle', { count: tray.length })}</h2>
            <p className="text-sm text-slate-600">{t('memories.trayHelp')}</p>
            <PhotoGrid photos={tray} onOpen={(p) => setOpen(p.id)} />
          </Card>
        )}
              </>
            ) },
            { key: 'places', node: (
              <>
        <div role="tablist" className="flex gap-1 rounded-xl bg-slate-900/[0.05] p-1 text-sm">
          <button type="button" role="tab" aria-selected={view === 'places'} className={tabClass(view === 'places')} onClick={() => setView('places')}>
            {t('memories.placesTab')}
          </button>
          <button type="button" role="tab" aria-selected={view === 'album'} className={tabClass(view === 'album')} onClick={() => setView('album')}>
            {t('memories.albumTab')}
          </button>
        </div>
        {view === 'album' ? (
          <AlbumView photos={photos} onOpen={(p) => setOpen(p.id)} />
        ) : tripPlaces.length === 0 ? (
          <p className="text-sm text-slate-600">{t('memories.noPlaces')}</p>
        ) : (
          <>
            {all.total > 0 && <p className="text-sm text-slate-600">{t('memories.shotProgress', all)}</p>}
            <ul className="space-y-2">
              {tripPlaces.map((p) => {
                const count = photos.filter((ph) => ph.placeId === p.id).length
                const progress = trendProgress(trends, p.id)
                return (
                  <li key={p.id}>
                    <Link to={`/memories/place/${encodeURIComponent(p.id)}`} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-surface/70 p-3 shadow-sm hover:border-accent">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold text-slate-900">{placeName(p.id)}</span>
                        <span className="block text-sm text-slate-500">
                          {t('memories.photoCount', { count })}
                          {progress.total > 0 && ` · ${t('memories.shotProgress', progress)}`}
                        </span>
                      </span>
                      <span aria-hidden="true" className="text-slate-400">›</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </>
        )}
              </>
            ) },
            { key: 'stats', side: true, node: (
              <>
        <Suspense fallback={null}>
          <MemoryStatsCard memories={memories} />
        </Suspense>
              </>
            ) },
          ]}
        />
      </div>
      {open && <PhotoViewer photoId={open} memories={memories} onClose={() => setOpen(null)} />}
    </>
  )
}
