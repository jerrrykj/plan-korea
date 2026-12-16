// Settings (gear on Home): mode and language, and data management (M10, M11).
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Card } from '../../components/Card'
import { IconButton } from '../../components/IconButton'
import { BackIcon } from '../../components/icons'
import { ModeOptionCard } from '../../components/ModeOptionCard'
import { PageHeader } from '../../components/PageHeader'
import { APP_MODES } from '../../config/modeFeatures'
import { useSettingsStore } from '../../store/settingsStore'
import { DataSection } from './DataSection'
import { ThemeSection } from './ThemeSection'

export default function SettingsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const mode = useSettingsStore((s) => s.mode)
  const setMode = useSettingsStore((s) => s.setMode)
  return (
    <div className="mx-auto min-h-screen max-w-md pb-8">
      <PageHeader
        title={t('settings.title')}
        left={
          <IconButton label={t('common.back')} onClick={() => navigate('/')}>
            <BackIcon />
          </IconButton>
        }
      />
      <div className="space-y-4 px-4">
        <Card>
          <h2 className="font-semibold text-slate-900">{t('settings.modeTitle')}</h2>
          <p className="mb-3 mt-1 text-sm text-slate-500">{t('settings.modeHelp')}</p>
          <div className="space-y-3">
            {APP_MODES.map((m) => (
              <ModeOptionCard key={m} mode={m} selected={m === mode} onSelect={setMode} />
            ))}
          </div>
        </Card>
        <ThemeSection />
        <DataSection />
      </div>
    </div>
  )
}
