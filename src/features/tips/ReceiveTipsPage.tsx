// Opened from a tips link (#/tips?d=...): preview a friend's tips, then add them. Nothing is saved
// before the user taps Add; a broken or unknown link shows a message.
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router-dom'
import { Card } from '../../components/Card'
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from '../../components/formStyles'
import { PageHeader } from '../../components/PageHeader'
import { decodeTips } from '../../data/tipShare'
import { usePlacesStore } from '../../store/placesStore'
import { useTipsStore } from '../../store/tipsStore'
import { placeLabel } from './placeLabel'
import { Stars } from './StarPicker'

export default function ReceiveTipsPage() {
  const { t, i18n } = useTranslation()
  const [params] = useSearchParams()
  const result = useMemo(() => decodeTips(params.get('d') ?? ''), [params])
  const addFromFriend = useTipsStore((s) => s.addFromFriend)
  const { places, load } = usePlacesStore()
  useEffect(() => {
    void load()
  }, [load])
  const byId = useMemo(() => new Map(places.map((p) => [p.id, p])), [places])
  const [done, setDone] = useState<{ added: number; updated: number } | null>(null)

  return (
    <>
      <PageHeader title={t('tips.receiveTitle')} />
      <div className="space-y-4 px-4 pb-6">
        {!result.ok ? (
          <Card className="space-y-3">
            <p role="alert" className="text-red-700">{t(`tips.errors.${result.error}`)}</p>
            <Link to="/" className={`${SECONDARY_BUTTON} w-full`}>{t('share.goHome')}</Link>
          </Card>
        ) : (
          <Card className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">{t('tips.receiveFrom', { name: result.shared.from, count: result.shared.tips.length })}</h2>
            <ul className="space-y-2">
              {result.shared.tips.map((tip) => (
                <li key={tip.placeId} className="text-sm">
                  <span className="flex items-center gap-2 font-semibold text-slate-900">
                    {placeLabel(byId, tip.placeId, i18n.language)} <Stars count={tip.stars} />
                  </span>
                  <span className="whitespace-pre-line text-slate-700">{tip.text}</span>
                </li>
              ))}
            </ul>
            {done ? (
              <>
                <p role="status" className="rounded-xl bg-jade-soft p-3 text-sm text-jade">{t('tips.added', { added: done.added, updated: done.updated })}</p>
                <Link to="/explore" className={`${PRIMARY_BUTTON} w-full`}>{t('tips.openExplore')}</Link>
              </>
            ) : (
              <button type="button" className={`${PRIMARY_BUTTON} w-full`} onClick={() => setDone(addFromFriend(result.shared.from, result.shared.tips))}>
                {t('tips.addThese')}
              </button>
            )}
          </Card>
        )}
      </div>
    </>
  )
}
