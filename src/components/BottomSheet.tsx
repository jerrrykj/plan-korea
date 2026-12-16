// Panel that sits over the bottom of a full-height screen. Collapsed shows only the header;
// expanded shows the body too. The handle button toggles between the two.
import type { ReactNode } from 'react'

interface BottomSheetProps {
  expanded: boolean
  onToggle: () => void
  toggleLabel: string
  header: ReactNode
  children: ReactNode
}

export function BottomSheet({ expanded, onToggle, toggleLabel, header, children }: BottomSheetProps) {
  return (
    <div
      className={`absolute inset-x-0 bottom-0 z-[1000] glass flex flex-col rounded-[1.75rem] !bg-surface/80 shadow-float transition-[height] duration-[260ms] ease-[var(--ease-out-strong)] ${
        expanded ? 'h-[62%]' : 'h-32'
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-label={toggleLabel}
        className="flex h-6 w-full shrink-0 items-center justify-center"
      >
        <span className="h-1.5 w-10 rounded-full bg-slate-400/60" />
      </button>
      <div className="shrink-0 px-4 pb-2">{header}</div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">{children}</div>
    </div>
  )
}
