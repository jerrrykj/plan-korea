// Temporary screen body for tabs that are not built yet: a title plus one "coming soon" card.
import { useTranslation } from 'react-i18next'
import type { TabId } from '../config/navigation'
import { Card } from './Card'
import { PageHeader } from './PageHeader'

export function TabPlaceholder({ tab }: { tab: Exclude<TabId, 'home'> }) {
  const { t } = useTranslation()
  return (
    <>
      <PageHeader title={t(`nav.${tab}`)} />
      <div className="px-4">
        <Card>
          <p className="text-slate-700">{t(`tabs.${tab}.description`)}</p>
          <p className="mt-2 text-sm text-slate-400">{t('common.comingSoon')}</p>
        </Card>
      </div>
    </>
  )
}
