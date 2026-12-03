// Page title with a back button, for screens opened from another tab (share, visited list, ...).
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { IconButton } from './IconButton'
import { BackIcon } from './icons'
import { PageHeader } from './PageHeader'

export function BackHeader({ title, subtitle, to }: { title: string; subtitle?: string; to: string }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  return (
    <PageHeader
      title={title}
      subtitle={subtitle}
      left={
        <IconButton label={t('common.back')} onClick={() => navigate(to)}>
          <BackIcon />
        </IconButton>
      }
    />
  )
}
