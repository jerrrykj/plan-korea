// Loads the phrasebook once per visit to the screen.
import { useEffect, useState } from 'react'
import { loadPhrases, type Phrase } from '../../data/phraseSchema'

export function usePhrases(): { phrases: Phrase[]; status: 'loading' | 'ready' | 'error' } {
  const [state, setState] = useState<{ phrases: Phrase[]; status: 'loading' | 'ready' | 'error' }>({ phrases: [], status: 'loading' })
  useEffect(() => {
    let alive = true
    loadPhrases().then(
      (phrases) => alive && setState({ phrases, status: 'ready' }),
      (error: unknown) => {
        console.error(error)
        if (alive) setState({ phrases: [], status: 'error' })
      },
    )
    return () => {
      alive = false
    }
  }, [])
  return state
}
