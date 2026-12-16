// A place's board (F12.1-F12.5): "Trends" (links to shoot) and "My photos" (grid, link photos to trends).
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useParams } from 'react-router-dom'
import { BackHeader } from '../../components/BackHeader'
import { Card } from '../../components/Card'
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from '../../components/formStyles'
import { setStopStatus } from '../../core/itinerary'
import { photosOfPlace, stopsToMarkVisited } from '../../core/photos'
import { toggleTrendStatus, trendProgress } from '../../core/trends'
import { useTripStore } from '../../store/tripStore'
import { downloadPhotos, fileBaseName } from './downloadPhotos'
import { PhotoGrid } from './PhotoGrid'
import { PhotoViewer } from './PhotoViewer'
import { TrendCard } from './TrendCard'
import { TrendForm } from './TrendForm'
import { useMemories } from './useMemories'

type Tab = 'trends' | 'photos'

export default function PlaceBoardPage() {
  const { t } = useTranslation()
  const { placeId = '' } = useParams()
  const memories = useMemories()
  const setStops = useTripStore((s) => s.setStops)
  const [tab, setTab] = useState<Tab>('trends')
  const [open, setOpen] = useState<string | null>(null)
  const [visitDismissed, setVisitDismissed] = useState(false)
  if (!memories) return <Navigate to="/memories" replace />

  const { trip, trends, photos, placeName, save } = memories
  const placeTrends = trends.filter((tr) => tr.placeId === placeId)
  const placePhotos = photosOfPlace(photos, placeId)
  const progress = trendProgress(trends, placeId)
  const toVisit = stopsToMarkVisited(trip.stops ?? [], photos, placeId)
  const markVisited = () => setStops(trip.id, toVisit.reduce((stops, id) => setStopStatus(stops, id, 'VISITED'), trip.stops ?? []))
  const tabClass = (active: boolean) => `flex-1 rounded-lg px-2 py-2 font-medium ${active ? 'bg-surface/70 text-slate-900 shadow-sm' : 'text-slate-600'}`

  return (
    <>
      <BackHeader title={placeName(placeId)} subtitle={progress.total > 0 ? t('memories.shotProgress', progress) : undefined} to="/memories" />
      <div className="space-y-3 px-4 pb-6">
        {toVisit.length > 0 && !visitDismissed && (
          <Card className="space-y-2">
            <p className="text-sm text-slate-700">{t('memories.markVisitedAsk')}</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className={SECONDARY_BUTTON} onClick={() => setVisitDismissed(true)}>
                {t('memories.notNow')}
              </button>
              <button type="button" className={PRIMARY_BUTTON} onClick={markVisited}>
                {t('memories.markVisited')}
              </button>
            </div>
          </Card>
        )}
        <div role="tablist" className="flex gap-1 rounded-xl bg-slate-900/[0.05] p-1 text-sm">
          <button type="button" role="tab" aria-selected={tab === 'trends'} className={tabClass(tab === 'trends')} onClick={() => setTab('trends')}>
            {t('memories.trendsTab', { count: placeTrends.length })}
          </button>
          <button type="button" role="tab" aria-selected={tab === 'photos'} className={tabClass(tab === 'photos')} onClick={() => setTab('photos')}>
            {t('memories.photosTab', { count: placePhotos.length })}
          </button>
        </div>
        {tab === 'trends' ? (
          <>
            {placeTrends.length === 0 && <p className="text-sm text-slate-600">{t('memories.noTrends')}</p>}
            <ul className="space-y-2">
              {placeTrends.map((tr) => (
                <TrendCard
                  key={tr.id}
                  trend={tr}
                  photoCount={photos.filter((p) => p.trendId === tr.id).length}
                  onToggle={() => save({ trends: toggleTrendStatus(trends, tr.id) })}
                  onDelete={() =>
                    save({
                      trends: trends.filter((x) => x.id !== tr.id),
                      photos: photos.map((p) => (p.trendId === tr.id ? { ...p, trendId: undefined } : p)),
                    })
                  }
                />
              ))}
            </ul>
            <Card>
              <TrendForm placeId={placeId} onAdd={(trend) => save({ trends: [...trends, trend] })} />
            </Card>
          </>
        ) : (
          <>
            {placePhotos.length === 0 ? (
              <p className="text-sm text-slate-600">{t('memories.noPhotosHere')}</p>
            ) : (
              <>
                <p className="text-xs text-slate-500">{t('memories.tapToLink')}</p>
                <PhotoGrid photos={placePhotos} onOpen={(p) => setOpen(p.id)} />
                <button type="button" className={`${SECONDARY_BUTTON} w-full`} onClick={() => void downloadPhotos(placePhotos.map((p) => p.id), fileBaseName(placeName(placeId)))}>
                  {t('memories.downloadAll', { count: placePhotos.length })}
                </button>
              </>
            )}
          </>
        )}
      </div>
      {open && <PhotoViewer photoId={open} memories={memories} onClose={() => setOpen(null)} />}
    </>
  )
}
