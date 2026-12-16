// Which slide is showing: moves on every `ms`, can be set by hand (the timer restarts from there),
// and does not move while the tab is hidden.
import { useCallback, useEffect, useState } from 'react'

export function useSlideIndex(count: number, ms: number): [number, (i: number) => void] {
  const [index, setIndex] = useState(0)
  useEffect(() => {
    const id = window.setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % count)
    }, ms)
    return () => window.clearInterval(id)
  }, [index, count, ms])
  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count])
  return [index, go]
}
