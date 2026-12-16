// Explore tab (proposal M2, 6.2): Restaurant Finder controls on top, map in the middle,
// results sheet at the bottom. All filtering and sorting happens in src/core/filters.ts.
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router-dom'
import { BottomSheet } from '../../components/BottomSheet'
import { ArrowRightIcon } from '../../components/icons'
import { MapView } from '../../components/MapView'
import { haversineMeters } from '../../core/geo'
import { activeFilterCount, DEFAULT_FILTERS, findPlaces, type FinderFilters } from '../../core/filters'
import { destinationOf, useDestinationPlaces, usePlacesStore } from '../../store/placesStore'
import { DestinationSelect } from './DestinationSelect'
import { AddToPlanButton } from './AddToPlanButton'
import { FilterPanel } from './FilterPanel'
import { FinderQueryBox } from './FinderQueryBox'
import { FinderBar } from './FinderBar'
import { PlaceDetail } from './PlaceDetail'
import { PlaceList } from './PlaceList'
import { PlanBPanel } from '../planB/PlanBPanel'
import { ResultNotes } from './ResultNotes'
import { SheetHeader } from './SheetHeader'
import { useDeviceLocation } from './useDeviceLocation'
import { usePlanB } from '../planB/usePlanB'
import { useTasteProfile } from '../planB/useTasteProfile'
import { useActiveTrip } from '../../store/tripStore'
import { useSeoulClock } from './useSeoulClock'

const COLLAPSED_SHEET_PX = 128 // matches BottomSheet h-32
const EXPANDED_SHEET_RATIO = 0.62 // matches BottomSheet h-[62%]

export default function ExplorePage() {
  const { t } = useTranslation()
  const { status, load, destination, setDestination } = usePlacesStore()
  const places = useDestinationPlaces()
  // Plan B and an opened place may come from any loaded region, not only the destination's.
  const allLoaded = usePlacesStore((s) => s.places)
  const city = destinationOf(destination)
  const { location, status: locationStatus, request: requestLocation } = useDeviceLocation()
  const clock = useSeoulClock()
  const [filters, setFilters] = useState<FinderFilters>(DEFAULT_FILTERS)
  // The Places list opens a place here with router state { placeId }.
  const openedId = (useLocation().state as { placeId?: string } | null)?.placeId ?? null
  const [selectedId, setSelectedId] = useState<string | null>(openedId)
  const [expanded, setExpanded] = useState(openedId !== null)
  const [panelOpen, setPanelOpen] = useState(false)

  useEffect(() => {
    void load()
  }, [load])

  const origin = location ?? city.center
  const trip = useActiveTrip()
  const taste = useTasteProfile(trip, places)
  const tripRatings = trip?.ratings
  const ratings = useMemo(() => new Map((tripRatings ?? []).map((r) => [r.placeId, r.stars])), [tripRatings])
  const result = useMemo(
    () => findPlaces(places, filters, { origin, weekday: clock.weekday, minutes: clock.minutes, taste, ratings }),
    [places, filters, origin, clock.weekday, clock.minutes, taste, ratings],
  )
  // Look in all places, not only filtered ones: a Plan B suggestion may be outside the current filters.
  const selectedPlace = allLoaded.find((p) => p.id === selectedId)
  const selected = selectedPlace && { place: selectedPlace, distanceM: haversineMeters(origin, selectedPlace) }
  const planB = usePlanB({
    place: selectedPlace,
    places,
    weekday: clock.weekday,
    minutes: clock.minutes,
    budgetPerPerson: filters.maxPricePerPerson,
    taste,
  })
  const shownPlaces = useMemo(() => {
    // While Plan B suggestions are shown, the map shows only the original and its alternatives.
    if (selectedPlace && planB.result?.status === 'ok') {
      return [selectedPlace, ...planB.result.candidates.map((c) => c.place)]
    }
    const list = result.items.map((i) => i.place)
    return selectedPlace && !list.includes(selectedPlace) ? [...list, selectedPlace] : list
  },[result, selectedPlace, planB.result])

  // Seoul starts on the curated places (the demo areas); other cities start on their centre.
  const curatedHere = useMemo(() => places.filter((p) => p.source === 'curated'), [places])
  const startView = destination === 'seoul' && curatedHere.length > 0 ? undefined : { center: city.center, zoom: city.zoom }
  const changeDestination = (slug: string) => {
    setSelectedId(null)
    void setDestination(slug)
  }

  const update = (patch: Partial<FinderFilters>) => setFilters((f) => ({ ...f, ...patch }))
  const select = (id: string) => {
    setSelectedId(id)
    setExpanded(true)
  }

  return (
    // Fills the screen above the floating bottom navigation bar (70px bar + its bottom gap / safe area).
    <div className="fixed inset-x-0 top-0 bottom-[calc(70px+max(0.75rem,env(safe-area-inset-bottom)))] mx-auto flex max-w-md flex-col lg:left-64 lg:bottom-0 lg:max-w-none lg:p-4">
      <div className="glass relative z-[1001] space-y-3 overflow-hidden rounded-b-[1.75rem] px-4 pb-3 pt-5 lg:rounded-[1.75rem]">
        <span aria-hidden="true" className="dancheong absolute inset-x-0 top-0 h-1.5" />
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <h1 className="text-xl font-extrabold text-slate-900">{t('nav.explore')}</h1>
            <DestinationSelect value={destination} onChange={changeDestination} />
          </div>
          <Link
            to="/explore/places"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-slate-900 px-4 text-sm font-semibold text-slate-50 hover:bg-slate-800"
          >
            {t('places.open')} <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/explore/seasons" className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-sun-soft px-4 text-sm font-semibold text-sun-ink hover:bg-sun/40">
            {t('seasons.title')} <ArrowRightIcon className="h-4 w-4" />
          </Link>
          <Link to="/explore/famous" className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-brand-red-soft px-4 text-sm font-semibold text-red-ink hover:bg-brand-red/20">
            {t('highlights.open')} <ArrowRightIcon className="h-4 w-4" />
          </Link>
          <Link to="/explore/add" className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-accent-soft px-4 text-sm font-semibold text-accent-strong hover:bg-accent/20">
            + {t('customPlace.open')}
          </Link>
        </div>
        <FinderBar
          partySize={filters.partySize}
          maxPrice={filters.maxPricePerPerson}
          onPartySize={(partySize) => update({ partySize })}
          onMaxPrice={(maxPricePerPerson) => update({ maxPricePerPerson })}
        />
        <FinderQueryBox activeCount={activeFilterCount(filters)} onApply={update} onOpenFilters={() => setPanelOpen(true)} />
      </div>

      <div className="relative min-h-0 flex-1 overflow-hidden lg:mt-4 lg:rounded-[1.75rem]">
        {status === 'ready' && places.length > 0 && (
          <MapView
            key={destination}
            places={shownPlaces}
            allPlaces={curatedHere.length > 0 ? curatedHere : places}
            startView={startView}
            selectedId={selected ? selectedId : null}
            onSelect={select}
            userLocation={location}
            bottomInsetPx={COLLAPSED_SHEET_PX}
            selectedInsetRatio={EXPANDED_SHEET_RATIO}
            label={t('explore.mapLabel')}
          />
        )}

        <BottomSheet
          expanded={expanded}
          onToggle={() => setExpanded((e) => !e)}
          toggleLabel={expanded ? t('explore.hideList') : t('explore.showList')}
          header={
            selected ? null : (
              <SheetHeader
                status={status}
                shown={result.items.length}
                total={places.length}
                sortBy={filters.sortBy}
                onSortBy={(sortBy) => update({ sortBy })}
                usingLocation={location !== null}
                cityName={t(`destinations.${destination}`)}
                locationStatus={locationStatus}
                onRequestLocation={requestLocation}
                onRetry={() => void load()}
              />
            )
          }
        >
          {selected ? (
            <PlaceDetail
              place={selected.place}
              distanceM={selected.distanceM}
              onBack={() => setSelectedId(null)}
              actions={
                <>
                  <AddToPlanButton place={selected.place} />
                  <PlanBPanel planB={planB} onSelect={select} onShowAll={() => setSelectedId(null)} />
                </>
              }
            />
          ) : (
            status === 'ready' && (
              <div className="space-y-2">
                <ResultNotes
                  result={result}
                  partySize={filters.partySize}
                  canClear={activeFilterCount(filters) > 0}
                  onClear={() => setFilters({ ...DEFAULT_FILTERS, partySize: filters.partySize })}
                />
                <PlaceList items={result.items} partySize={filters.partySize} onSelect={select} />
              </div>
            )
          )}
        </BottomSheet>
      </div>
      {panelOpen && (
        <FilterPanel
          filters={filters}
          onChange={update}
          onClear={() => setFilters({ ...DEFAULT_FILTERS, partySize: filters.partySize, sortBy: filters.sortBy })}
          onClose={() => setPanelOpen(false)}
          nowMinutes={clock.minutes}
          shown={result.items.length}
        />
      )}
    </div>
  )
}
