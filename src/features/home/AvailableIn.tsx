// Small line at the bottom of Home: which cities the app covers (src/config/destinations.ts).
import { useTranslation } from 'react-i18next'
import { DESTINATIONS } from '../../config/destinations'

export function AvailableIn() {
  const { t, i18n } = useTranslation()
  const names = DESTINATIONS.map((d) => t(`destinations.${d.slug}`))
  const list = new Intl.ListFormat(i18n.language === 'ko' ? 'ko' : 'en', { type: 'conjunction' }).format(names)
  return <p className="px-1 pb-2 pt-1 text-center text-xs text-slate-500">{t('destinations.availableIn', { list })}</p>
}
