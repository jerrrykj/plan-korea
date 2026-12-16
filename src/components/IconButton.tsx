// Round 44px icon button (touch target >= 44px, proposal 6.4). Renders a link when `to` is set.
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

interface IconButtonProps {
  label: string
  children: ReactNode
  to?: string
  onClick?: () => void
}

const CLASSES =
  'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-edge/90 bg-surface/70 text-slate-700 shadow-card backdrop-blur-md hover:-translate-y-px hover:bg-surface hover:text-slate-900'

export function IconButton({ label, children, to, onClick }: IconButtonProps) {
  if (to) {
    return (
      <Link to={to} aria-label={label} title={label} className={CLASSES}>
        {children}
      </Link>
    )
  }
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} className={CLASSES}>
      {children}
    </button>
  )
}
