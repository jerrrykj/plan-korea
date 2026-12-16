// The Plan Korea mark (same drawing as public/favicon.svg): a 3D purple bolt pointing down, wide at the top
// and sharp at the bottom (a fast change of plan), on a white tile lit from the top.
import { useId } from 'react'

const BOLT = 'M180 56H352L300 210H366L240 468L262 296H160Z'

export function AppLogo({ className = 'h-10 w-10', title }: { className?: string; title?: string }) {
  const id = useId()
  const ref = (name: string) => `url(#${id}${name})`
  return (
    <svg viewBox="0 0 512 512" className={className} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <defs>
        <linearGradient id={`${id}tile`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#f1ecff" />
        </linearGradient>
        <linearGradient id={`${id}face`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c76bff" />
          <stop offset=".5" stopColor="#8a3cf7" />
          <stop offset="1" stopColor="#5a2fe6" />
        </linearGradient>
        <linearGradient id={`${id}shine`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity=".4" />
          <stop offset=".45" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <filter id={`${id}soft`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>
      <rect x="8" y="8" width="496" height="496" rx="110" fill={ref('tile')} stroke="#e7e2ff" strokeWidth="16" />
      <g transform="translate(40 30) scale(.84)" strokeLinejoin="round">
        {/* Shadow on the tile, then two layers of depth, then the lit front face */}
        <path d={BOLT} transform="translate(30 34)" fill="#4b2bd6" opacity=".35" filter={ref('soft')} />
        <path d={BOLT} transform="translate(16 18)" fill="#3a1fa6" stroke="#3a1fa6" strokeWidth="22" />
        <path d={BOLT} transform="translate(8 9)" fill="#4a26c4" stroke="#4a26c4" strokeWidth="22" />
        <path d={BOLT} fill={ref('face')} stroke={ref('face')} strokeWidth="22" />
        <path d={BOLT} fill={ref('shine')} />
      </g>
    </svg>
  )
}
