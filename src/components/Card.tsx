// Basic white card (one card style for the whole app) used across all screens.
import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <section className={`rounded-3xl border border-slate-200/70 bg-white p-5 shadow-card ${className}`}>
      {children}
    </section>
  )
}
