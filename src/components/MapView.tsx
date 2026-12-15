// Leaflet + OpenStreetMap map with one colored circle per place (proposal F2.1).
// Circle markers avoid Leaflet's default PNG icons, which break under bundlers.
import 'leaflet/dist/leaflet.css'
import { useEffect } from 'react'
import { AttributionControl, CircleMarker, MapContainer, Polyline, TileLayer, useMap } from 'react-leaflet'
import { latLngBounds } from 'leaflet'
import { CATEGORY_COLORS } from '../config/categories'
import { THEME } from '../config/theme'
import { DETAIL_ZOOM, TILE_ATTRIBUTION, TILE_URL } from '../config/map'
import type { LatLng } from '../core/geo'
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
}: MapViewProps) {
  const fitPoints: LatLng[] = [...(allPlaces ?? places), ...(hotel ? [hotel] : [])]
  const bounds = latLngBounds(fitPoints.map((p) => [p.lat, p.lng]))
  const selected = places.find((p) => p.id === selectedId)
  return (
    <div role="region" aria-label={label} className="h-full w-full">
      <MapContainer
        bounds={bounds}
        boundsOptions={{ paddingTopLeft: [24, 24], paddingBottomRight: [24, bottomInsetPx + 24] }}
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
        {/* Public places (Tier B) first and smaller, so curated places are drawn on top and stand out. */}
        {[...places].sort((a, b) => Number(b.source === 'public') - Number(a.source === 'public')).map((p) => (
          <CircleMarker
            key={p.id}
            center={[p.lat, p.lng]}
            radius={p.id === selectedId ? 12 : p.source === 'public' ? 5 : 8}
            pathOptions={{
              color: '#ffffff',
              weight: p.source === 'public' ? 1 : 2,
              fillColor: CATEGORY_COLORS[p.category],
              fillOpacity: p.source === 'public' ? 0.75 : 1,
            }}
            eventHandlers={{ click: () => onSelect(p.id) }}
          />
        ))}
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
