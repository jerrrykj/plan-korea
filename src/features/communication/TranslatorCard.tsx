// English <-> Korean translator on the Phrases page. Translates on the device when the browser can,
// shows matching phrasebook entries, and opens Papago / Google Translate otherwise.
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Card } from '../../components/Card'
import { INPUT_CLASS, PRIMARY_BUTTON } from '../../components/formStyles'
import { cleanText, detectLang, MAX_TRANSLATE_CHARS, otherLang, translateLinks, type Lang } from '../../core/translate'
import { hasBrowserTranslator, translateOnDevice } from './browserTranslator'
import { canSpeak, speakKorean } from './speech'

const LINK = 'inline-flex min-h-11 items-center justify-center rounded-xl border border-edge/90 bg-surface/70 px-3 text-sm font-semibold text-slate-800'

export function TranslatorCard({ onShow }: { onShow: (korean: string, other: string) => void }) {
  const { t } = useTranslation()
  const [text, setText] = useState('')
  const [from, setFrom] = useState<Lang>('en')
  const [result, setResult] = useState<{ text: string; to: Lang } | null>(null)
  const [state, setState] = useState<'idle' | 'working' | 'unavailable'>('idle')
  const to = otherLang(from)
  const clean = cleanText(text)
  const links = translateLinks(clean, from, to)

  const change = (value: string) => {
    setText(value)
    setResult(null)
    setState('idle')
    const lang = detectLang(value)
    if (lang) setFrom(lang)
  }
  const translate = async () => {
    if (!clean) return
    setState('working')
    const out = await translateOnDevice(clean, from, to)
    if (out === null) setState('unavailable')
    else {
      setResult({ text: out, to })
      setState('idle')
    }
  }
  const korean = result ? (result.to === 'ko' ? result.text : clean) : null

  return (
    <Card className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold text-slate-900">{t('translator.title')}</h2>
        <button
          type="button"
          onClick={() => {
            setFrom(to)
            setResult(null)
          }}
          className="min-h-10 rounded-full bg-slate-900/[0.05] px-3 text-sm font-semibold text-slate-800"
          aria-label={t('translator.swap')}
        >
          {t(`translator.lang.${from}`)} → {t(`translator.lang.${to}`)}
        </button>
      </div>
      <textarea
        className={`${INPUT_CLASS} min-h-20`}
        value={text}
        maxLength={MAX_TRANSLATE_CHARS}
        placeholder={t('translator.placeholder')}
        aria-label={t('translator.input')}
        onChange={(e) => change(e.target.value)}
      />
      {hasBrowserTranslator() && (
        <button type="button" className={`${PRIMARY_BUTTON} w-full`} disabled={!clean || state === 'working'} onClick={() => void translate()}>
          {state === 'working' ? t('translator.working') : t('translator.translate')}
        </button>
      )}
      {result && (
        <div className="space-y-2 rounded-2xl bg-accent/10 p-3" aria-live="polite">
          <p lang={result.to} className="text-lg font-bold text-slate-900">{result.text}</p>
          <div className="flex flex-wrap gap-2">
            {korean && canSpeak() && (
              <button type="button" className={LINK} onClick={() => speakKorean(korean)}>
                {t('phrases.listen')}
              </button>
            )}
            {korean && (
              <button type="button" className={LINK} onClick={() => onShow(korean, result.to === 'ko' ? clean : result.text)}>
                {t('phrases.show')}
              </button>
            )}
          </div>
        </div>
      )}
      {state === 'unavailable' && <p className="text-sm text-amber-800">{t('translator.unavailable')}</p>}
      {clean && (
        <div className="grid grid-cols-2 gap-2">
          <a href={links.papago} target="_blank" rel="noopener noreferrer" className={LINK}>
            {t('translator.openPapago')}
          </a>
          <a href={links.google} target="_blank" rel="noopener noreferrer" className={LINK}>
            {t('translator.openGoogle')}
          </a>
        </div>
      )}
      <p className="text-xs text-slate-500">{hasBrowserTranslator() ? t('translator.helpOnDevice') : t('translator.helpLinks')}</p>
    </Card>
  )
}
