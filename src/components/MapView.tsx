// Leaflet + OpenStreetMap map with one colored circle per place (proposal F2.1).
// Circle markers avoid Leaflet's default PNG icons, which break under bundlers.
import 'leaflet/dist/leaflet.css'
import { useEffect, useMemo, useState } from 'react'
import { AttributionControl, CircleMarker, MapContainer, Polyline, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import { latLngBounds } from 'leaflet'
import { CATEGORY_COLORS } from '../config/categories'
import { THEME } from '../config/theme'
import { DEFAULT_ORIGIN, DETAIL_ZOOM, MAX_PUBLIC_MARKERS, PUBLIC_MIN_ZOOM, TILE_ATTRIBUTION, TILE_URL } from '../config/map'
import { pickInBox, type Box, type LatLng } from '../core/geo'
import type { Place } from '../data/placeSchema'

interface MapViewProps {
  /** Places drawn as markers. */
  places: readonly Place[]
  /** Places the first view should fit (defaults to `places`), so filtering does not change the start view. */
  allPlaces?: readonly Place[]
  selectedId: string | null
  onSelect: (id: string) => void
  userLocation?: LatLng | null
  /** Pixels covered at the bottom by a collapsed sheet; the first view keeps markers above it. */
  bottomInsetPx?: number
  /** Share of the map height covered when a place is selected; the place is centered above it. */
  selectedInsetRatio?: number
  /** Day route drawn as a line (hotel -> stops -> hotel). */
  route?: readonly LatLng[]
  /** Hotel drawn as a dark marker. */
  hotel?: LatLng | null
  /** Start view (center + zoom) instead of fitting `allPlaces`, e.g. a destination without curated places. */
  startView?: { center: LatLng; zoom: number }
  label: string
}

/** Moves the map to the selected place, shifted up so it is not hidden by the bottom sheet. */
function FlyToSelected({ place, insetRatio }: { place: Place | undefined; insetRatio: number }) {
  const map = useMap()
  useEffect(() => {
    if (!place) return
    const zoom = Math.max(map.getZoom(), DETAIL_ZOOM)
    const shift = (map.getSize().y * insetRatio) / 2
    const point = map.project([place.lat, place.lng], zoom).add([0, shift])
    map.flyTo(map.unproject(point, zoom), zoom, { duration: 0.6 })
  }, [map, place, insetRatio])
  return null
}

/** Current view of the map (padded box + zoom), updated after each move or zoom. */
function useMapView(): { box: Box; zoom: number } {
  const read = (m: ReturnType<typeof useMap>) => {
    const b = m.getBounds().pad(0.25)
    return { box: { south: b.getSouth(), west: b.getWest(), north: b.getNorth(), east: b.getEast() }, zoom: m.getZoom() }
  }
  const map = useMapEvents({ moveend: () => setView(read(map)) })
  const [view, setView] = useState(() => read(map))
  return view
}

interface PlaceMarkersProps {
  places: readonly Place[]
  selectedId: string | null
  onSelect: (id: string) => void
}

/**
 * Curated places are always drawn. Public places (thousands) are drawn smaller, only when zoomed in
 * and only those in view, so moving the map and changing filters stay fast.
 */
function PlaceMarkers({ places, selectedId, onSelect }: PlaceMarkersProps) {
  const { box, zoom } = useMapView()
  const drawn = useMemo(() => {
    const curated = places.filter((p) => p.source !== 'public')
    const publicPlaces = places.filter((p) => p.source === 'public')
    const visible = zoom >= PUBLIC_MIN_ZOOM ? pickInBox(publicPlaces, box, MAX_PUBLIC_MARKERS) : []
    const selected = publicPlaces.find((p) => p.id === selectedId)
    if (selected && !visible.includes(selected)) visible.push(selected)
    // Public first, so curated places are drawn on top.
    return [...visible, ...curated]
  }, [places, box, zoom, selectedId])
  return drawn.map((p) => {
    const isPublic = p.source === 'public'
    return (
      <CircleMarker
        key={p.id}
        center={[p.lat, p.lng]}
        radius={p.id === selectedId ? 12 : isPublic ? 5 : 8}
        pathOptions={{
          color: '#ffffff',
          weight: isPublic ? 1 : 2,
          fillColor: CATEGORY_COLORS[p.category],
          fillOpacity: isPublic ? 0.75 : 1,
        }}
        eventHandlers={{ click: () => onSelect(p.id) }}
      />
    )
  })
}

export function MapView({
  places,
  allPlaces,
  selectedId,
  onSelect,
  userLocation,
  bottomInsetPx = 0,
  selectedInsetRatio = 0,
  route,
  hotel,
  label,
  startView,
}: MapViewProps) {
  const fitPoints: LatLng[] = [...(allPlaces ?? places), ...(hotel ? [hotel] : [])]
  const bounds = latLngBounds(fitPoints.map((p) => [p.lat, p.lng]))
  // Fitting one point (a new trip with only its hotel) or none gives no zoom and breaks Leaflet: center instead.
  const onePoint = fitPoints.length <= 1 ? { center: fitPoints[0] ?? DEFAULT_ORIGIN, zoom: fitPoints.length ? DETAIL_ZOOM : 12 } : undefined
  const view = startView ?? onePoint
  const selected = places.find((p) => p.id === selectedId)
  return (
    <div role="region" aria-label={label} className="h-full w-full">
      <MapContainer
        {...(view
          ? { center: [view.center.lat, view.center.lng] as [number, number], zoom: view.zoom }
          : { bounds, boundsOptions: { paddingTopLeft: [24, 24] as [number, number], paddingBottomRight: [24, bottomInsetPx + 24] as [number, number] } })}
        attributionControl={false}
        // Canvas draws thousands of circle markers (public data) much faster than SVG.
        preferCanvas
        className="h-full w-full"
      >
        <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
        <AttributionControl position="topright" prefix={false} />
        {route && route.length > 1 && (
          <Polyline positions={route.map((p) => [p.lat, p.lng])} pathOptions={{ color: THEME.accent, weight: 3, opacity: 0.7, dashArray: '6 6' }} />
        )}
        {hotel && (
          <CircleMarker
            center={[hotel.lat, hotel.lng]}
            radius={9}
            pathOptions={{ color: '#ffffff', weight: 3, fillColor: THEME.ink, fillOpacity: 1 }}
          />
        )}
        <PlaceMarkers places={places} selectedId={selectedId} onSelect={onSelect} />
        {userLocation && (
          <CircleMarker
            center={[userLocation.lat, userLocation.lng]}
            radius={7}
            pathOptions={{ color: '#ffffff', weight: 3, fillColor: THEME.accent, fillOpacity: 1 }}
          />
        )}
        <FlyToSelected place={selected} insetRatio={selectedInsetRatio} />
      </MapContainer>
    </div>
  )
}
