// Emergency numbers (F8.4) with tap-to-call links, plus the hotel address to tell where you are staying.
import { useTranslation } from 'react-i18next'
import { BackHeader } from '../../components/BackHeader'
import { Card } from '../../components/Card'
import { EMERGENCY_NUMBERS } from '../../config/communication'
import { useActiveTrip } from '../../store/tripStore'

export default function EmergencyPage() {
  const { t } = useTranslation()
  const hotel = useActiveTrip()?.hotel

  return (
    <>
      <BackHeader title={t('emergency.title')} to="/" />
      <div className="space-y-3 px-4 pb-6">
        {EMERGENCY_NUMBERS.map(({ id, number }) => (
          <a
            key={id}
            href={`tel:${number}`}
            className={`flex items-center gap-4 rounded-2xl p-4 shadow-sm ${id === 'travel' ? 'bg-surface/70 ring-1 ring-slate-200' : 'bg-red-600 text-white'}`}
          >
            <span className="text-4xl font-bold tabular-nums">{number}</span>
            <span className="min-w-0">
              <span className="block text-lg font-semibold">{t(`emergency.${id}.name`)}</span>
              <span className={`block text-sm ${id === 'travel' ? 'text-slate-600' : 'text-white/90'}`}>{t(`emergency.${id}.help`)}</span>
            </span>
          </a>
        ))}
        <p className="text-sm text-slate-600">{t('emergency.tapToCall')}</p>
        {hotel && (
          <Card className="space-y-1">
            <h2 className="font-semibold text-slate-900">{t('emergency.whereStaying')}</h2>
            <p lang="ko" className="text-lg text-slate-900">{hotel.name}</p>
            {hotel.addressKo && <p lang="ko" className="text-lg text-slate-900">{hotel.addressKo}</p>}
          </Card>
        )}
      </div>
    </>
  )
}
