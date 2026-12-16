// The Plan Korea mark (same drawing as public/favicon.svg): a map pin split like the taegeuk
// (red above, blue below) with a yellow sun in its eye, on an ink tile with the five-colour dancheong band.
import { useId } from 'react'

export function AppLogo({ className = 'h-10 w-10', title }: { className?: string; title?: string }) {
  const id = useId()
  return (
    <svg viewBox="0 0 512 512" className={className} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <defs>
        <clipPath id={`${id}t`}>
          <rect width="512" height="512" rx="116" />
        </clipPath>
        <clipPath id={`${id}p`}>
          <path d="M256 92c-74 0-134 60-134 134 0 98 134 214 134 214s134-116 134-214c0-74-60-134-134-134z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}t)`}>
        <rect width="512" height="512" fill="#151826" />
        <rect width="103" height="30" fill="#2d5be3" />
        <rect x="103" width="102" height="30" fill="#e0365a" />
        <rect x="205" width="102" height="30" fill="#ffc53d" />
        <rect x="307" width="102" height="30" fill="#f4f5fa" />
        <rect x="409" width="103" height="30" fill="#17c3a5" />
        <ellipse cx="256" cy="446" rx="78" ry="16" fill="#17c3a5" opacity="0.85" />
      </g>
      <g clipPath={`url(#${id}p)`}>
        <rect x="100" y="80" width="312" height="380" fill="#e0365a" />
        <path d="M122 226a67 67 0 0 0 134 0a67 67 0 0 1 134 0V460H122z" fill="#2d5be3" />
      </g>
      <circle cx="256" cy="226" r="44" fill="#f4f5fa" />
      <circle cx="256" cy="226" r="27" fill="#ffc53d" />
    </svg>
  )
}
