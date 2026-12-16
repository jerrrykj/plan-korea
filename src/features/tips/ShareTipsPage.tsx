// #/explore/tips: my tips (to share as a link or QR code) and the friends whose tips I received.
import { useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { BackHeader } from '../../components/BackHeader'
import { Card } from '../../components/Card'
import { INPUT_CLASS } from '../../components/formStyles'
import { ShareCodeCard } from '../../components/ShareCodeCard'
import { TIP_NAME_MAX, encodeTips, tipsUrl } from '../../data/tipShare'
import { usePlacesStore } from '../../store/placesStore'
import { useTipsStore } from '../../store/tipsStore'
import { placeLabel } from './placeLabel'
import { Stars } from './StarPicker'

export default function ShareTipsPage() {
  const { t, i18n } = useTranslation()
  const { mine, friends, myName, setMyName, removeFriend } = useTipsStore()
  const { places, load } = usePlacesStore()
  useEffect(() => {
    void load()
  }, [load])
  const byId = useMemo(() => new Map(places.map((p) => [p.id, p])), [places])
  const name = myName.trim()
  const url = useMemo(() => (name && mine.length > 0 ? tipsUrl(window.location.href, encodeTips(name, mine)) : ''), [name, mine])
  const friendNames = [...new Set(friends.map((f) => f.from))]

  return (
    <>
      <BackHeader title={t('tips.shareTitle')} subtitle={t('tips.shareSubtitle')} to="/explore" />
      <div className="space-y-4 px-4 pb-6">
        <Card className="space-y-3">
          <h2 className="font-bold text-slate-900">{t('tips.mineTitle', { count: mine.length })}</h2>
          {mine.length === 0 ? (
            <p className="text-sm text-slate-600">{t('tips.noneYet')}</p>
          ) : (
            <ul className="space-y-2">
              {mine.map((tip) => (
                <li key={tip.placeId} className="text-sm">
                  <span className="flex items-center gap-2 font-semibold text-slate-900">
                    {placeLabel(byId, tip.placeId, i18n.language)} <Stars count={tip.stars} />
                  </span>
                  <span className="line-clamp-2 text-slate-600">{tip.text}</span>
                </li>
              ))}
            </ul>
          )}
          <label className="flex flex-col gap-1 text-sm font-semibold text-slate-800">
            {t('tips.yourName')}
            <input className={`${INPUT_CLASS} font-normal`} maxLength={TIP_NAME_MAX} value={myName} onChange={(e) => setMyName(e.target.value)} placeholder={t('tips.namePlaceholder')} />
          </label>
        </Card>

        {url ? (
          <ShareCodeCard url={url} title={t('tips.shareTitle')} qrAlt={t('tips.qrAlt')} help={t('tips.scanHelp')} tooLong={t('tips.tooLong')} />
        ) : (
          mine.length > 0 && <p className="text-sm text-slate-600">{t('tips.needName')}</p>
        )}

        {friendNames.length > 0 && (
          <Card className="space-y-2">
            <h2 className="font-bold text-slate-900">{t('tips.friendsTitle')}</h2>
            <ul className="space-y-1">
              {friendNames.map((from) => (
                <li key={from} className="flex items-center justify-between gap-2 text-sm">
                  <span>{t('tips.friendCount', { name: from, count: friends.filter((f) => f.from === from).length })}</span>
                  <button type="button" className="min-h-11 rounded-xl px-3 font-semibold text-red-700" onClick={() => removeFriend(from)}>
                    {t('tips.removeFriend')}
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        )}
        <p className="text-xs text-slate-500">{t('tips.privacy')}</p>
      </div>
    </>
  )
}
