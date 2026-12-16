// All Restaurant Finder filters in one panel (F2.4, F2.7): sliders with a typed value next to them,
// and wrapping buttons instead of a sideways-scrolling row. The "Show places" button stays at the bottom.
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Chip } from '../../components/Chip'
import { CUISINE_OPTIONS, DIETARY_OPTIONS, PRICE_SLIDER, TAG_FILTER_OPTIONS } from '../../config/finder'
import { defaultOpenAt, type FinderFilters } from '../../core/filters'
import { minutesToTime, timeToMinutes } from '../../core/hours'

interface FilterPanelProps {
  filters: FinderFilters
  onChange: (patch: Partial<FinderFilters>) => void
  onClear: () => void
  onClose: () => void
  nowMinutes: number
  shown: number
}

const toggle = <T,>(list: readonly T[], v: T): T[] => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])
const NUMBER = 'min-h-11 w-24 shrink-0 rounded-xl border border-edge/90 bg-surface/80 px-2 text-center text-sm font-semibold text-slate-900'
const WALK = { min: 5, max: 60, step: 5 }

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="text-sm font-semibold text-slate-700">{title}</h3>
      {children}
    </section>
  )
}

/** A slider with an on/off switch and a typed value; off = no limit. */
function SliderRow(props: {
  label: string
  value: number | null
  min: number
  max: number
  step: number
  fallback: number
  input: ReactNode
  onValue: (v: number | null) => void
}) {
  const { label, value, min, max, step, fallback, input, onValue } = props
  return (
    <div className="space-y-1">
      <label className="flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-800">
        <input type="checkbox" className="h-5 w-5 accent-accent" checked={value !== null} onChange={(e) => onValue(e.target.checked ? fallback : null)} />
        {label}
      </label>
      {value !== null && (
        <div className="flex items-center gap-3">
          <input type="range" min={min} max={max} step={step} value={value} aria-label={label} onChange={(e) => onValue(Number(e.target.value))} className="h-8 min-w-0 flex-1 accent-accent" />
          {input}
        </div>
      )}
    </div>
  )
}

export function FilterPanel({ filters: f, onChange, onClear, onClose, nowMinutes, shown }: FilterPanelProps) {
  const { t } = useTranslation()
  const wrap = 'flex flex-wrap gap-2'
  return (
    <div className="fixed inset-0 z-[1200] flex items-end justify-center bg-slate-900/40 lg:items-center" role="dialog" aria-modal="true" aria-label={t('finder.filters')} onClick={onClose}>
      <div className="glass flex max-h-[85dvh] w-full max-w-md flex-col rounded-t-[1.75rem] lg:rounded-[1.75rem]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-4 pt-4">
          <h2 className="text-lg font-bold text-slate-900">{t('finder.filters')}</h2>
          <button type="button" onClick={onClear} className="min-h-11 px-2 text-sm font-semibold text-accent">{t('finder.clearFilters')}</button>
        </div>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-3">
          <Section title={t('finder.whenOpen')}>
            <div className={wrap}>
              <Chip active={f.openNow} onClick={() => onChange({ openNow: !f.openNow })}>{t('finder.openNow')}</Chip>
              <Chip active={f.openLate} onClick={() => onChange({ openLate: !f.openLate })}>{t('finder.openLate')}</Chip>
            </div>
            <SliderRow
              label={t('finder.openAtOff')}
              value={f.openAt}
              min={0}
              max={23 * 60 + 30}
              step={30}
              fallback={defaultOpenAt(nowMinutes)}
              onValue={(openAt) => onChange({ openAt })}
              input={
                <input type="time" step={900} className={NUMBER} aria-label={t('finder.openAtTime')} value={minutesToTime(f.openAt ?? 0)}
                  onChange={(e) => e.target.value && onChange({ openAt: timeToMinutes(e.target.value) })} />
              }
            />
          </Section>
          <Section title={t('finder.priceAndDistance')}>
            <SliderRow
              label={t('finder.maxPrice')}
              value={f.maxPricePerPerson}
              min={PRICE_SLIDER.min}
              max={PRICE_SLIDER.max}
              step={PRICE_SLIDER.step}
              fallback={20_000}
              onValue={(maxPricePerPerson) => onChange({ maxPricePerPerson })}
              input={
                <input type="number" inputMode="numeric" min={1000} step={1000} className={NUMBER} aria-label={t('finder.maxPriceTyped')} value={f.maxPricePerPerson ?? ''}
                  onChange={(e) => e.target.value && onChange({ maxPricePerPerson: Math.max(1000, Number(e.target.value)) })} />
              }
            />
            <SliderRow
              label={t('finder.maxWalk')}
              value={f.maxWalkMinutes}
              min={WALK.min}
              max={WALK.max}
              step={WALK.step}
              fallback={15}
              onValue={(maxWalkMinutes) => onChange({ maxWalkMinutes })}
              input={
                <input type="number" inputMode="numeric" min={1} max={120} className={NUMBER} aria-label={t('finder.maxWalkTyped')} value={f.maxWalkMinutes ?? ''}
                  onChange={(e) => e.target.value && onChange({ maxWalkMinutes: Math.min(120, Math.max(1, Number(e.target.value))) })} />
              }
            />
          </Section>
          <Section title={t('finder.cuisineTitle')}>
            <div className={wrap}>
              {CUISINE_OPTIONS.map((c) => (
                <Chip key={c} active={f.cuisines.includes(c)} onClick={() => onChange({ cuisines: toggle(f.cuisines, c) })}>{t(`cuisine.${c}`)}</Chip>
              ))}
            </div>
          </Section>
          <Section title={t('finder.tagsTitle')}>
            <div className={wrap}>
              {TAG_FILTER_OPTIONS.map((tag) => (
                <Chip key={tag} active={f.tags.includes(tag)} onClick={() => onChange({ tags: toggle(f.tags, tag) })}>{t(`tags.${tag}`)}</Chip>
              ))}
            </div>
          </Section>
          <Section title={t('finder.needsTitle')}>
            <div className={wrap}>
              <Chip active={f.englishMenu} onClick={() => onChange({ englishMenu: !f.englishMenu })}>{t('finder.englishMenu')}</Chip>
              <Chip active={f.reservable} onClick={() => onChange({ reservable: !f.reservable })}>{t('finder.reservable')}</Chip>
              {DIETARY_OPTIONS.map((d) => (
                <Chip key={d} active={f.dietary.includes(d)} onClick={() => onChange({ dietary: toggle(f.dietary, d) })}>{t(`dietary.${d}`)}</Chip>
              ))}
            </div>
          </Section>
        </div>
        <div className="border-t border-edge/60 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button type="button" onClick={onClose} className="min-h-12 w-full rounded-2xl bg-accent px-4 font-semibold text-white">
            {t('finder.showPlaces', { count: shown })}
          </button>
        </div>
      </div>
    </div>
  )
}
