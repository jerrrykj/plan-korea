// Frosted glass card (one card style for the whole app) used across all screens.
import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
}

export function Card({ children, className = '' }: CardProps) {
  return <section className={`glass rounded-3xl p-5 ${className}`}>{children}</section>
}
