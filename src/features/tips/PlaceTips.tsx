// Tips on a place detail: my own tip (stars + text, editable) and tips received from friends.
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { INPUT_CLASS, PRIMARY_BUTTON } from '../../components/formStyles'
import { buildTip, friendTipsFor, type TipProblem } from '../../core/tips'
import { TIP_TEXT_MAX } from '../../data/tipShare'
import { useTipsStore } from '../../store/tipsStore'
import { useSeoulToday } from '../home/useSeoulToday'
import { StarPicker, Stars } from './StarPicker'

export function PlaceTips({ placeId }: { placeId: string }) {
  const { t } = useTranslation()
  const today = useSeoulToday()
  const { mine, friends, save, remove } = useTipsStore()
  const myTip = mine.find((tip) => tip.placeId === placeId)
  const fromFriends = friendTipsFor(friends, placeId)
  const [editing, setEditing] = useState(false)
  const [stars, setStars] = useState(0)
  const [text, setText] = useState('')
  const [problem, setProblem] = useState<TipProblem | null>(null)

  const open = () => {
    setStars(myTip?.stars ?? 0)
    setText(myTip?.text ?? '')
    setProblem(null)
    setEditing(true)
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const r = buildTip(placeId, { stars, text }, today)
    if ('problem' in r) return setProblem(r.problem)
    save(r.tip)
    setEditing(false)
  }

  return (
    <section className="space-y-2 border-t border-slate-100 pt-3" aria-labelledby={`tips-${placeId}`}>
      <div className="flex items-center justify-between gap-2">
        <h3 id={`tips-${placeId}`} className="text-sm font-semibold text-slate-700">{t('tips.title')}</h3>
        <Link to="/explore/tips" className="inline-flex min-h-11 items-center text-sm font-semibold text-accent">
          {t('tips.shareMine')}
        </Link>
      </div>

      {editing ? (
        <form onSubmit={submit} className="space-y-2 rounded-2xl bg-surface/50 p-3">
          <StarPicker value={stars} onChange={setStars} />
          <textarea
            className={`${INPUT_CLASS} min-h-20`}
            maxLength={TIP_TEXT_MAX}
            value={text}
            onChange={(e) => {
              setText(e.target.value)
              setProblem(null)
            }}
            placeholder={t('tips.placeholder')}
            aria-label={t('tips.yourTip')}
            aria-invalid={problem !== null}
          />
          {problem && <p role="alert" className="text-sm text-red-700">{t(`tips.problem.${problem}`)}</p>}
          <div className="flex flex-wrap gap-2">
            <button type="submit" className={PRIMARY_BUTTON}>{t('tips.save')}</button>
            <button type="button" className="min-h-11 rounded-xl px-3 text-sm font-semibold text-slate-700" onClick={() => setEditing(false)}>
              {t('tips.cancel')}
            </button>
            {myTip && (
              <button
                type="button"
                className="min-h-11 rounded-xl px-3 text-sm font-semibold text-red-700"
                onClick={() => {
                  remove(placeId)
                  setEditing(false)
                }}
              >
                {t('tips.delete')}
              </button>
            )}
          </div>
        </form>
      ) : myTip ? (
        <button type="button" onClick={open} className="block w-full rounded-2xl bg-sun-soft/60 p-3 text-left">
          <span className="flex items-center gap-2 text-xs font-semibold text-sun-ink">
            {t('tips.you')} <Stars count={myTip.stars} />
          </span>
          <span className="mt-1 block whitespace-pre-line text-sm text-slate-800">{myTip.text}</span>
        </button>
      ) : (
        <button type="button" onClick={open} className="min-h-11 w-full rounded-2xl border border-dashed border-slate-300 px-3 text-sm font-semibold text-slate-700">
          + {t('tips.add')}
        </button>
      )}

      {fromFriends.length > 0 && (
        <ul className="space-y-2">
          {fromFriends.map((tip) => (
            <li key={tip.from} className="rounded-2xl bg-accent-soft/60 p-3">
              <span className="flex flex-wrap items-center gap-2 text-xs font-semibold text-accent-strong">
                {t('tips.from', { name: tip.from })} <Stars count={tip.stars} />
                <span className="font-normal text-slate-500">{tip.date}</span>
              </span>
              <span className="mt-1 block whitespace-pre-line text-sm text-slate-800">{tip.text}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
