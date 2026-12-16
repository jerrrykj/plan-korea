// City picker in the Explore header: one of the 10 destinations (src/config/destinations.ts).
import { useTranslation } from 'react-i18next'
import { DESTINATIONS } from '../../config/destinations'
import { ChevronDownIcon } from '../../components/icons'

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
        className="min-h-11 appearance-none rounded-full border border-edge/90 bg-surface/75 py-2 pl-4 pr-9 text-sm font-semibold text-slate-900 shadow-card hover:bg-surface"
      >
        {DESTINATIONS.map((d) => (
          <option key={d.slug} value={d.slug}>
            {t(`destinations.${d.slug}`)}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-3 h-4 w-4 text-slate-500" />
    </label>
  )
}
