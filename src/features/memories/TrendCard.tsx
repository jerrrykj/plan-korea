// One saved trend (F12.1): platform, type, note, hashtags, Open link (new tab), status toggle, delete.
import { useTranslation } from 'react-i18next'
import type { TrendRef } from '../../data/tripSchema'

export function TrendCard({ trend, photoCount, onToggle, onDelete }: { trend: TrendRef; photoCount: number; onToggle: () => void; onDelete: () => void }) {
  const { t } = useTranslation()
  const shot = trend.status === 'SHOT'
  return (
    <li className="space-y-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-semibold text-slate-900">
            {t(`memories.platform.${trend.platform}`)} · {t(`memories.trendType.${trend.type}`)}
          </p>
          {trend.note && <p className="text-sm text-slate-700">{trend.note}</p>}
          {trend.hashtags.length > 0 && <p className="text-sm text-accent">{trend.hashtags.join(' ')}</p>}
          {photoCount > 0 && <p className="text-xs text-slate-500">{t('memories.linkedPhotos', { count: photoCount })}</p>}
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${shot ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>
          {t(`memories.status.${trend.status}`)}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        <a href={trend.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-xl bg-slate-100 px-3 text-sm font-semibold text-slate-800">
          {t('memories.openLink')} ↗
        </a>
        <button type="button" className="min-h-11 rounded-xl bg-accent/10 px-3 text-sm font-semibold text-accent" onClick={onToggle}>
          {shot ? t('memories.markToShoot') : t('memories.markShot')}
        </button>
        <button type="button" className="min-h-11 rounded-xl px-3 text-sm font-semibold text-red-700" onClick={onDelete}>
          {t('memories.delete')}
        </button>
      </div>
    </li>
  )
}
