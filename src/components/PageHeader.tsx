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
    <header className="flex items-center gap-2 px-4 pb-2 pt-6">
      {left}
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-2xl font-bold text-slate-900">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
      </div>
      {right}
    </header>
  )
}
