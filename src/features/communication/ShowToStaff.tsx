// Full-screen card with large Korean text to show to staff or a taxi driver (F8.2, F8.3).
import { useEffect, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from '../../components/formStyles'
import { canSpeak, speakKorean } from './speech'

interface Props {
  /** Large Korean lines, read aloud in this order. */
  korean: readonly string[]
  /** Smaller help under the Korean text (romanization, meaning). */
  children?: ReactNode
  onClose: () => void
}

export function ShowToStaff({ korean, children, onClose }: Props) {
  const { t } = useTranslation()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div role="dialog" aria-modal="true" aria-label={t('phrases.showTitle')} className="fixed inset-0 z-[1000] flex flex-col bg-surface/70 p-6">
      <div lang="ko" className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        {korean.map((line) => (
          <p key={line} className="break-keep text-4xl font-bold leading-tight text-slate-900">
            {line}
          </p>
        ))}
      </div>
      <div className="space-y-1 pb-4 text-center text-slate-600" lang="en">
        {children}
      </div>
      <div className="mx-auto grid w-full max-w-md gap-2">
        {canSpeak() && (
          <button type="button" className={SECONDARY_BUTTON} onClick={() => speakKorean(korean.join(' '))}>
            {t('phrases.listen')}
          </button>
        )}
        <button type="button" className={PRIMARY_BUTTON} onClick={onClose}>
          {t('phrases.close')}
        </button>
      </div>
    </div>
  )
}
