// Copies text to the clipboard and reports 'copied' or 'failed' for 2 seconds.
import { useEffect, useState } from 'react'

export type CopyState = 'idle' | 'copied' | 'failed'

/** Older fallback for browsers or embedded views where the Clipboard API is blocked. */
function copyWithTextarea(text: string): boolean {
  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', '')
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()
  try {
    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    area.remove()
  }
}

export function useCopyText(): { state: CopyState; copy: (text: string) => void } {
  const [state, setState] = useState<CopyState>('idle')

  useEffect(() => {
    if (state === 'idle') return
    const timer = setTimeout(() => setState('idle'), 2000)
    return () => clearTimeout(timer)
  }, [state])

  const fallback = (text: string) => setState(copyWithTextarea(text) ? 'copied' : 'failed')

  const copy = (text: string) => {
    if (!navigator.clipboard) {
      fallback(text)
      return
    }
    navigator.clipboard.writeText(text).then(
      () => setState('copied'),
      () => fallback(text),
    )
  }
  return { state, copy }
}
