// Emergency numbers (F8.4) with tap-to-call links, help lines for visitors, official sources,
// plus the hotel address to tell where you are staying.
import { useTranslation } from 'react-i18next'
import { BackHeader } from '../../components/BackHeader'
import { Card } from '../../components/Card'
import { EMBASSY_LIST_URL, EMERGENCY_CHECKED, EMERGENCY_NUMBERS, EMERGENCY_SOURCES } from '../../config/communication'
import { useActiveTrip } from '../../store/tripStore'

export default function EmergencyPage() {
  const { t } = useTranslation()
  const hotel = useActiveTrip()?.hotel

  return (
    <>
      <BackHeader title={t('emergency.title')} to="/" />
      <div className="space-y-3 px-4 pb-6">
        {EMERGENCY_NUMBERS.map((n) => (
          <a
            key={n.id}
            href={`tel:${n.number}`}
            className={`flex items-center gap-4 rounded-2xl p-4 shadow-sm ${n.urgent ? 'bg-red-600 text-white' : 'bg-surface/70 ring-1 ring-slate-200'}`}
          >
            <span className={`shrink-0 font-bold tabular-nums ${n.number.length > 4 ? 'text-2xl' : 'text-4xl'}`}>{n.number}</span>
            <span className="min-w-0">
              <span className="block text-lg font-semibold">{t(`emergency.${n.id}.name`)}</span>
              <span className={`block text-sm ${n.urgent ? 'text-white/90' : 'text-slate-600'}`}>{t(`emergency.${n.id}.help`)}</span>
              {'fromAbroad' in n && <span className="block text-xs text-slate-500">{t('emergency.fromAbroad', { number: n.fromAbroad })}</span>}
            </span>
          </a>
        ))}
        <p className="text-sm text-slate-600">{t('emergency.tapToCall')}</p>
        <a href={EMBASSY_LIST_URL} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center rounded-2xl bg-surface/70 px-4 text-sm font-semibold text-accent ring-1 ring-slate-200">
          {t('emergency.embassy')}
        </a>
        {hotel && (
          <Card className="space-y-1">
            <h2 className="font-semibold text-slate-900">{t('emergency.whereStaying')}</h2>
            <p lang="ko" className="text-lg text-slate-900">{hotel.name}</p>
            {hotel.addressKo && <p lang="ko" className="text-lg text-slate-900">{hotel.addressKo}</p>}
          </Card>
        )}
        <p className="text-xs text-slate-500">
          {t('emergency.checked', { date: EMERGENCY_CHECKED })}{' '}
          {EMERGENCY_SOURCES.map((url, i) => (
            <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="underline">
              {t('tickets.source', { number: i + 1 })}
              {i < EMERGENCY_SOURCES.length - 1 ? ', ' : ''}
            </a>
          ))}
        </p>
      </div>
    </>
  )
}
