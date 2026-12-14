// Screen title row with optional buttons on the left (back) and right (settings).
import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  subtitle?: string
  left?: ReactNode
  right?: ReactNode
}

export function PageHeader({ title, subtitle, left, right }: PageHeaderProps) {
  return (
    <header className="flex items-center gap-2 px-5 pb-3 pt-7">
      {left}
      <div className="min-w-0 flex-1">
        <h1 className="line-clamp-2 text-[1.75rem] font-extrabold leading-tight text-slate-900">{title}</h1>
        {subtitle && <p className="mt-0.5 truncate text-sm font-medium text-slate-500">{subtitle}</p>}
      </div>
      {right}
    </header>
  )
}
