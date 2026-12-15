// "Import photos" (F12.4): pick photos from the device; they are resized, stored and matched to places.
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { PRIMARY_BUTTON } from '../../components/formStyles'
import { tripLength } from '../../core/tripProgress'
import { newId, useTripStore } from '../../store/tripStore'
import { importPhotos } from './importPhotos'
import { requestPersistentStorage } from './photoStorage'
import type { Memories } from './useMemories'

type Result = { added: number; assigned: number; failed: number }

export function ImportPhotosButton({ memories }: { memories: Memories }) {
  const { t } = useTranslation()
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<Result | null>(null)
  const addPhotos = useTripStore((s) => s.addPhotos)

  const onFiles = async (files: File[]) => {
    if (files.length === 0) return
    setBusy(true)
    setResult(null)
    void requestPersistentStorage()
    const { trip, tripPlaces } = memories
    const { photos: added, failed } = await importPhotos(files, {
      stops: trip.stops ?? [],
      placeLocations: new Map(tripPlaces.map((p) => [p.id, { lat: p.lat, lng: p.lng }])),
      startDate: trip.startDate,
      totalDays: tripLength(trip.startDate, trip.endDate),
      newId,
      now: () => new Date(),
    })
    addPhotos(trip.id, added)
    setResult({ added: added.length, assigned: added.filter((p) => p.placeId).length, failed })
    setBusy(false)
  }

  return (
    <div className="space-y-2">
      <input
        ref={input}
        type="file"
        accept="image/*,video/*"
        multiple
        hidden
        onChange={(e) => {
          void onFiles([...(e.target.files ?? [])])
          e.target.value = ''
        }}
      />
      <button type="button" className={`${PRIMARY_BUTTON} w-full`} disabled={busy} onClick={() => input.current?.click()}>
        {busy ? t('memories.importing') : t('memories.importPhotos')}
      </button>
      {result && (
        <p role="status" className="text-sm text-slate-700">
          {t('memories.importResult', { count: result.added, assigned: result.assigned })}
          {result.failed > 0 && ` ${t('memories.importFailed', { count: result.failed })}`}
        </p>
      )}
    </div>
  )
}
