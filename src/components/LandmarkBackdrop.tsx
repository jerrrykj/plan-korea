// A large line drawing of a famous Korean place behind every screen, one place per main tab,
// detailed pen-and-ink style, seen softly through the glass cards. Decorative only (hidden from screen readers).
// Switching tabs crossfades between scenes; reduced motion makes the switch instant (global rule).
import { useLocation } from 'react-router-dom'
import { tabForPath, type TabId } from '../config/navigation'
import { SCENES, SCENE_VIEWBOX } from './landmarks/scenes'

const ORDER: TabId[] = ['home', 'plan', 'explore', 'wallet', 'memories']

export function LandmarkBackdrop() {
  const { pathname } = useLocation()
  const active = tabForPath(pathname)?.id ?? 'home'

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-[1] overflow-hidden">
      {ORDER.map((id) => (
        <svg
          key={id}
          viewBox={SCENE_VIEWBOX}
          preserveAspectRatio="xMidYMax meet"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`absolute bottom-0 left-1/2 h-full w-[155vw] -translate-x-1/2 transition-opacity duration-500 ease-out lg:left-auto lg:right-0 lg:w-[62%] lg:translate-x-0 ${
            id === active ? 'opacity-[0.34]' : 'opacity-0'
          }`}
        >
          {SCENES[id].map((part, i) => (
            <path
              key={i}
              d={part.d}
              stroke={part.color}
              strokeWidth={part.w ?? 1.5}
              strokeDasharray={part.dash ? '5 6' : undefined}
              opacity={part.o}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
      ))}
    </div>
  )
}
