// Small badges for a highlighted place: MICHELIN stars, Bib Gourmand, Famous, Unique.
import { useTranslation } from 'react-i18next'
import { highlightLabels, type Highlight, type HighlightLabel } from '../../core/highlights'

const STYLE: Record<HighlightLabel, string> = {
  michelin3: 'bg-red-50 text-red-800',
  michelin2: 'bg-red-50 text-red-800',
  michelin1: 'bg-red-50 text-red-800',
  bib: 'bg-rose-50 text-rose-800',
  famous: 'bg-sky-50 text-sky-800',
  unique: 'bg-teal-50 text-teal-800',
}

export function HighlightBadges({ highlight }: { highlight: Pick<Highlight, 'michelin' | 'famous' | 'unique'> }) {
  const { t } = useTranslation()
  return (
    <span className="mt-1 flex flex-wrap gap-1">
      {highlightLabels(highlight).map((label) => (
        <span key={label} className={`rounded-full px-2 py-0.5 text-xs font-medium ${STYLE[label]}`}>
          {t(`highlights.label.${label}`)}
        </span>
      ))}
    </span>
  )
}
