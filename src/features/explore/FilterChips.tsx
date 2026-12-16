// Horizontally scrolling filter chips (F2.4, F2.7): open now/late/at a time, walking time, visitor-friendly,
// dietary, tags, cuisine.
import { useTranslation } from 'react-i18next'
import { Chip } from '../../components/Chip'
import { CUISINE_OPTIONS, DIETARY_OPTIONS, TAG_FILTER_OPTIONS, WALK_OPTIONS } from '../../config/finder'
import { minutesToTime, timeToMinutes } from '../../core/hours'
import { defaultOpenAt, type FinderFilters } from '../../core/filters'

interface FilterChipsProps {
  filters: FinderFilters
  onChange: (patch: Partial<FinderFilters>) => void
  /** Minutes since midnight now (Korea time), for the default "open at" time. */
  nowMinutes: number
}

/** Adds the value if missing, removes it if present. */
function toggle<T>(list: readonly T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value]
}

function nextWalkOption(current: number | null): number | null {
  const i = WALK_OPTIONS.indexOf(current)
  return WALK_OPTIONS[(i + 1) % WALK_OPTIONS.length] ?? null
}

export function FilterChips({ filters: f, onChange, nowMinutes }: FilterChipsProps) {
  const { t } = useTranslation()
  return (
    <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]" role="group" aria-label={t('finder.filters')}>
      <Chip active={f.openNow} onClick={() => onChange({ openNow: !f.openNow })}>
        {t('finder.openNow')}
      </Chip>
      <Chip active={f.openLate} onClick={() => onChange({ openLate: !f.openLate })}>
        {t('finder.openLate')}
      </Chip>
      <Chip active={f.openAt !== null} onClick={() => onChange({ openAt: f.openAt === null ? defaultOpenAt(nowMinutes) : null })}>
        {f.openAt === null ? t('finder.openAtOff') : t('finder.openAt', { time: minutesToTime(f.openAt) })}
      </Chip>
      {f.openAt !== null && (
        <input
          type="time"
          step={900}
          value={minutesToTime(f.openAt)}
          onChange={(e) => e.target.value && onChange({ openAt: timeToMinutes(e.target.value) })}
          aria-label={t('finder.openAtTime')}
          className="min-h-10 shrink-0 rounded-full border border-edge/90 bg-surface/80 px-3 text-sm font-semibold text-slate-900"
        />
      )}
      <Chip active={f.maxWalkMinutes !== null} onClick={() => onChange({ maxWalkMinutes: nextWalkOption(f.maxWalkMinutes) })}>
        {f.maxWalkMinutes === null ? t('finder.anyDistance') : t('finder.walkWithin', { minutes: f.maxWalkMinutes })}
      </Chip>
      <Chip active={f.englishMenu} onClick={() => onChange({ englishMenu: !f.englishMenu })}>
        {t('finder.englishMenu')}
      </Chip>
      <Chip active={f.reservable} onClick={() => onChange({ reservable: !f.reservable })}>
        {t('finder.reservable')}
      </Chip>
      {DIETARY_OPTIONS.map((d) => (
        <Chip key={d} active={f.dietary.includes(d)} onClick={() => onChange({ dietary: toggle(f.dietary, d) })}>
          {t(`dietary.${d}`)}
        </Chip>
      ))}
      {TAG_FILTER_OPTIONS.map((tag) => (
        <Chip key={tag} active={f.tags.includes(tag)} onClick={() => onChange({ tags: toggle(f.tags, tag) })}>
          {t(`tags.${tag}`)}
        </Chip>
      ))}
      {CUISINE_OPTIONS.map((c) => (
        <Chip key={c} active={f.cuisines.includes(c)} onClick={() => onChange({ cuisines: toggle(f.cuisines, c) })}>
          {t(`cuisine.${c}`)}
        </Chip>
      ))}
    </div>
  )
}
