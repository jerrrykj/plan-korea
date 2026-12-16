// Place packs (proposal F2.13): export one city's own places as a JSON file, import a friend's pack.
import { useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { INPUT_CLASS, SECONDARY_BUTTON } from '../../components/formStyles'
import { DESTINATIONS } from '../../config/destinations'
import { seoulDate } from '../../core/dates'
import { cityOf, mergePack, placesForCity } from '../../core/placePack'
import { buildPlacePack, packFileName, parsePlacePack } from '../../data/placePack'
import { useCustomPlacesStore } from '../../store/customPlacesStore'
import { usePlacesStore } from '../../store/placesStore'
import { downloadJson, readFileText } from '../settings/fileTransfer'

type Status = { tone: 'ok' | 'error'; text: string } | null

export function PlacePackSection() {
  const { t } = useTranslation()
  const { places: mine, addMany } = useCustomPlacesStore()
  const allPlaces = usePlacesStore((s) => s.places)
  const fileInput = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState<Status>(null)
  // Only the cities that have some of the user's places are offered.
  const cities = useMemo(() => {
    const slugs = new Set(mine.map((p) => cityOf(p, DESTINATIONS)))
    return DESTINATIONS.filter((d) => slugs.has(d.slug)).map((d) => d.slug)
  }, [mine])
  const [city, setCity] = useState<string>('all')
  const chosen = city === 'all' || !cities.includes(city) ? null : city
  const toExport = placesForCity(mine, chosen, DESTINATIONS)

  const exportPack = () => {
    const now = new Date()
    downloadJson(packFileName(chosen, seoulDate(now)), buildPlacePack(toExport, chosen, now))
  }

  const onFileChosen = async (file: File | undefined) => {
    if (!file) return
    if (fileInput.current) fileInput.current.value = ''
    const result = parsePlacePack(await readFileText(file))
    if (!result.ok) {
      setStatus({ tone: 'error', text: t(`data.importErrors.${result.error}`) + (result.details ? ` (${result.details})` : '') })
      return
    }
    const merged = mergePack(mine, result.pack.places, [...allPlaces.map((p) => p.id), ...mine.map((p) => p.id)])
    addMany(merged.added)
    setStatus({
      tone: 'ok',
      text: merged.added.length > 0
        ? t('customPlace.packImported', { count: merged.added.length, skipped: merged.skipped })
        : t('customPlace.packNothing', { count: merged.skipped }),
    })
  }

  return (
    <section className="glass space-y-3 rounded-3xl p-4" aria-labelledby="place-packs">
      <h2 id="place-packs" className="text-base font-bold text-slate-900">
        {t('customPlace.packTitle')}
      </h2>
      <p className="text-sm text-slate-600">{t('customPlace.packHelp')}</p>
      {mine.length > 0 && (
        <div className="space-y-2">
          <label htmlFor="pack-city" className="block text-sm font-semibold text-slate-800">
            {t('customPlace.packCity')}
          </label>
          <select id="pack-city" className={INPUT_CLASS} value={chosen ?? 'all'} onChange={(e) => setCity(e.target.value)}>
            <option value="all">{t('customPlace.packAll')}</option>
            {cities.map((slug) => (
              <option key={slug} value={slug}>
                {t(`destinations.${slug}`)}
              </option>
            ))}
          </select>
          <button type="button" className={`${SECONDARY_BUTTON} w-full`} disabled={toExport.length === 0} onClick={exportPack}>
            {t('customPlace.packExport', { count: toExport.length })}
          </button>
        </div>
      )}
      <button type="button" className={`${SECONDARY_BUTTON} w-full`} onClick={() => fileInput.current?.click()}>
        {t('customPlace.packImport')}
      </button>
      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        className="hidden"
        aria-label={t('customPlace.packImport')}
        onChange={(e) => void onFileChosen(e.target.files?.[0])}
      />
      {status && (
        <p role="status" className={`rounded-xl p-3 text-sm ${status.tone === 'ok' ? 'bg-emerald-50 text-emerald-900' : 'bg-red-50 text-red-800'}`}>
          {status.text}
        </p>
      )}
    </section>
  )
}
