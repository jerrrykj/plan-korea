// Plan tab: the active trip and its itinerary, or a prompt to create one. Checklist comes in a later step.
import { lazy, Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Card } from '../../components/Card'
import { PRIMARY_BUTTON } from '../../components/formStyles'
import { PageHeader } from '../../components/PageHeader'
import { usePlacesStore } from '../../store/placesStore'
import { useActiveTrip, useTripStore } from '../../store/tripStore'
import { ItineraryView } from './ItineraryView'
import { TasteCard } from './TasteCard'
import { TripSummary } from './TripSummary'
import { TripSwitcher } from './TripSwitcher'

// Charts (Recharts) are downloaded separately from the itinerary.
const PlanInsights = lazy(() => import('../insights/PlanInsights'))

export default function PlanPage() {
  const { t } = useTranslation()
  const trip = useActiveTrip()
  const deleteTrip = useTripStore((s) => s.deleteTrip)
  const places = usePlacesStore((s) => s.places)

  return (
    <>
      <PageHeader title={t('nav.plan')} />
      <div className="space-y-4 px-4">
        {trip ? (
          <>
            <TripSwitcher />
            <TripSummary trip={trip} onDelete={() => deleteTrip(trip.id)} />
            <ItineraryView trip={trip} />
            {/* Desktop: taste and charts side by side under the itinerary. */}
            <div className="space-y-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6 lg:space-y-0">
              <TasteCard trip={trip} />
              <Suspense fallback={null}>
                <PlanInsights trip={trip} places={places} />
              </Suspense>
            </div>
          </>
        ) : (
          <Card className="space-y-3 text-center">
            <p className="text-slate-700">{t('plan.noTrip')}</p>
            <Link to="/plan/new" className={`${PRIMARY_BUTTON} w-full`}>
              {t('home.createTrip')}
            </Link>
          </Card>
        )}
      </div>
    </>
  )
}
