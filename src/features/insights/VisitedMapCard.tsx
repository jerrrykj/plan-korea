// Visited-places map (proposal F9.4): every place the user checked in at. Tap a marker to open it in Explore.
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Card } from '../../components/Card'
import { MapView } from '../../components/MapView'
import { visitedPlaces } from '../../core/visitLog'
import type { Place } from '../../data/placeSchema'
import type { Trip } from '../../data/tripSchema'

export function VisitedMapCard({ trip, places }: { trip: Trip; places: readonly Place[] }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const visited = visitedPlaces(trip.stops ?? [], places)
  if (visited.length === 0) return null

  return (
    <Card className="space-y-2">
      <h2 className="font-semibold text-slate-900">{t('insights.visitedMapTitle')}</h2>
      <p className="text-sm text-slate-600">{t('insights.visitedMapCount', { count: visited.length })}</p>
      <div className="h-56 overflow-hidden rounded-2xl">
        <MapView
          places={visited}
          selectedId={null}
          onSelect={(placeId) => navigate('/explore', { state: { placeId } })}
          hotel={trip.hotel}
          label={t('insights.visitedMapTitle')}
        />
      </div>
      <p className="text-xs text-slate-500">{t('insights.visitedMapHelp')}</p>
    </Card>
  )
}
