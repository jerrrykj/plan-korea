// Add a custom place anywhere in Korea (proposal F2.3): tap the map or type coordinates, then name,
// category, price level, tags and opening hours. Validation lives in src/core/customPlace.ts.
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { BackHeader } from '../../components/BackHeader'
import { Chip } from '../../components/Chip'
import { FormField } from '../../components/FormField'
import { INPUT_CLASS, PILL, PILL_TONES, PRIMARY_BUTTON } from '../../components/formStyles'
import { LocationPicker } from '../../components/LocationPicker'
import { buildCustomPlace, parseCoordinates, type DraftProblem } from '../../core/customPlace'
import type { LatLng } from '../../core/geo'
import type { Place } from '../../data/placeSchema'
import { CATEGORIES, TAGS, type Category } from '../../data/vocabulary'
import { useCustomPlacesStore } from '../../store/customPlacesStore'
import { usePlacesStore } from '../../store/placesStore'
import { MyPlacesList } from './MyPlacesList'
import { PlacePackSection } from './PlacePackSection'
import { useDeviceLocation } from './useDeviceLocation'

const PRICE_LEVELS = [1, 2, 3, 4] as const
const WEEKDAYS = [1, 2, 3, 4, 5, 6, 0]

const toggle = <T,>(list: readonly T[], value: T): T[] => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value])

export default function AddPlacePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const allPlaces = usePlacesStore((s) => s.places)
  const load = usePlacesStore((s) => s.load)
  const { places: mine, add } = useCustomPlacesStore()
  const device = useDeviceLocation()

  const [point, setPoint] = useState<LatLng | null>(null)
  const [coordText, setCoordText] = useState('')
  const [coordError, setCoordError] = useState(false)
  const [nameEn, setNameEn] = useState('')
  const [nameKo, setNameKo] = useState('')
  const [category, setCategory] = useState<Category>('restaurant')
  const [priceLevel, setPriceLevel] = useState<1 | 2 | 3 | 4 | undefined>(undefined)
  const [tags, setTags] = useState<Place['tags']>([])
  const [knowHours, setKnowHours] = useState(false)
  const [open, setOpen] = useState('10:00')
  const [close, setClose] = useState('21:00')
  const [closedDays, setClosedDays] = useState<number[]>([])
  const [note, setNote] = useState('')
  const [problems, setProblems] = useState<DraftProblem[]>([])

  useEffect(() => {
    void load()
  }, [load])

  // "Use my location" fills the pin once the device answers.
  useEffect(() => {
    if (device.location) pick(device.location)
  }, [device.location])

  function pick(p: LatLng) {
    setPoint(p)
    setCoordText(`${p.lat}, ${p.lng}`)
    setCoordError(false)
  }

  const applyCoordinates = () => {
    const p = parseCoordinates(coordText)
    setCoordError(p === null)
    if (p) setPoint(p)
  }

  const save = () => {
    const ids = [...allPlaces.map((p) => p.id), ...mine.map((p) => p.id)]
    const result = buildCustomPlace(
      { nameEn, nameKo, category, point, priceLevel, tags, note, hours: knowHours ? { open, close, closedDays } : null },
      ids,
    )
    if (!result.ok) return setProblems(result.problems)
    add(result.place)
    navigate('/explore', { state: { placeId: result.place.id } })
  }

  const has = (p: DraftProblem) => problems.includes(p)
  const pointError = has('point') ? t('customPlace.errorPoint') : has('outsideKorea') ? t('customPlace.errorOutside') : undefined

  return (
    <div className="space-y-5 pb-6">
      <BackHeader title={t('customPlace.title')} subtitle={t('customPlace.subtitle')} to="/explore" />

      <section className="glass space-y-3 rounded-3xl p-4">
        <h2 className="text-base font-bold text-slate-900">{t('customPlace.whereTitle')}</h2>
        <p className="text-sm text-slate-600">{t('customPlace.whereHelp')}</p>
        <LocationPicker value={point} onPick={pick} label={t('customPlace.mapLabel')} />
        <FormField id="cp-coords" label={t('customPlace.coords')} hint={t('customPlace.coordsHint')} error={coordError ? t('customPlace.errorCoords') : pointError}>
          <div className="flex gap-2">
            <input
              id="cp-coords"
              className={INPUT_CLASS}
              inputMode="decimal"
              value={coordText}
              placeholder="37.5563, 126.9236"
              aria-invalid={coordError || pointError !== undefined}
              onChange={(e) => setCoordText(e.target.value)}
              onBlur={applyCoordinates}
              onKeyDown={(e) => e.key === 'Enter' && applyCoordinates()}
            />
            <button type="button" onClick={applyCoordinates} className={`${PILL} ${PILL_TONES.blue} min-h-12`}>
              {t('customPlace.useCoords')}
            </button>
          </div>
        </FormField>
        <button type="button" onClick={device.request} className={`${PILL} ${PILL_TONES.jade}`}>
          {device.status === 'locating' ? t('customPlace.locating') : t('customPlace.myLocation')}
        </button>
        {device.status === 'error' && <p className="text-sm text-red-700">{t('customPlace.locationError')}</p>}
      </section>

      <section className="glass space-y-4 rounded-3xl p-4">
        <h2 className="text-base font-bold text-slate-900">{t('customPlace.aboutTitle')}</h2>
        <FormField id="cp-name-en" label={t('customPlace.nameEn')} error={has('name') ? t('customPlace.errorName') : undefined}>
          <input id="cp-name-en" className={INPUT_CLASS} value={nameEn} aria-invalid={has('name')} onChange={(e) => setNameEn(e.target.value)} />
        </FormField>
        <FormField id="cp-name-ko" label={t('customPlace.nameKo')} hint={t('customPlace.nameHint')}>
          <input id="cp-name-ko" className={INPUT_CLASS} value={nameKo} lang="ko" onChange={(e) => setNameKo(e.target.value)} />
        </FormField>
        <FormField id="cp-category" label={t('customPlace.category')}>
          <select id="cp-category" className={INPUT_CLASS} value={category} onChange={(e) => setCategory(e.target.value as Category)}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {t(`category.${c}`)}
              </option>
            ))}
          </select>
        </FormField>
        <ChipGroup label={t('customPlace.price')}>
          {PRICE_LEVELS.map((level) => (
            <Chip key={level} active={priceLevel === level} onClick={() => setPriceLevel(priceLevel === level ? undefined : level)}>
              {'₩'.repeat(level)}
            </Chip>
          ))}
        </ChipGroup>
        <FormField id="cp-note" label={t('customPlace.note')} hint={t('customPlace.noteHint')}>
          <textarea id="cp-note" rows={2} className={`${INPUT_CLASS} py-3`} value={note} onChange={(e) => setNote(e.target.value)} />
        </FormField>
        <ChipGroup label={t('customPlace.tags')}>
          {TAGS.map((tag) => (
            <Chip key={tag} active={tags.includes(tag)} onClick={() => setTags(toggle(tags, tag))}>
              {t(`tags.${tag}`)}
            </Chip>
          ))}
        </ChipGroup>
      </section>

      <section className="glass space-y-3 rounded-3xl p-4">
        <label className="flex min-h-11 items-center gap-3 text-base font-bold text-slate-900">
          <input type="checkbox" className="h-5 w-5 accent-[var(--color-accent)]" checked={knowHours} onChange={(e) => setKnowHours(e.target.checked)} />
          {t('customPlace.knowHours')}
        </label>
        {!knowHours && <p className="text-sm text-slate-600">{t('customPlace.hoursUnknown')}</p>}
        {knowHours && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <FormField id="cp-open" label={t('customPlace.opens')}>
                <input id="cp-open" type="time" className={INPUT_CLASS} value={open} aria-invalid={has('hours')} onChange={(e) => setOpen(e.target.value)} />
              </FormField>
              <FormField id="cp-close" label={t('customPlace.closes')}>
                <input id="cp-close" type="time" className={INPUT_CLASS} value={close} aria-invalid={has('hours')} onChange={(e) => setClose(e.target.value)} />
              </FormField>
            </div>
            {has('hours') && <p role="alert" className="text-sm text-red-700">{t('customPlace.errorHours')}</p>}
            <ChipGroup label={t('customPlace.closedDays')}>
              {WEEKDAYS.map((d) => (
                <Chip key={d} active={closedDays.includes(d)} onClick={() => setClosedDays(toggle(closedDays, d))}>
                  {t(`days.${d}`)}
                </Chip>
              ))}
            </ChipGroup>
          </>
        )}
      </section>

      {problems.length > 0 && <p role="alert" className="text-sm font-semibold text-red-700">{t('customPlace.fixProblems')}</p>}
      <button type="button" onClick={save} className={`${PRIMARY_BUTTON} w-full`}>
        {t('customPlace.save')}
      </button>

      <MyPlacesList />
      <PlacePackSection />
    </div>
  )
}

function ChipGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={label} className="space-y-1.5">
      <p className="text-sm font-semibold text-slate-800">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  )
}
