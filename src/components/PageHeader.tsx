// Screen title as a glass card: dancheong band on top, optional buttons on the left (back) and
// right (settings), and the tab's outlined Hangul word as a quiet watermark.
import type { ReactNode } from 'react'
import { useInRouterContext, useLocation } from 'react-router-dom'
import { tabForPath } from '../config/navigation'

interface PageHeaderProps {
  title: string
  subtitle?: string
  left?: ReactNode
  right?: ReactNode
}

function TabMark({ shift }: { shift: boolean }) {
  const tab = tabForPath(useLocation().pathname)
  if (!tab) return null
  return (
    <span aria-hidden="true" className={`hangul-mark pointer-events-none absolute bottom-0 select-none ${shift ? 'right-[4.75rem] hidden lg:block' : 'right-4'} text-[3.75rem] leading-[1.1]`}>
      {tab.mark}
    </span>
  )
}

export function PageHeader({ title, subtitle, left, right }: PageHeaderProps) {
  // Some tests render a header without a router; the watermark is decoration only.
  const inRouter = useInRouterContext()
  return (
    <header className="glass relative mx-4 mb-4 mt-4 overflow-hidden rounded-[1.75rem] px-4 pb-4 pt-6 lg:mx-4 lg:mb-6 lg:mt-6">
      <span aria-hidden="true" className="dancheong absolute inset-x-0 top-0 h-1.5" />
      {inRouter && <TabMark shift={right !== undefined} />}
      <div className="relative flex items-center gap-2">
        {left}
        <div className="min-w-0 flex-1">
          <h1 className="line-clamp-2 text-[1.75rem] font-extrabold leading-tight text-slate-900">{title}</h1>
          {subtitle && <p className="mt-0.5 truncate text-sm font-medium text-slate-600">{subtitle}</p>}
        </div>
        {right}
      </div>
    </header>
  )
}
