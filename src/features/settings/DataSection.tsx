// "Your data" card in Settings (proposal M10 basic): Load Sample Data, Export, Import, Reset.
// Anything that would replace existing trips asks first and offers to export a backup (8.1 "Data").
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { Card } from '../../components/Card'
import { ConfirmPanel } from '../../components/ConfirmPanel'
import { SECONDARY_BUTTON } from '../../components/formStyles'
import { seoulDate } from '../../core/dates'
import { backupFileName, buildBackup, parseBackup, type BackupData } from '../../data/backup'
import { hasUserData, useTripStore } from '../../store/tripStore'
import { downloadJson, readFileText } from './fileTransfer'
import { useSampleLoader } from './useSampleLoader'

type Pending = { kind: 'sample' } | { kind: 'import'; data: BackupData } | { kind: 'reset' } | null
type Status = { tone: 'ok' | 'error'; text: string } | null

export function DataSection() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { trips, activeTripId, replaceAll, reset } = useTripStore()
  const sample = useSampleLoader()
  const fileInput = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<Pending>(null)
  const [status, setStatus] = useState<Status>(null)
  const hasData = hasUserData({ trips })

  const exportData = () => {
    downloadJson(backupFileName(seoulDate(new Date())), buildBackup({ trips, activeTripId }, new Date()))
    setStatus({ tone: 'ok', text: t('data.exported') })
  }

  const loadSample = async () => {
    setPending(null)
    if (await sample.load()) navigate('/')
    else setStatus({ tone: 'error', text: t('data.sampleFailed') })
  }

  const applyImport = (data: BackupData) => {
    replaceAll(data)
    setPending(null)
    setStatus({ tone: 'ok', text: t('data.imported', { count: Object.keys(data.trips).length }) })
  }

  const onFileChosen = async (file: File | undefined) => {
    if (fileInput.current) fileInput.current.value = '' // allow choosing the same file again
    if (!file) return
    const result = parseBackup(await readFileText(file))
    if (!result.ok) {
      setStatus({ tone: 'error', text: t(`data.importErrors.${result.error}`) + (result.details ? ` (${result.details})` : '') })
      return
    }
    if (hasData) setPending({ kind: 'import', data: result.data })
    else applyImport(result.data)
  }

  const confirm = () => {
    if (pending?.kind === 'sample') void loadSample()
    else if (pending?.kind === 'import') applyImport(pending.data)
    else if (pending?.kind === 'reset') {
      reset()
      setPending(null)
      setStatus({ tone: 'ok', text: t('data.resetDone') })
    }
  }

  return (
    <Card className="space-y-3">
      <div>
        <h2 className="font-semibold text-slate-900">{t('data.title')}</h2>
        <p className="mt-1 text-sm text-slate-500">{t('data.help')}</p>
      </div>

      {pending ? (
        <ConfirmPanel
          message={pending.kind === 'reset' ? t('data.resetConfirm') : t('data.replaceConfirm')}
          confirmLabel={pending.kind === 'reset' ? t('data.resetYes') : t('data.replaceYes')}
          cancelLabel={t('common.cancel')}
          onConfirm={confirm}
          onCancel={() => setPending(null)}
          extra={{ label: t('data.exportFirst'), onClick: exportData }}
        />
      ) : (
        <div className="grid gap-2">
          <button
            type="button"
            className={SECONDARY_BUTTON}
            disabled={sample.loading}
            onClick={() => (hasData ? setPending({ kind: 'sample' }) : void loadSample())}
          >
            {sample.loading ? t('data.loading') : t('home.loadSample')}
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className={SECONDARY_BUTTON} disabled={!hasData} onClick={exportData}>
              {t('data.export')}
            </button>
            <button type="button" className={SECONDARY_BUTTON} onClick={() => fileInput.current?.click()}>
              {t('data.import')}
            </button>
          </div>
          <button type="button" className={`${SECONDARY_BUTTON} text-red-700`} disabled={!hasData} onClick={() => setPending({ kind: 'reset' })}>
            {t('data.reset')}
          </button>
        </div>
      )}

      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        className="hidden"
        aria-label={t('data.import')}
        onChange={(e) => void onFileChosen(e.target.files?.[0])}
      />

      {status && (
        <p role="status" className={`rounded-xl p-3 text-sm ${status.tone === 'ok' ? 'bg-emerald-50 text-emerald-900' : 'bg-red-50 text-red-800'}`}>
          {status.text}
        </p>
      )}
    </Card>
  )
}
