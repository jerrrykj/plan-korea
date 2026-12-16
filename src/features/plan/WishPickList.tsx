// The places picked from the wishes, each with why it was chosen; the user can untick any.
import { useTranslation } from 'react-i18next'
import { CategoryDot } from '../../components/CategoryDot'
import { formatDistance } from '../../core/geo'
import type { WishPick } from '../../core/wishes'
import type { Place } from '../../data/placeSchema'
import { placeNames } from '../explore/placeText'

interface WishPickListProps {
  picks: readonly WishPick<Place>[]
  unticked: ReadonlySet<string>
  onToggle: (id: string) => void
}

const CHIP = 'rounded-full px-2 py-0.5 text-xs font-medium'

export function WishPickList({ picks, unticked, onToggle }: WishPickListProps) {
  const { t, i18n } = useTranslation()
  return (
    <ul className="space-y-2">
      {picks.map(({ place, matched, famous, inSeason, distanceM }) => {
        const names = placeNames(place, i18n.language)
        const checked = !unticked.has(place.id)
        return (
          <li key={place.id}>
            <label className={`flex gap-3 rounded-2xl border bg-surface/70 p-3.5 shadow-card ${checked ? 'border-edge/90' : 'border-slate-100 opacity-60'}`}>
              <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-accent)]" checked={checked} onChange={() => onToggle(place.id)} />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 font-semibold text-slate-900">
                  <CategoryDot category={place.category} />
                  <span className="truncate">{names.primary}</span>
                </span>
                {names.secondary && <span className="block truncate text-sm text-slate-500">{names.secondary}</span>}
                <span className="mt-1.5 flex flex-wrap gap-1">
                  {matched.map((i) => (
                    <span key={i} className={`${CHIP} bg-slate-900/[0.05] text-slate-700`}>{t(`wishes.interest.${i}`)}</span>
                  ))}
                  {famous && <span className={`${CHIP} bg-amber-50 text-amber-800`}>{t('wishes.famous')}</span>}
                  {inSeason && <span className={`${CHIP} bg-emerald-50 text-emerald-800`}>{t('wishes.inSeason')}</span>}
                  <span className={`${CHIP} text-slate-500`}>{t('wishes.fromHotel', { distance: formatDistance(distanceM) })}</span>
                </span>
              </span>
            </label>
          </li>
        )
      })}
    </ul>
  )
}
