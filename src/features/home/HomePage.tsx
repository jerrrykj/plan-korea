// Home screen skeleton (proposal 6.2): header with settings gear, empty-state card, quick actions.
import { useTranslation } from 'react-i18next'
import { Card } from '../../components/Card'
import { IconButton } from '../../components/IconButton'
import { GearIcon } from '../../components/icons'
import { PageHeader } from '../../components/PageHeader'
import { SETTINGS_PATH } from '../../config/navigation'
import { useSettingsStore } from '../../store/settingsStore'
import { QuickActionGrid } from './QuickActionGrid'

export default function HomePage() {
  const { t } = useTranslation()
  const mode = useSettingsStore((s) => s.mode)
  return (
    <>
      <PageHeader
        title={t('app.name')}
        subtitle={t('app.tagline')}
        right={
          <IconButton label={t('settings.open')} to={SETTINGS_PATH}>
            <GearIcon />
          </IconButton>
        }
      />
      <div className="space-y-4 px-4">
        <Card>
          <h2 className="font-semibold text-slate-900">{t('home.noTripTitle')}</h2>
          <p className="mt-1 text-sm text-slate-500">{t('home.noTripText')}</p>
        </Card>
        {mode && <QuickActionGrid mode={mode} />}
      </div>
    </>
  )
}
