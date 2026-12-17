// Visit guide of one place (src/core/visitGuide.ts): what to do, a photo idea, what to wear, what to
// eat there and nearby, and a link to see what people post. The user can edit it on the device.
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { INPUT_CLASS } from '../../components/formStyles'
import {
  buildGuideOverride,
  GUIDE_FIELDS,
  GUIDE_TEXT_MAX,
  guideDraft,
  nearbyEats,
  resolveGuide,
  stripSuggested,
  tiktokSearchUrl,
} from '../../core/visitGuide'
import type { Place } from '../../data/placeSchema'
import { useVisitGuidesStore } from '../../store/visitGuidesStore'
import { placeNames } from '../explore/placeText'
import { useVisitGuides } from './useVisitGuides'

interface VisitGuideProps {
  place: Place
  /** Loaded places, to find somewhere to eat nearby. */
  places: readonly Place[]
}

const ICONS = { todo: '📍', photo: '📸', wear: '👟', eat: '🍜' } as const

export function VisitGuide({ place, places }: VisitGuideProps) {
  const { t, i18n } = useTranslation()
  const suggested = useVisitGuides().get(place.id)
  const override = useVisitGuidesStore((s) => s.byPlace[place.id])
  const save = useVisitGuidesStore((s) => s.save)
  const [editing, setEditing] = useState(false)
  const guide = resolveGuide(suggested, override, i18n.language)
  const eats = nearbyEats(place, places)
  const shown = GUIDE_FIELDS.filter((f) => guide.fields[f])

  return (
    <section aria-label={t('visitGuide.title')} className="space-y-2 rounded-2xl bg-accent-soft/50 p-3 text-sm text-slate-800">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-bold text-slate-900">{t('visitGuide.title')}</h3>
        {(guide.edited || guide.suggested) && (
          <span className="rounded-full bg-surface/80 px-2 py-0.5 text-xs font-semibold text-slate-600">
            {guide.edited ? t('visitGuide.edited') : t('visitGuide.suggested')}
          </span>
        )}
      </div>

      {editing ? (
        <GuideEditor
          initial={guideDraft(guide)}
          canReset={guide.edited}
          onSave={(draft) => {
            save(place.id, stripSuggested(buildGuideOverride(draft), suggested, i18n.language))
            setEditing(false)
          }}
          onReset={() => {
            save(place.id, undefined)
            setEditing(false)
          }}
          onClose={() => setEditing(false)}
        />
      ) : (
        <>
          {shown.length === 0 && <p className="text-slate-600">{t('visitGuide.empty')}</p>}
          {shown.length > 0 && (
            <dl className="space-y-1.5">
              {shown.map((field) => (
                <div key={field} className="flex gap-2">
                  <dt className="shrink-0" aria-hidden="true">{ICONS[field]}</dt>
                  <dd>
                    <span className="font-semibold">{t(`visitGuide.field.${field}`)}: </span>
                    {guide.fields[field]}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          {eats.length > 0 && (
            <div>
              <p className="font-semibold">{t('visitGuide.eatNearby')}</p>
              <ul className="mt-0.5 space-y-0.5">
                {eats.map((e) => (
                  <li key={e.place.id} className="flex justify-between gap-2">
                    <span className="truncate">{placeNames(e.place, i18n.language).primary}</span>
                    <span className="shrink-0 text-slate-500">{t('finder.walkMinutes', { minutes: e.walkMinutes })}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="flex flex-wrap gap-x-4">
            <a href={tiktokSearchUrl(place)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-semibold text-accent underline-offset-2 hover:underline">
              {t('visitGuide.tiktok')} ↗
            </a>
            <button type="button" onClick={() => setEditing(true)} className="inline-flex min-h-11 items-center font-semibold text-accent underline-offset-2 hover:underline">
              {shown.length > 0 ? t('visitGuide.edit') : t('visitGuide.add')}
            </button>
          </div>
        </>
      )}
    </section>
  )
}

interface GuideEditorProps {
  initial: Record<(typeof GUIDE_FIELDS)[number], string>
  canReset: boolean
  onSave: (draft: Record<(typeof GUIDE_FIELDS)[number], string>) => void
  onReset: () => void
  onClose: () => void
}

function GuideEditor({ initial, canReset, onSave, onReset, onClose }: GuideEditorProps) {
  const { t } = useTranslation()
  const [draft, setDraft] = useState(initial)
  const submit = (e: FormEvent) => {
    e.preventDefault()
    onSave(draft)
  }
  return (
    <form onSubmit={submit} className="space-y-2">
      {GUIDE_FIELDS.map((field) => (
        <label key={field} className="flex flex-col gap-1 font-semibold">
          {t(`visitGuide.field.${field}`)}
          <textarea
            className={`${INPUT_CLASS} min-h-14 font-normal`}
            maxLength={GUIDE_TEXT_MAX}
            placeholder={t(`visitGuide.placeholder.${field}`)}
            value={draft[field]}
            onChange={(e) => setDraft({ ...draft, [field]: e.target.value })}
          />
        </label>
      ))}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="min-h-11 rounded-xl bg-slate-900 px-4 font-semibold text-slate-50">{t('visitGuide.save')}</button>
        {canReset && (
          <button type="button" className="min-h-11 rounded-xl px-3 font-semibold text-red-700" onClick={onReset}>{t('visitGuide.reset')}</button>
        )}
        <button type="button" className="min-h-11 rounded-xl px-3 font-semibold text-slate-700" onClick={onClose}>{t('visitGuide.cancel')}</button>
      </div>
    </form>
  )
}
