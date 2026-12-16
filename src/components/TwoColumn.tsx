// Desktop layout A: a main column and a narrower side column. On a phone the same parts stay in
// one column in the order given, so the phone layout does not change.
import { Fragment, type ReactNode } from 'react'
import { useIsDesktop } from './useIsDesktop'

export interface ColumnPart {
  key: string
  node: ReactNode
  /** Put this part in the side column on desktop. */
  side?: boolean
}

interface TwoColumnProps {
  parts: ReadonlyArray<ColumnPart | false | null | undefined>
  /** Gap and enter animation of each column (same as the phone list). */
  className?: string
  /** Keep the side column in view while the main column scrolls. */
  stickySide?: boolean
}

export function TwoColumn({ parts, className = 'space-y-5', stickySide = false }: TwoColumnProps) {
  const desktop = useIsDesktop()
  const list = parts.filter((p): p is ColumnPart => Boolean(p))
  const render = (items: ColumnPart[]) => items.map((p) => <Fragment key={p.key}>{p.node}</Fragment>)

  if (!desktop) return <div className={className}>{render(list)}</div>
  return (
    <div className="grid grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] items-start gap-6">
      <div className={className}>{render(list.filter((p) => !p.side))}</div>
      <div className={`${className} ${stickySide ? 'sticky top-6' : ''}`}>{render(list.filter((p) => p.side))}</div>
    </div>
  )
}
