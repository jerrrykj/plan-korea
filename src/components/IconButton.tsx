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
  'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-accent'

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
