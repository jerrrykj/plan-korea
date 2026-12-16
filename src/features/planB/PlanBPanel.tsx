// Plan B sheet inside the place detail (proposal 6.2): big Plan B button, reason chips,
// then up to 3 alternatives with a one-line reason, "Go here" (Naver Map) and "Details".
import { useTranslation } from 'react-i18next'
import { CategoryDot } from '../../components/CategoryDot'
import { Chip } from '../../components/Chip'
import { naverMapSearchUrl } from '../../core/naverLinks'
import { PLAN_B_REASONS, type PlanBCandidate } from '../../core/recommender'
import { placeNames } from '../explore/placeText'
import { planBExplanation } from './planBText'
import type { PlanBState } from './usePlanB'

interface PlanBPanelProps {
  planB: PlanBState
  /** "Go here" was tapped (the Naver Map link still opens). In the itinerary this replaces the stop. */
  onChoose?: (candidate: PlanBCandidate) => void
  /** Shows a "Details" button that opens the place. */
  onSelect?: (id: string) => void
  /** Shows a "Browse all places" button when there is no alternative. */
  onShowAll?: () => void
  /** Smaller toggle button, for use inside itinerary stop cards. */
  compact?: boolean
}

const SMALL_BUTTON = 'flex min-h-10 flex-1 items-center justify-center rounded-xl px-3 text-sm font-semibold'

interface CandidateCardProps {
  candidate: PlanBCandidate
  onChoose?: (candidate: PlanBCandidate) => void
  onSelect?: (id: string) => void
}

function CandidateCard({ candidate, onChoose, onSelect }: CandidateCardProps) {
  const { t, i18n } = useTranslation()
  const { place } = candidate
  const names = placeNames(place, i18n.language)
  return (
    <li className="rounded-2xl border border-edge/90 bg-surface/75 p-3 shadow-card">
      <p className="flex items-center gap-2 font-semibold text-slate-900">
        <CategoryDot category={place.category} />
        <span className="truncate">{names.primary}</span>
      </p>
      {names.secondary && <p className="truncate text-sm text-slate-500">{names.secondary}</p>}
      <p className="mt-1 text-sm text-slate-700">{planBExplanation(candidate, t, i18n.language)}</p>
      <div className="mt-2 flex gap-2">
        <a
          href={naverMapSearchUrl(place.nameKo)}
          target="_blank"
          rel="noreferrer"
          onClick={() => onChoose?.(candidate)}
          className={`${SMALL_BUTTON} bg-planb text-white`}
        >
          {t('planB.goHere')}
        </a>
        {onSelect && (
          <button type="button" onClick={() => onSelect(place.id)} className={`${SMALL_BUTTON} border border-slate-200 bg-surface/60 text-slate-800`}>
            {t('planB.details')}
          </button>
        )}
      </div>
    </li>
  )
}

export function PlanBPanel({ planB, onChoose, onSelect, onShowAll, compact = false }: PlanBPanelProps) {
  const { t } = useTranslation()
  const { open, reason, result } = planB

  return (
    <section className="space-y-3">
      <button
        type="button"
        aria-expanded={open}
        onClick={planB.toggle}
        className={`flex w-full items-center justify-center gap-2 rounded-full font-bold ${
          open ? 'bg-slate-900/[0.05] text-slate-800 hover:bg-slate-900/10'
            : 'bg-planb text-white shadow-[0_10px_22px_-12px_rgb(11_143_121/0.8)] hover:brightness-110'
        } ${compact ? 'min-h-11 text-sm' : 'min-h-12 text-base'}`}
      >
        {!open && (
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5" />
          </svg>
        )}
        {open ? t('planB.close') : t('planB.button')}
      </button>

      {open && (
        <>
          <div>
            <p className="mb-2 text-sm font-semibold text-slate-700">{t('planB.title')}</p>
            <div className="flex flex-wrap gap-2">
              {PLAN_B_REASONS.map((r) => (
                <Chip key={r} active={reason === r} onClick={() => planB.choose(r)}>
                  {t(`planB.reasons.${r}`)}
                </Chip>
              ))}
            </div>
          </div>

          {result?.status === 'none' && (
            <div className="rounded-2xl bg-surface/50 p-3 text-sm text-slate-700" role="status">
              <p>{t('planB.none')}</p>
              {onShowAll && (
                <button type="button" onClick={onShowAll} className="mt-2 min-h-10 font-semibold text-accent">
                  {t('planB.showAll')}
                </button>
              )}
            </div>
          )}

          {result?.status === 'ok' && (
            <div className="space-y-2">
              {result.widened && <p className="text-xs text-slate-500">{t('planB.widened')}</p>}
              {result.unknownHours > 0 && <p className="text-xs text-amber-800">{t('planB.unknownNote', { count: result.unknownHours })}</p>}
              <ul aria-label={t('planB.candidatesLabel')} className="stagger space-y-2">
                {result.candidates.map((c) => (
                  <CandidateCard key={c.place.id} candidate={c} onChoose={onChoose} onSelect={onSelect} />
                ))}
              </ul>
              {planB.canShowMore && (
                <button type="button" onClick={planB.showMore} className="min-h-10 w-full text-sm font-semibold text-accent">
                  {t('planB.showMore')}
                </button>
              )}
            </div>
          )}
        </>
      )}
    </section>
  )
}
