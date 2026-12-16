// Toggle chip used for filters. aria-pressed tells screen readers whether it is on.
import type { ReactNode } from 'react'

interface ChipProps {
  active: boolean
  onClick: () => void
  children: ReactNode
}

export function Chip({ active, onClick, children }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`min-h-11 shrink-0 whitespace-nowrap rounded-full border px-4 text-sm font-semibold ${
        active
          ? 'border-slate-900 bg-slate-900 text-slate-50'
          : 'border-edge/90 bg-surface/65 text-slate-700 backdrop-blur-md hover:bg-surface/90'
      }`}
    >
      {children}
    </button>
  )
}
