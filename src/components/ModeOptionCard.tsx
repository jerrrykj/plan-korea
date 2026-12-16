// One selectable mode card. Each card is written in its own language (Visitor in English, Local in Korean),
// so a user can recognise their choice before any language is set.
import { useTranslation } from 'react-i18next'
import { languageForMode, type AppMode } from '../config/modeFeatures'
import { CheckIcon } from './icons'

interface ModeOptionCardProps {
  mode: AppMode
  selected: boolean
  onSelect: (mode: AppMode) => void
}

export function ModeOptionCard({ mode, selected, onSelect }: ModeOptionCardProps) {
  const { t } = useTranslation()
  const lng = languageForMode(mode)
  return (
    <button
      type="button"
      lang={lng}
      aria-pressed={selected}
      onClick={() => onSelect(mode)}
      className={`flex w-full items-center gap-3 rounded-3xl border-2 bg-surface p-5 text-left shadow-card hover:-translate-y-0.5 ${
        selected ? 'border-accent ring-2 ring-accent/20' : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      <span className="flex-1">
        <span className="block text-lg font-bold text-slate-900">{t(`mode.${mode}.name`, { lng })}</span>
        <span className="block text-sm text-slate-500">{t(`mode.${mode}.description`, { lng })}</span>
      </span>
      {selected && (
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent text-white">
          <CheckIcon className="h-4 w-4" />
        </span>
      )}
    </button>
  )
}
