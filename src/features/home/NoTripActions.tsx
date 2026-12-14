// First launch with no trip (proposal 6.2 item 6): only two large buttons.
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from '../../components/formStyles'
import { useSampleLoader } from '../settings/useSampleLoader'

export function NoTripActions() {
  const { t } = useTranslation()
  const sample = useSampleLoader()
  return (
    <div className="space-y-3 pt-6">
      <p className="pb-2 text-center text-slate-600">{t('home.noTripText')}</p>
      <Link to="/plan/new" className={`${PRIMARY_BUTTON} w-full`}>
        {t('home.createTrip')}
      </Link>
      <button type="button" disabled={sample.loading} onClick={() => void sample.load()} className={`${SECONDARY_BUTTON} w-full`}>
        {sample.loading ? t('data.loading') : t('home.loadSample')}
      </button>
      {sample.failed && (
        <p role="alert" className="text-center text-sm text-red-700">
          {t('data.sampleFailed')}
        </p>
      )}
    </div>
  )
}
