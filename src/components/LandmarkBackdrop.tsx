// A large line drawing of a famous Korean place behind every screen, one place per main tab,
// seen softly through the glass cards. Decorative only (hidden from screen readers).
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
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`absolute bottom-0 right-0 h-[88%] w-full transition-opacity duration-500 ease-out lg:h-full lg:w-[62%] ${
            id === active ? 'opacity-[0.34]' : 'opacity-0'
          }`}
        >
          {SCENES[id].map((part, i) => (
            <path key={i} d={part.d} stroke={part.color} vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
      ))}
    </div>
  )
}
