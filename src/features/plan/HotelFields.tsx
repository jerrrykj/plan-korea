// Hotel section of the trip form: name, Korean address, and location by map tap or coordinates (F1.2).
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { FormField } from '../../components/FormField'
import { INPUT_CLASS } from '../../components/formStyles'
import { LocationPicker } from '../../components/LocationPicker'
import type { GeocodeHit } from '../../core/geocode'
import type { TripDraft, TripError } from '../../core/tripForm'
import { useGeocode } from './useGeocode'

interface HotelFieldsProps {
  draft: TripDraft
  error?: TripError
  onChange: (patch: Partial<TripDraft>) => void
}

export function HotelFields({ draft, error, onChange }: HotelFieldsProps) {
  const { t, i18n } = useTranslation()
  const placePin = useCallback(
    (hit: GeocodeHit) => onChange({ hotelLat: hit.lat.toFixed(6), hotelLng: hit.lng.toFixed(6), confirmOutsideKorea: false }),
    [onChange],
  )
  const geocode = useGeocode(placePin, i18n.language === 'ko' ? 'ko' : 'en')
  const canSearch = (draft.hotelAddressKo.trim() !== '' || draft.hotelName.trim() !== '') && geocode.state.status !== 'searching'
  const lat = Number(draft.hotelLat)
  const lng = Number(draft.hotelLng)
  const point = draft.hotelLat !== '' && draft.hotelLng !== '' && Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null
  const message = error && error !== 'outsideKorea' ? t(`trip.errors.${error}`) : undefined

  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-semibold text-slate-800">{t('trip.hotel')}</legend>
      <p className="text-xs text-slate-500">{t('trip.hotelHelp')}</p>
      <FormField id="trip-hotel-name" label={t('trip.hotelName')}>
        <input id="trip-hotel-name" className={INPUT_CLASS} value={draft.hotelName} onChange={(e) => onChange({ hotelName: e.target.value })} />
      </FormField>
      <FormField id="trip-hotel-address" label={t('trip.hotelAddress')}>
        <input
          id="trip-hotel-address"
          lang="ko"
          className={INPUT_CLASS}
          value={draft.hotelAddressKo}
          placeholder={t('trip.hotelAddressPlaceholder')}
          onChange={(e) => onChange({ hotelAddressKo: e.target.value })}
        />
      </FormField>
      <div className="space-y-1">
        <button
          type="button"
          disabled={!canSearch}
          onClick={() => void geocode.find(draft.hotelAddressKo, draft.hotelName)}
          className="flex min-h-11 w-full items-center justify-center rounded-xl bg-slate-900 px-4 text-sm font-semibold text-slate-50 disabled:bg-slate-300"
        >
          {geocode.state.status === 'searching' ? t('trip.findingAddress') : t('trip.findAddress')}
        </button>
        <p aria-live="polite" className="text-xs text-slate-600">
          {geocode.state.status === 'found' && t('trip.addressFound', { label: geocode.state.hit.label })}
          {geocode.state.status === 'notFound' && t('trip.addressNotFound')}
          {geocode.state.status === 'error' && t('trip.addressError')}
          {geocode.state.status === 'idle' && t('trip.findAddressHelp')}
        </p>
      </div>
      <LocationPicker
        value={point}
        label={t('trip.hotelMap')}
        onPick={(p) => onChange({ hotelLat: String(p.lat), hotelLng: String(p.lng), confirmOutsideKorea: false })}
      />
      <div className="grid grid-cols-2 gap-2">
        <FormField id="trip-hotel-lat" label={t('trip.latitude')}>
          <input id="trip-hotel-lat" inputMode="decimal" className={INPUT_CLASS} value={draft.hotelLat} aria-invalid={!!message} onChange={(e) => onChange({ hotelLat: e.target.value, confirmOutsideKorea: false })} />
        </FormField>
        <FormField id="trip-hotel-lng" label={t('trip.longitude')}>
          <input id="trip-hotel-lng" inputMode="decimal" className={INPUT_CLASS} value={draft.hotelLng} aria-invalid={!!message} onChange={(e) => onChange({ hotelLng: e.target.value, confirmOutsideKorea: false })} />
        </FormField>
      </div>
      {message && <p role="alert" className="text-sm text-red-700">{message}</p>}
      {error === 'outsideKorea' && (
        <label className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          <input type="checkbox" className="mt-1 h-4 w-4" checked={draft.confirmOutsideKorea} onChange={(e) => onChange({ confirmOutsideKorea: e.target.checked })} />
          <span>{t('trip.errors.outsideKorea')}</span>
        </label>
      )}
      {point && (
        <button type="button" className="min-h-11 text-sm font-semibold text-slate-600" onClick={() => onChange({ hotelLat: '', hotelLng: '', confirmOutsideKorea: false })}>
          {t('trip.clearHotel')}
        </button>
      )}
    </fieldset>
  )
}
