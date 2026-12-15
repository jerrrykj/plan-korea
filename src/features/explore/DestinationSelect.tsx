// City picker in the Explore header: one of the 10 destinations (src/config/destinations.ts).
import { useTranslation } from 'react-i18next'
import { DESTINATIONS } from '../../config/destinations'

interface DestinationSelectProps {
  value: string
  onChange: (slug: string) => void
}

export function DestinationSelect({ value, onChange }: DestinationSelectProps) {
  const { t } = useTranslation()
  return (
    <label className="relative inline-flex min-h-11 items-center">
      <span className="sr-only">{t('destinations.label')}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-11 appearance-none rounded-full border border-slate-200 bg-white py-2 pl-4 pr-9 text-sm font-semibold text-slate-900 hover:bg-slate-50"
      >
        {DESTINATIONS.map((d) => (
          <option key={d.slug} value={d.slug}>
            {t(`destinations.${d.slug}`)}
          </option>
        ))}
      </select>
      <span aria-hidden="true" className="pointer-events-none absolute right-3.5 text-xs text-slate-500">▾</span>
    </label>
  )
}
