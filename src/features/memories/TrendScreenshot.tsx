// Optional reference screenshot of a trend (F12.1, F12.2): picked by the user, resized like photos and
// kept in IndexedDB on this device only (not in share links, backups or exports).
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { resizeImage } from './importPhotos'
import { deletePhotoBlob, savePhotoBlob, trendShotKey } from './photoStorage'
import { usePhotoUrl } from './usePhotoUrl'

export function TrendScreenshot({ trendId }: { trendId: string }) {
  const { t } = useTranslation()
  const input = useRef<HTMLInputElement>(null)
  // Bumped after a save or remove so the stored image is read again.
  const [version, setVersion] = useState(0)
  const [failed, setFailed] = useState(false)
  const key = trendShotKey(trendId)
  const { url } = usePhotoUrl(key, version)

  const pick = async (file: File | undefined) => {
    if (!file) return
    try {
      const { blob } = await resizeImage(file)
      await savePhotoBlob(key, blob)
      setFailed(false)
    } catch {
      setFailed(true)
    }
    setVersion((v) => v + 1)
  }
  const remove = async () => {
    await deletePhotoBlob(key)
    setVersion((v) => v + 1)
  }

  return (
    <div className="space-y-2">
      {url && (
        <a href={url} target="_blank" rel="noreferrer" className="block w-28">
          <img src={url} alt={t('memories.screenshotAlt')} className="aspect-[9/16] w-28 rounded-xl border border-slate-200 object-cover" />
        </a>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" className="min-h-11 rounded-xl bg-slate-900/[0.05] px-3 text-sm font-semibold text-slate-800" onClick={() => input.current?.click()}>
          {url ? t('memories.screenshotReplace') : t('memories.screenshotAdd')}
        </button>
        {url && (
          <button type="button" className="min-h-11 rounded-xl px-3 text-sm font-semibold text-red-700" onClick={() => void remove()}>
            {t('memories.screenshotRemove')}
          </button>
        )}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          void pick(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      {failed && <p role="alert" className="text-sm text-red-700">{t('memories.screenshotFailed')}</p>}
    </div>
  )
}
