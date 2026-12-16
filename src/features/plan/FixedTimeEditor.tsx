// F4.7: set or clear the fixed start time of a stop (also locks it to its day).
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

interface FixedTimeEditorProps {
  value: string | undefined
  /** Suggested time when nothing is set yet (the planned start). */
  suggested: string
  onSave: (time: string | null) => void
  onClose: () => void
}

export function FixedTimeEditor({ value, suggested, onSave, onClose }: FixedTimeEditorProps) {
  const { t } = useTranslation()
  const [time, setTime] = useState(value ?? suggested)
  return (
    <div className="mt-3 flex flex-wrap items-end gap-2 rounded-2xl bg-surface/50 p-3">
      <label className="flex flex-col gap-1 text-sm font-semibold text-slate-800">
        {t('itinerary.fixedTimeLabel')}
        <input
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className="min-h-11 rounded-xl border border-slate-200 bg-surface/70 px-3 font-normal"
        />
      </label>
      <button type="button" disabled={!time} className="min-h-11 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-slate-50 disabled:opacity-40" onClick={() => { onSave(time); onClose() }}>
        {t('itinerary.fixedTimeSave')}
      </button>
      {value && (
        <button type="button" className="min-h-11 rounded-xl px-3 text-sm font-semibold text-slate-700" onClick={() => { onSave(null); onClose() }}>
          {t('itinerary.fixedTimeClear')}
        </button>
      )}
      <p className="w-full text-xs text-slate-500">{t('itinerary.fixedTimeHelp')}</p>
    </div>
  )
}
