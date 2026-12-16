// Phrasebook (F8.1, F8.2): translator, topics, search, Korean + romanization + meaning, listen, show to staff.
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Chip } from '../../components/Chip'
import { BackHeader } from '../../components/BackHeader'
import { Card } from '../../components/Card'
import { INPUT_CLASS } from '../../components/formStyles'
import { findPhrases } from '../../core/phrases'
import { loadPhrases, PHRASE_TOPICS, type Phrase, type PhraseTopic } from '../../data/phraseSchema'
import { useLoaded } from '../../hooks/useLoaded'
import { ShowToStaff } from './ShowToStaff'
import { TranslatorCard } from './TranslatorCard'
import { canSpeak, speakKorean } from './speech'

const TOPIC_FILTERS = ['all', ...PHRASE_TOPICS] as const

export default function PhrasebookPage() {
  const { t } = useTranslation()
  const loaded = useLoaded(loadPhrases)
  const phrases = loaded.status === 'ready' ? loaded.data : []
  const { status } = loaded
  const [topic, setTopic] = useState<PhraseTopic | 'all'>('basics')
  const [query, setQuery] = useState('')
  const [shown, setShown] = useState<Phrase | null>(null)
  const [typed, setTyped] = useState<{ korean: string; other: string } | null>(null)
  // While searching, look in every topic.
  const list = findPhrases(phrases, query.trim() ? 'all' : topic, query)
  const speech = canSpeak()

  return (
    <>
      <BackHeader title={t('phrases.title')} to="/" />
      <div className="space-y-3 px-4 pb-6">
        <TranslatorCard onShow={(korean, other) => setTyped({ korean, other })} />
        <input className={INPUT_CLASS} type="search" value={query} placeholder={t('phrases.search')} aria-label={t('phrases.search')} onChange={(e) => setQuery(e.target.value)} />
        {!query.trim() && (
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]" role="group" aria-label={t('phrases.topics')}>
            {TOPIC_FILTERS.map((tp) => (
              <Chip key={tp} active={topic === tp} onClick={() => setTopic(tp)}>
                {t(`phrases.topic.${tp}`)}
              </Chip>
            ))}
          </div>
        )}
        {!speech && <p className="text-xs text-slate-500">{t('phrases.noSpeech')}</p>}
        {status === 'error' && <p role="alert" className="text-red-700">{t('phrases.loadError')}</p>}
        {status === 'ready' && list.length === 0 && <p className="text-slate-600">{t('phrases.noMatch')}</p>}
        <ul className="space-y-2">
          {list.map((p) => (
            <li key={p.id}>
              <Card className="space-y-1">
                <p lang="ko" className="text-xl font-bold text-slate-900">{p.ko}</p>
                <p className="text-sm italic text-slate-500">{p.romanization}</p>
                <p className="text-slate-700">{p.en}</p>
                <div className="flex gap-2 pt-1">
                  {speech && (
                    <button type="button" className="min-h-11 rounded-xl bg-slate-900/[0.05] px-3 text-sm font-semibold text-slate-800" onClick={() => speakKorean(p.ko)}>
                      {t('phrases.listen')}
                    </button>
                  )}
                  <button type="button" className="min-h-11 rounded-xl bg-accent/10 px-3 text-sm font-semibold text-accent" onClick={() => setShown(p)}>
                    {t('phrases.show')}
                  </button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      </div>
      {typed && (
        <ShowToStaff korean={[typed.korean]} onClose={() => setTyped(null)}>
          <p>{typed.other}</p>
        </ShowToStaff>
      )}
      {shown && (
        <ShowToStaff korean={[shown.ko]} onClose={() => setShown(null)}>
          <p className="italic">{shown.romanization}</p>
          <p>{shown.en}</p>
        </ShowToStaff>
      )}
    </>
  )
}
