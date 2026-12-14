// Small Leaflet map: tap to choose a point (proposal F1.2, hotel location).
import 'leaflet/dist/leaflet.css'
import { THEME } from '../config/theme'
import { AttributionControl, CircleMarker, MapContainer, TileLayer, useMapEvents } from 'react-leaflet'
import { DEFAULT_ORIGIN, TILE_ATTRIBUTION, TILE_URL } from '../config/map'
import type { LatLng } from '../core/geo'

interface LocationPickerProps {
  value: LatLng | null
  onPick: (point: LatLng) => void
  label: string
}

function ClickHandler({ onPick }: { onPick: (p: LatLng) => void }) {
  useMapEvents({
    click: (e) => onPick({ lat: Number(e.latlng.lat.toFixed(6)), lng: Number(e.latlng.lng.toFixed(6)) }),
  })
  return null
}

export function LocationPicker({ value, onPick, label }: LocationPickerProps) {
  const center = value ?? DEFAULT_ORIGIN
  return (
    <div role="region" aria-label={label} className="h-56 overflow-hidden rounded-2xl border border-slate-300">
      <MapContainer center={[center.lat, center.lng]} zoom={value ? 15 : 12} attributionControl={false} className="h-full w-full">
        <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
        <AttributionControl position="bottomright" prefix={false} />
        <ClickHandler onPick={onPick} />
        {value && (
          <CircleMarker
            center={[value.lat, value.lng]}
            radius={10}
            pathOptions={{ color: '#ffffff', weight: 3, fillColor: THEME.accent, fillOpacity: 1 }}
          />
        )}
      </MapContainer>
    </div>
  )
}
