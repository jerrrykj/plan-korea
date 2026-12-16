// Arrival Guide (proposal M7, Visitor only): items by stage (F7.1), the stage for today highlighted,
// each with official source links and a "last checked" date (F7.3), linked to the trip checklist (F7.4).
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { BackHeader } from '../../components/BackHeader'
import { addBuiltInItem, checklistProgress, hasTextKey } from '../../core/checklist'
import { currentStages, guideByStage, sourceCheck } from '../../core/guide'
import { tripPhase } from '../../core/tripProgress'
import { loadGuide, type GuideItem } from '../../data/guideSchema'
import { useLoaded } from '../../hooks/useLoaded'
import type { Trip } from '../../data/tripSchema'
import { newId, useActiveTrip, useTripStore } from '../../store/tripStore'
import { useSeoulToday } from '../home/useSeoulToday'
import { ExternalIcon } from '../../components/icons'

const CHECK_STYLE = { ok: 'text-emerald-700', stale: 'text-amber-800', unchecked: 'text-amber-800' } as const

function GuideCard({ item, today, trip }: { item: GuideItem; today: string; trip: Trip | null }) {
  const { t, i18n } = useTranslation()
  const text = i18n.language === 'ko' ? item.ko : item.en
  const check = sourceCheck(item, today)
  const setChecklist = useTripStore((st) => st.setChecklist)
  const link = item.checklist
  const inList = trip && link ? hasTextKey(trip.checklist ?? [], link.textKey) : false
  return (
    <li className="space-y-2 rounded-2xl border border-slate-200 bg-surface/70 p-4 shadow-sm">
      <h3 className="font-semibold text-slate-900">{text.title}</h3>
      <p className="text-sm text-slate-700">{text.body}</p>
      <ul className="flex flex-wrap gap-2">
        {item.sources.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-slate-900/[0.05] px-3 text-sm font-semibold text-accent">
              {s.label}
              <ExternalIcon className="h-4 w-4" />
            </a>
          </li>
        ))}
      </ul>
      {trip && link && (
        inList ? (
          <p className="text-sm font-semibold text-emerald-700">{t('guide.inChecklist')}</p>
        ) : (
          <button
            type="button"
            onClick={() => setChecklist(trip.id, addBuiltInItem(trip.checklist ?? [], link.group, link.textKey, newId()))}
            className="min-h-11 rounded-xl bg-accent/10 px-3 text-sm font-semibold text-accent"
          >
            {t('guide.addToChecklist')}
          </button>
        )
      )}
      <p className={`text-xs ${CHECK_STYLE[check]}`}>
        {check === 'unchecked' ? t('guide.notChecked') : t(check === 'stale' ? 'guide.checkedLongAgo' : 'guide.checked', { date: item.lastChecked })}
      </p>
    </li>
  )
}

export default function GuidePage() {
  const { t } = useTranslation()
  const loaded = useLoaded(loadGuide)
  const trip = useActiveTrip()
  const today = useSeoulToday()
  const now = currentStages(trip ? tripPhase(trip, today) : null)

  return (
    <>
      <BackHeader title={t('guide.title')} to="/" />
      <div className="space-y-5 px-4 pb-6">
        <p className="text-sm text-slate-600">{t('guide.intro')}</p>
        <ChecklistLink trip={trip} />
        {loaded.status === 'error' && <p role="alert" className="text-red-700">{t('guide.loadError')}</p>}
        {loaded.status === 'ready' &&
          guideByStage(loaded.data).map(({ stage, items }) => {
            const active = now.includes(stage)
            return (
              <section key={stage} className={`space-y-2 ${active ? 'rounded-2xl bg-accent/5 p-2 ring-2 ring-accent' : ''}`} aria-current={active ? 'step' : undefined}>
                <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                  {t(`guide.stage.${stage}`)}
                  {active && <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-white">{t('guide.now')}</span>}
                </h2>
                <ul className="space-y-2">
                  {items.map((item) => (
                    <GuideCard key={item.id} item={item} today={today} trip={trip} />
                  ))}
                </ul>
              </section>
            )
          })}
      </div>
    </>
  )
}

function ChecklistLink({ trip }: { trip: Trip | null }) {
  const { t } = useTranslation()
  if (!trip) return <p className="text-sm text-slate-600">{t('guide.noTrip')}</p>
  const { done, total } = checklistProgress(trip.checklist ?? [])
  return (
    <Link to="/plan/checklist" className="flex min-h-12 items-center justify-between gap-2 rounded-2xl bg-accent/10 px-4 text-sm font-semibold text-accent">
      <span>{t('guide.checklistLink', { done, total })}</span>
      <span>{t('guide.openChecklist')} →</span>
    </Link>
  )
}
