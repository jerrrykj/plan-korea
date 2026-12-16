// A large pen drawing of a famous Korean place behind every screen, one place per main tab,
// seen softly through the glass cards. At night (dark theme) the lines turn pale, the moon replaces
// the sun and a field of stars appears. Decorative only (hidden from screen readers).
// Each tab starts on its own scene, then the five scenes take turns every SCENE_SECONDS with a slow
// crossfade. With reduced motion, or while the page is hidden, the scene stays put.
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { rotatingScene, SCENE_SECONDS } from '../core/backdrop'
import { tabForPath, type TabId } from '../config/navigation'
import { rng } from './landmarks/nature'
import { SCENES, SCENE_VIEWBOX } from './landmarks/scenes'

const ORDER: TabId[] = ['home', 'plan', 'explore', 'wallet', 'memories']

/** Lines drawn a little bolder than the scene data so the drawings read clearly through the glass. */
const LINE_WEIGHT = 1.6

const SKY_CLASS = { day: 'dark:hidden', night: 'hidden dark:inline' } as const

/** Fixed star field: position in %, size in px, and whether it twinkles. */
const STARS = (() => {
  const rand = rng(42)
  return Array.from({ length: 70 }, () => ({
    left: rand() * 100,
    top: rand() * 70,
    size: rand() > 0.85 ? 2.5 : rand() > 0.5 ? 1.6 : 1.1,
    twinkle: rand() > 0.7,
    delay: rand() * 4,
  }))
})()

/** Counts up every SCENE_SECONDS while the page is visible; restarts at 0 when the tab changes. */
function useSceneTick(resetKey: string): number {
  const [tick, setTick] = useState(0)
  const [key, setKey] = useState(resetKey)
  // A new tab starts again on its own scene (state reset during render, the React-documented pattern).
  if (key !== resetKey) {
    setKey(resetKey)
    setTick(0)
  }
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') setTick((t) => t + 1)
    }, SCENE_SECONDS * 1000)
    return () => window.clearInterval(id)
  }, [])
  return key === resetKey ? tick : 0
}

export function LandmarkBackdrop() {
  const { pathname } = useLocation()
  const tab = tabForPath(pathname)?.id ?? 'home'
  const active = rotatingScene(ORDER, tab, useSceneTick(tab))

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-[1] overflow-hidden">
      <div className="absolute inset-0 hidden dark:block">
        {STARS.map((s, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-white"
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: s.size,
              height: s.size,
              opacity: 0.75,
              animation: s.twinkle ? `twinkle ${2.5 + s.delay}s ease-in-out ${s.delay}s infinite alternate` : undefined,
            }}
          />
        ))}
      </div>
      {ORDER.map((id) => (
        <svg
          key={id}
          viewBox={SCENE_VIEWBOX}
          preserveAspectRatio="xMidYMax meet"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`absolute bottom-0 left-1/2 h-full w-[155vw] -translate-x-1/2 transition-opacity duration-[1200ms] ease-in-out lg:left-auto lg:right-0 lg:w-[62%] lg:translate-x-0 ${
            id === active ? 'opacity-[0.5] dark:opacity-[0.55]' : 'opacity-0'
          }`}
        >
          {SCENES[id].map((part, i) => (
            <path
              key={i}
              d={part.d}
              stroke={part.color}
              strokeWidth={(part.w ?? 1.5) * LINE_WEIGHT}
              strokeDasharray={part.dash ? '5 6' : undefined}
              opacity={part.o}
              className={part.sky ? SKY_CLASS[part.sky] : undefined}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
      ))}
    </div>
  )
}
