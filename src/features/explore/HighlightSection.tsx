// Place detail part for extra D: why the place is known (MICHELIN, famous, unique) and what to do
// when it is crowded. Shown for highlighted places and places with known busy hours.
import { useTranslation } from 'react-i18next'
import { busyTips } from '../../core/highlights'
import type { HighlightEntry } from '../../data/highlightSchema'
import { HighlightBadges } from './HighlightBadges'
import { ExternalIcon } from '../../components/icons'

interface HighlightSectionProps {
  category: string
  highlight?: HighlightEntry
  hasBusyHours: boolean
}

export function HighlightSection({ category, highlight, hasBusyHours }: HighlightSectionProps) {
  const { t, i18n } = useTranslation()
  const tips = busyTips(category, highlight, hasBusyHours)
  if (!highlight && tips.length === 0) return null
  return (
    <>
      {highlight && (
        <section className="space-y-1 rounded-2xl bg-surface/70 p-4 shadow-card">
          <HighlightBadges highlight={highlight} />
          <p className="text-sm text-slate-800">{i18n.language === 'ko' ? highlight.ko : highlight.en}</p>
          {highlight.sources?.map((url) => (
            <a key={url} href={url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-accent">
              {t('highlights.michelinSource')}
              <ExternalIcon className="h-4 w-4" />
            </a>
          ))}
        </section>
      )}
      {tips.length > 0 && (
        <section className="space-y-2 rounded-2xl bg-amber-50/70 p-4">
          <h3 className="font-semibold text-slate-900">{t('highlights.busyTitle')}</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-800">
            {tips.map((tip) => (
              <li key={tip}>{t(`highlights.tip.${tip}`)}</li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
